import nodemailer from "nodemailer";

const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";

let transporter: nodemailer.Transporter | null = null;

// SMTP_HOST tanımlıysa gerçek bir posta sunucusu (Gmail, Resend vb.) kullanılır.
// Tanımlı değilse hiçbir ağ isteği yapılmaz — email içeriği doğrudan sunucu
// konsoluna yazdırılır. Yerel/offline geliştirme için en güvenilir yöntem budur.
function getTransporter(): nodemailer.Transporter | null {
  if (!process.env.SMTP_HOST) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

async function sendEmail(to: string, subject: string, html: string, plainLink: string) {
  const activeTransporter = getTransporter();

  if (!activeTransporter) {
    console.log(
      `\n📧 [DEV] E-posta gönderilmedi (SMTP ayarlı değil) — "${subject}" (${to})\n   Bağlantı: ${plainLink}\n`
    );
    return;
  }

  await activeTransporter.sendMail({
    from: process.env.SMTP_FROM ?? '"Vet Randevu Sistemi" <no-reply@vetrandevu.local>',
    to,
    subject,
    html,
  });
}

export async function sendVerificationEmail(to: string, token: string) {
  const link = `${FRONTEND_URL}/verify-email?token=${token}`;
  await sendEmail(
    to,
    "Email adresini doğrula",
    `<p>Vet Randevu Sistemi hesabını doğrulamak için <a href="${link}">buraya tıkla</a>.</p>
     <p>Bu bağlantı 24 saat geçerlidir.</p>`,
    link
  );
}

export async function sendPasswordResetEmail(to: string, token: string) {
  const link = `${FRONTEND_URL}/reset-password?token=${token}`;
  await sendEmail(
    to,
    "Şifre sıfırlama isteği",
    `<p>Şifreni sıfırlamak için <a href="${link}">buraya tıkla</a>.</p>
     <p>Bu bağlantı 1 saat geçerlidir. Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.</p>`,
    link
  );
}
