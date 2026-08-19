import { z } from "zod";

const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const appointmentTypes = [
  "asi",
  "rutin_kontrol",
  "tuy_bakim",
  "dis_bakimi",
  "parazit_tedavisi",
  "kisirlastirma",
  "hastalik_yaralanma",
  "diger",
] as const;

export const createAppointmentSchema = z.object({
  petId: z.string().min(1),
  vetId: z.string().min(1),
  date: z.coerce.date(),
  startTime: z.string().regex(timePattern, "Saat HH:MM formatında olmalı"),
  durationMinutes: z.number().int().min(10).max(120).optional().default(30),
  type: z.enum(appointmentTypes),
  reason: z.string().optional(),
});

export const updateStatusSchema = z.object({
  status: z.enum(["confirmed", "completed", "cancelled", "no_show"]),
});
