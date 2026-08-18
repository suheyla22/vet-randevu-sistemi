import { z } from "zod";

export const createMedicalRecordSchema = z.object({
  diagnosis: z.string().min(1, "Teşhis gerekli"),
  treatment: z.string().optional(),
  prescription: z.string().optional(),
  followUpDate: z.coerce.date().optional(),
});
