import rateLimit from "express-rate-limit";

// Giriş denemesi: brute-force şifre denemesini yavaşlatır
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Çok fazla giriş denemesi yapıldı. Lütfen birkaç dakika sonra tekrar dene." },
});

// Kayıt: otomatik hesap açma spam'ini sınırlar
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Çok fazla kayıt denemesi yapıldı. Lütfen bir süre sonra tekrar dene." },
});

// Email gönderen uçlar (doğrulama tekrar gönder, şifre sıfırlama): birinin bu
// uçları bombalayıp günlük email kotasını tüketmesini engeller
export const emailActionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Çok fazla istek yapıldı. Lütfen bir süre sonra tekrar dene." },
});

// Tüm API için genel bir taban sınır (savunma derinliği)
export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
