import { Router } from "express";
import crypto from "crypto";
import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../lib/jwt";
import { sendVerificationEmail, sendPasswordResetEmail } from "../lib/email";
import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/auth.schema";
import { loginLimiter, registerLimiter, emailActionLimiter } from "../middleware/rateLimit";

const router = Router();

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 saat
const RESET_TTL_MS = 60 * 60 * 1000; // 1 saat

function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

router.post("/register", registerLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { fullName, email, password, phone, role, licenseNumber } = parsed.data;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return res.status(409).json({ error: "Bu email adresi zaten kayıtlı" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const isApproved = role !== "vet_admin"; // veteriner kayıtları admin onayı bekler
  const emailVerificationToken = generateToken();
  const emailVerificationExpires = new Date(Date.now() + VERIFICATION_TTL_MS);

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      passwordHash,
      phone,
      role,
      isApproved,
      emailVerified: false,
      emailVerificationToken,
      emailVerificationExpires,
    },
  });

  if (role === "vet_admin") {
    await prisma.vetProfile.create({
      data: { userId: user.id, licenseNumber },
    });
  }

  let verificationLink: string | undefined;
  try {
    const { delivered, link } = await sendVerificationEmail(email, emailVerificationToken);
    if (!delivered) verificationLink = link;
  } catch (err) {
    console.error("Doğrulama e-postası gönderilemedi:", err);
  }

  return res.status(201).json({
    pendingVerification: true,
    message:
      role === "vet_admin"
        ? "Kaydınız alındı. Önce email adresini doğrulaman, sonra klinik yöneticisinin onaylaması gerekiyor."
        : "Kaydınız alındı. Giriş yapabilmek için email adresine gönderilen bağlantıyla hesabını doğrula.",
    verificationLink,
  });
});

router.post("/login", loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: "Email veya şifre hatalı" });
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    return res.status(401).json({ error: "Email veya şifre hatalı" });
  }

  if (!user.emailVerified) {
    return res.status(403).json({
      error: "Email adresini doğrulaman gerekiyor. Doğrulama emailini bulamadıysan tekrar gönderebilirsin.",
      code: "EMAIL_NOT_VERIFIED",
    });
  }

  if (!user.isApproved) {
    return res.status(403).json({
      error: "Hesabınız henüz onaylanmadı. Klinik yöneticisi onayladıktan sonra giriş yapabilirsiniz.",
    });
  }

  const payload = { userId: user.id, role: user.role, tokenVersion: user.tokenVersion };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  return res.json({
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isAdmin: user.isAdmin,
    },
    accessToken,
    refreshToken,
  });
});

router.post("/verify-email", async (req, res) => {
  const parsed = verifyEmailSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const user = await prisma.user.findUnique({ where: { emailVerificationToken: parsed.data.token } });
  if (!user || !user.emailVerificationExpires || user.emailVerificationExpires < new Date()) {
    return res.status(400).json({ error: "Geçersiz ya da süresi dolmuş doğrulama bağlantısı" });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true, emailVerificationToken: null, emailVerificationExpires: null },
  });

  return res.json({ message: "Email adresin doğrulandı, artık giriş yapabilirsin." });
});

router.post("/resend-verification", emailActionLimiter, async (req, res) => {
  const parsed = resendVerificationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  let verificationLink: string | undefined;
  if (user && !user.emailVerified) {
    const emailVerificationToken = generateToken();
    const emailVerificationExpires = new Date(Date.now() + VERIFICATION_TTL_MS);
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerificationToken, emailVerificationExpires },
    });
    try {
      const { delivered, link } = await sendVerificationEmail(user.email, emailVerificationToken);
      if (!delivered) verificationLink = link;
    } catch (err) {
      console.error("Doğrulama e-postası gönderilemedi:", err);
    }
  }

  // Kullanıcı numaralandırma saldırılarına (enumeration) karşı, hesap var/yok fark etmeksizin aynı cevap dönülür
  return res.json({
    message: "Eğer bu email kayıtlıysa, doğrulama bağlantısı gönderildi.",
    verificationLink,
  });
});

router.post("/forgot-password", emailActionLimiter, async (req, res) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  let resetLink: string | undefined;
  if (user) {
    const passwordResetToken = generateToken();
    const passwordResetExpires = new Date(Date.now() + RESET_TTL_MS);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordResetToken, passwordResetExpires },
    });
    try {
      const { delivered, link } = await sendPasswordResetEmail(user.email, passwordResetToken);
      if (!delivered) resetLink = link;
    } catch (err) {
      console.error("Şifre sıfırlama e-postası gönderilemedi:", err);
    }
  }

  return res.json({ message: "Eğer bu email kayıtlıysa, şifre sıfırlama bağlantısı gönderildi.", resetLink });
});

router.post("/reset-password", async (req, res) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const user = await prisma.user.findUnique({ where: { passwordResetToken: parsed.data.token } });
  if (!user || !user.passwordResetExpires || user.passwordResetExpires < new Date()) {
    return res.status(400).json({ error: "Geçersiz ya da süresi dolmuş sıfırlama bağlantısı" });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await prisma.user.update({
    where: { id: user.id },
    // tokenVersion artırılır: şifre değiştiğinde, çalınmış olabilecek eski
    // refresh token'lar (ve tüm açık oturumlar) otomatik olarak geçersiz kalır
    data: {
      passwordHash,
      passwordResetToken: null,
      passwordResetExpires: null,
      tokenVersion: { increment: 1 },
    },
  });

  return res.json({ message: "Şifren güncellendi, yeni şifrenle giriş yapabilirsin." });
});

router.post("/refresh", async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ error: "refreshToken gerekli" });
  }

  try {
    const payload = verifyRefreshToken(refreshToken);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user || user.tokenVersion !== payload.tokenVersion) {
      return res.status(401).json({ error: "Geçersiz veya süresi dolmuş refresh token" });
    }
    const accessToken = signAccessToken({ userId: payload.userId, role: payload.role, tokenVersion: payload.tokenVersion });
    return res.json({ accessToken });
  } catch {
    return res.status(401).json({ error: "Geçersiz veya süresi dolmuş refresh token" });
  }
});

export default router;
