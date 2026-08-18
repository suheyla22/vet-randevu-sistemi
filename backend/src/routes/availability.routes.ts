import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole } from "../middleware/auth";
import { createAvailabilitySlotSchema } from "../validators/availability.schema";

const router = Router();

router.use(authenticate, requireRole("vet_admin"));

router.post("/", async (req, res) => {
  const parsed = createAvailabilitySlotSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const slot = await prisma.availabilitySlot.create({
    data: { ...parsed.data, vetId: req.user!.userId },
  });
  return res.status(201).json({ slot });
});

router.get("/", async (req, res) => {
  const slots = await prisma.availabilitySlot.findMany({
    where: { vetId: req.user!.userId },
  });
  return res.json({ slots });
});

router.delete("/:id", async (req, res) => {
  const id = String(req.params.id);
  const slot = await prisma.availabilitySlot.findUnique({ where: { id } });
  if (!slot) {
    return res.status(404).json({ error: "Müsaitlik kaydı bulunamadı" });
  }
  if (slot.vetId !== req.user!.userId) {
    return res.status(403).json({ error: "Bu kayda erişim yetkiniz yok" });
  }

  await prisma.availabilitySlot.delete({ where: { id } });
  return res.status(204).send();
});

export default router;
