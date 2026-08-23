import { z } from "zod";

// En az 8 karakter, en az bir harf ve bir rakam — kaba kuvvet saldırılarına karşı
// "123456" gibi zayıf şifreleri engellemek için
const passwordSchema = z
  .string()
  .min(8, "Şifre en az 8 karakter olmalı")
  .regex(/[a-zA-Z]/, "Şifre en az bir harf içermeli")
  .regex(/[0-9]/, "Şifre en az bir rakam içermeli");

export const registerSchema = z
  .object({
    fullName: z.string().min(2, "Ad soyad en az 2 karakter olmalı"),
    email: z.string().email("Geçerli bir email adresi girin"),
    password: passwordSchema,
    phone: z.string().optional(),
    role: z.enum(["pet_owner", "vet_admin"]),
    licenseNumber: z.string().optional(),
  })
  .refine((data) => data.role !== "vet_admin" || !!data.licenseNumber?.trim(), {
    message: "Veteriner kaydı için lisans numarası gerekli",
    path: ["licenseNumber"],
  });

export const loginSchema = z.object({
  email: z.string().email("Geçerli bir email adresi girin"),
  password: z.string().min(1, "Şifre gerekli"),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, "Token gerekli"),
});

export const resendVerificationSchema = z.object({
  email: z.string().email("Geçerli bir email adresi girin"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Geçerli bir email adresi girin"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token gerekli"),
  password: passwordSchema,
});
