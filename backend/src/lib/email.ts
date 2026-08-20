import nodemailer from "nodemailer";

const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";

let transporter: nodemailer.Transporter | null = null;

function getSmtpTransporter(): nodemailer.Transporter | null {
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

// Resend'in HTTP API'si (https://api.resend.com) — 443 portunu kullanır, SMTP
// portlarını (587/465/25) engelleyen ağlarda bile çalışır.
async function sendViaResend(to: string, subject: string, html: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM ?? "Vet Randevu Sistemi <onboarding@resend.dev>",
      to,
      subject,
      html,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend API hatası (${res.status}): ${body}`);
  }
}

// Öncelik sırası: Resend (HTTP API, önerilen) > SMTP (ağın izin veriyorsa) >
// hiçbiri tanımlı değilse bağlantıyı konsola yazdır (yerel geliştirme).
async function sendEmail(to: string, subject: string, html: string, plainLink: string) {
  if (process.env.RESEND_API_KEY) {
    await sendViaResend(to, subject, html);
    return;
  }

  const smtpTransporter = getSmtpTransporter();
  if (smtpTransporter) {
    await smtpTransporter.sendMail({
      from: process.env.SMTP_FROM ?? '"Vet Randevu Sistemi" <no-reply@vetrandevu.local>',
      to,
      subject,
      html,
    });
    return;
  }

  console.log(
    `\n📧 [DEV] E-posta gönderilmedi (RESEND_API_KEY/SMTP_HOST ayarlı değil) — "${subject}" (${to})\n   Bağlantı: ${plainLink}\n`
  );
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
