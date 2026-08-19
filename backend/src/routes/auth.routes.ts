import { Router } from "express";
import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../lib/jwt";
import { registerSchema, loginSchema } from "../validators/auth.schema";

const router = Router();

router.post("/register", async (req, res) => {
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

  const user = await prisma.user.create({
    data: { fullName, email, passwordHash, phone, role, isApproved },
  });

  if (role === "vet_admin") {
    await prisma.vetProfile.create({
      data: { userId: user.id, licenseNumber },
    });
    return res.status(201).json({
      pendingApproval: true,
      message: "Kaydınız alındı. Klinik yöneticisi onayladıktan sonra giriş yapabilirsiniz.",
    });
  }

  const payload = { userId: user.id, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  return res.status(201).json({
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

router.post("/login", async (req, res) => {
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

  if (!user.isApproved) {
    return res.status(403).json({
      error: "Hesabınız henüz onaylanmadı. Klinik yöneticisi onayladıktan sonra giriş yapabilirsiniz.",
    });
  }

  const payload = { userId: user.id, role: user.role };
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

router.post("/refresh", (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ error: "refreshToken gerekli" });
  }

  try {
    const payload = verifyRefreshToken(refreshToken);
    const accessToken = signAccessToken({ userId: payload.userId, role: payload.role });
    return res.json({ accessToken });
  } catch {
    return res.status(401).json({ error: "Geçersiz veya süresi dolmuş refresh token" });
  }
});

export default router;
