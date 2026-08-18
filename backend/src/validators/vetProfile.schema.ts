import { z } from "zod";

export const updateVetProfileSchema = z.object({
  specialty: z.string().optional(),
  clinicName: z.string().optional(),
  bio: z.string().optional(),
});
