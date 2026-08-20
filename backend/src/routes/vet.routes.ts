import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole } from "../middleware/auth";
import { updateVetProfileSchema } from "../validators/vetProfile.schema";
import { createReviewSchema } from "../validators/review.schema";

const router = Router();

router.use(authenticate);

// Veterinerin kendi klinik/uzmanlık bilgisini görüntülemesi
router.get("/me/profile", requireRole("vet_admin"), async (req, res) => {
  const profile = await prisma.vetProfile.findUnique({ where: { userId: req.user!.userId } });
  return res.json({ profile });
});

// Veterinerin kendi klinik/uzmanlık bilgisini (konum dahil) oluşturması ya da güncellemesi
router.put("/me/profile", requireRole("vet_admin"), async (req, res) => {
  const parsed = updateVetProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const profile = await prisma.vetProfile.upsert({
    where: { userId: req.user!.userId },
    update: parsed.data,
    create: { userId: req.user!.userId, ...parsed.data },
  });
  return res.json({ profile });
});

// Hayvan sahibinin "veteriner seç" ekranı ve harita için kayıtlı, ONAYLI tüm veterinerler
router.get("/", async (req, res) => {
  const vets = await prisma.user.findMany({
    where: { role: "vet_admin", isApproved: true },
    select: {
      id: true,
      fullName: true,
      email: true,
      vetProfile: {
        select: {
          specialty: true,
          clinicName: true,
          bio: true,
          address: true,
          latitude: true,
          longitude: true,
        },
      },
    },
  });
  return res.json({ vets });
});

// Bir veterinerin herkese açık profil sayfası: klinik bilgisi, konum, ortalama puan
router.get("/:vetId", async (req, res) => {
  const vetId = String(req.params.vetId);
  const user = await prisma.user.findUnique({ where: { id: vetId } });
  if (!user || user.role !== "vet_admin" || !user.isApproved) {
    return res.status(404).json({ error: "Veteriner bulunamadı" });
  }

  const profile = await prisma.vetProfile.findUnique({ where: { userId: vetId } });
  const aggregate = await prisma.review.aggregate({
    where: { vetId },
    _avg: { rating: true },
    _count: { rating: true },
  });
  const completedAppointmentCount = await prisma.appointment.count({
    where: { vetId, status: "completed" },
  });
  const distinctPatients = await prisma.appointment.findMany({
    where: { vetId, status: { not: "cancelled" } },
    select: { petId: true },
    distinct: ["petId"],
  });

  return res.json({
    vet: {
      id: user.id,
      fullName: user.fullName,
      specialty: profile?.specialty ?? null,
      clinicName: profile?.clinicName ?? null,
      bio: profile?.bio ?? null,
      address: profile?.address ?? null,
      latitude: profile?.latitude ?? null,
      longitude: profile?.longitude ?? null,
      averageRating: aggregate._avg.rating,
      reviewCount: aggregate._count.rating,
      completedAppointmentCount,
      patientCount: distinctPatients.length,
      memberSince: user.createdAt,
    },
  });
});

// Bir veterinerin tanımladığı müsaitlik bloklarını görüntüleme (randevu almadan önce)
router.get("/:vetId/availability", async (req, res) => {
  const vetId = String(req.params.vetId);
  const vet = await prisma.user.findUnique({ where: { id: vetId } });
  if (!vet || vet.role !== "vet_admin") {
    return res.status(404).json({ error: "Veteriner bulunamadı" });
  }

  const slots = await prisma.availabilitySlot.findMany({ where: { vetId } });
  return res.json({ slots });
});

// Bir veterinerin belirli bir tarihte dolu olan saat aralıkları (randevu ekranında dolu/boş göstermek için)
router.get("/:vetId/booked-slots", async (req, res) => {
  const vetId = String(req.params.vetId);
  const dateStr = String(req.query.date ?? "");
  if (!dateStr) {
    return res.status(400).json({ error: "date parametresi gerekli (YYYY-MM-DD)" });
  }

  const appointments = await prisma.appointment.findMany({
    where: { vetId, date: new Date(dateStr), status: { not: "cancelled" } },
    select: { startTime: true, endTime: true },
  });
  return res.json({ slots: appointments });
});

// Bir veterinerin yorumlarını listeleme
router.get("/:vetId/reviews", async (req, res) => {
  const vetId = String(req.params.vetId);
  const reviews = await prisma.review.findMany({
    where: { vetId },
    include: { owner: { select: { fullName: true } } },
    orderBy: { createdAt: "desc" },
  });
  return res.json({ reviews });
});

// Yorum ekleme/güncelleme — sadece bu veterinerle TAMAMLANMIŞ randevusu olan hayvan sahipleri
router.post("/:vetId/reviews", requireRole("pet_owner"), async (req, res) => {
  const vetId = String(req.params.vetId);
  const parsed = createReviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const hasCompletedAppointment = await prisma.appointment.findFirst({
    where: { vetId, ownerId: req.user!.userId, status: "completed" },
  });
  if (!hasCompletedAppointment) {
    return res
      .status(403)
      .json({ error: "Yorum yapabilmek için bu veterinerle tamamlanmış bir randevunuz olmalı" });
  }

  const review = await prisma.review.upsert({
    where: { vetId_ownerId: { vetId, ownerId: req.user!.userId } },
    update: parsed.data,
    create: { vetId, ownerId: req.user!.userId, ...parsed.data },
  });
  return res.status(201).json({ review });
});

export default router;
