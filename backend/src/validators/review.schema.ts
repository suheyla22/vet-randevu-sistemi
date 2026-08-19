import { z } from "zod";

export const createReviewSchema = z.object({
  rating: z.number().int().min(1, "Puan 1-5 arası olmalı").max(5, "Puan 1-5 arası olmalı"),
  comment: z.string().max(1000).optional(),
});
