import { z } from "zod";

export const registerSchema = z
  .object({
    fullName: z.string().min(2, "Ad soyad en az 2 karakter olmalı"),
    email: z.string().email("Geçerli bir email adresi girin"),
    password: z.string().min(6, "Şifre en az 6 karakter olmalı"),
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
  password: z.string().min(6, "Şifre en az 6 karakter olmalı"),
});
