import { z } from "zod";

export const updateVetProfileSchema = z.object({
  specialty: z.string().optional(),
  clinicName: z.string().optional(),
  bio: z.string().optional(),
  address: z.string().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});
