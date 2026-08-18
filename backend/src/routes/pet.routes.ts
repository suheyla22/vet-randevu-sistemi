import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole } from "../middleware/auth";
import { createPetSchema, updatePetSchema } from "../validators/pet.schema";

const router = Router();

router.use(authenticate);

router.post("/", requireRole("pet_owner"), async (req, res) => {
  const parsed = createPetSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const pet = await prisma.pet.create({
    data: { ...parsed.data, ownerId: req.user!.userId },
  });

  return res.status(201).json({ pet });
});

router.get("/", requireRole("pet_owner"), async (req, res) => {
  const pets = await prisma.pet.findMany({
    where: { ownerId: req.user!.userId },
    orderBy: { createdAt: "desc" },
  });
  return res.json({ pets });
});

router.get("/:id", requireRole("pet_owner"), async (req, res) => {
  const id = String(req.params.id);
  const pet = await prisma.pet.findUnique({ where: { id } });
  if (!pet) {
    return res.status(404).json({ error: "Hayvan bulunamadı" });
  }
  if (pet.ownerId !== req.user!.userId) {
    return res.status(403).json({ error: "Bu hayvana erişim yetkiniz yok" });
  }
  return res.json({ pet });
});

router.put("/:id", requireRole("pet_owner"), async (req, res) => {
  const id = String(req.params.id);
  const parsed = updatePetSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const pet = await prisma.pet.findUnique({ where: { id } });
  if (!pet) {
    return res.status(404).json({ error: "Hayvan bulunamadı" });
  }
  if (pet.ownerId !== req.user!.userId) {
    return res.status(403).json({ error: "Bu hayvana erişim yetkiniz yok" });
  }

  const updated = await prisma.pet.update({
    where: { id },
    data: parsed.data,
  });
  return res.json({ pet: updated });
});

// Bir hayvanın geçmiş muayene kayıtları.
// pet_owner: sadece kendi hayvanı. vet_admin: herhangi bir hayvan, ama sadece kendi kliniğindeki kayıtlar.
router.get("/:id/medical-history", async (req, res) => {
  const id = String(req.params.id);
  const pet = await prisma.pet.findUnique({ where: { id } });
  if (!pet) {
    return res.status(404).json({ error: "Hayvan bulunamadı" });
  }

  if (req.user!.role === "pet_owner") {
    if (pet.ownerId !== req.user!.userId) {
      return res.status(403).json({ error: "Bu hayvana erişim yetkiniz yok" });
    }
    const records = await prisma.medicalRecord.findMany({
      where: { petId: id },
      include: { vet: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    });
    return res.json({ records });
  }

  // vet_admin: sadece kendi kliniğindeki randevulardan doğan kayıtları görebilir
  const viewer = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    include: { vetProfile: true },
  });
  const clinicName = viewer?.vetProfile?.clinicName ?? null;

  const records = await prisma.medicalRecord.findMany({
    where: {
      petId: id,
      vet: clinicName ? { vetProfile: { clinicName } } : undefined,
    },
    include: { vet: { select: { fullName: true } } },
    orderBy: { createdAt: "desc" },
  });
  return res.json({ records });
});

export default router;
