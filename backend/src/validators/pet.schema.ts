import { z } from "zod";

export const createPetSchema = z.object({
  name: z.string().min(1, "Hayvan adı gerekli"),
  species: z.string().min(1, "Tür (species) gerekli"),
  breed: z.string().optional(),
  birthDate: z.coerce.date().optional(),
  weight: z.number().positive().optional(),
  notes: z.string().optional(),
});

export const updatePetSchema = createPetSchema.partial();
