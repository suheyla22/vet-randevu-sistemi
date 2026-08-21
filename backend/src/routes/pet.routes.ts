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

// Veterinerin hayvan geçmişi aramak için tüm hayvanlarda isme göre arama yapması
// NOT: "/:id" route'undan ÖNCE tanımlanmalı, yoksa Express "search" değerini id sanır
router.get("/search", requireRole("vet_admin"), async (req, res) => {
  const q = String(req.query.q ?? "");
  if (q.length < 2) {
    return res.json({ pets: [] });
  }
  const pets = await prisma.pet.findMany({
    where: { name: { contains: q, mode: "insensitive" } },
    include: { owner: { select: { fullName: true } } },
    take: 20,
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

// Bir hayvana daha önce uygulanmış bakım kategorilerinin (aşı, tüy bakımı, vb.)
// özeti — tamamlanmış randevuların türü ve tarihi. Hem hayvan sahibinin "daha önce
// neler yapıldı" görmesi hem de veterinerin hızlı bir kontrol listesi görmesi için.
router.get("/:id/care-history", async (req, res) => {
  const id = String(req.params.id);
  const pet = await prisma.pet.findUnique({ where: { id } });
  if (!pet) {
    return res.status(404).json({ error: "Hayvan bulunamadı" });
  }

  if (req.user!.role === "pet_owner") {
    if (pet.ownerId !== req.user!.userId) {
      return res.status(403).json({ error: "Bu hayvana erişim yetkiniz yok" });
    }
    const appointments = await prisma.appointment.findMany({
      where: { petId: id, status: "completed" },
      select: { id: true, type: true, date: true },
      orderBy: { date: "desc" },
    });
    return res.json({ appointments });
  }

  // vet_admin: sadece kendi kliniğindeki randevulardan doğan geçmişi görebilir
  const viewer = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    include: { vetProfile: true },
  });
  const clinicName = viewer?.vetProfile?.clinicName ?? null;

  const appointments = await prisma.appointment.findMany({
    where: {
      petId: id,
      status: "completed",
      vet: clinicName ? { vetProfile: { clinicName } } : undefined,
    },
    select: { id: true, type: true, date: true },
    orderBy: { date: "desc" },
  });
  return res.json({ appointments });
});

export default router;
