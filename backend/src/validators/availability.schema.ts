import { z } from "zod";

const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/; // "09:00" - "23:59" formatı

export const createAvailabilitySlotSchema = z
  .object({
    weekday: z.number().int().min(0).max(6).optional(),
    date: z.coerce.date().optional(),
    startTime: z.string().regex(timePattern, "Saat HH:MM formatında olmalı"),
    endTime: z.string().regex(timePattern, "Saat HH:MM formatında olmalı"),
    isException: z.boolean().optional().default(false),
  })
  .refine((data) => (data.weekday !== undefined) !== (data.date !== undefined), {
    message: "weekday veya date alanlarından tam olarak biri girilmeli",
  })
  .refine((data) => data.startTime < data.endTime, {
    message: "startTime, endTime'dan önce olmalı",
  });
