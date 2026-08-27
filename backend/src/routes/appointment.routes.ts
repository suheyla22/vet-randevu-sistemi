import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole } from "../middleware/auth";
import { createAppointmentSchema, updateStatusSchema } from "../validators/appointment.schema";
import { createMedicalRecordSchema } from "../validators/medicalRecord.schema";
import { addMinutes } from "../lib/time";

const router = Router();

router.use(authenticate);

async function isWithinVetAvailability(
  vetId: string,
  date: Date,
  startTime: string,
  endTime: string
): Promise<boolean> {
  const weekday = date.getUTCDay();

  // Bu tarihte bir istisna (tatil/izin) tanımlıysa, o gün tamamen kapalı sayılır
  const exception = await prisma.availabilitySlot.findFirst({
    where: { vetId, isException: true, date },
  });
  if (exception) return false;

  // Haftalık kural (weekday eşleşmesi) ya da o tarihe özel ekstra müsaitlik
  const matchingSlot = await prisma.availabilitySlot.findFirst({
    where: {
      vetId,
      isException: false,
      OR: [{ weekday }, { date }],
      startTime: { lte: startTime },
      endTime: { gte: endTime },
    },
  });
  return matchingSlot !== null;
}

router.post("/", requireRole("pet_owner"), async (req, res) => {
  const parsed = createAppointmentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { petId, vetId, date, startTime, durationMinutes, type, reason } = parsed.data;
  const endTime = addMinutes(startTime, durationMinutes);

  const [startHour, startMinute] = startTime.split(":").map(Number);
  const appointmentDateTime = new Date(date);
  appointmentDateTime.setUTCHours(startHour, startMinute, 0, 0);
  if (appointmentDateTime.getTime() < Date.now()) {
    return res.status(400).json({ error: "Geçmiş bir tarih/saat için randevu oluşturulamaz" });
  }

  const pet = await prisma.pet.findUnique({ where: { id: petId } });
  if (!pet) {
    return res.status(404).json({ error: "Hayvan bulunamadı" });
  }
  if (pet.ownerId !== req.user!.userId) {
    return res.status(403).json({ error: "Bu hayvan size ait değil" });
  }

  const vet = await prisma.user.findUnique({ where: { id: vetId } });
  if (!vet || vet.role !== "vet_admin") {
    return res.status(404).json({ error: "Veteriner bulunamadı" });
  }

  const available = await isWithinVetAvailability(vetId, date, startTime, endTime);
  if (!available) {
    return res.status(400).json({ error: "Veteriner bu tarih/saatte müsait değil" });
  }

  try {
    const appointment = await prisma.$transaction(async (tx) => {
      const lockKey = `${vetId}:${date.toISOString().slice(0, 10)}`;
      // Aynı veteriner+tarih için gelen paralel istekleri sıraya sokar
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey})::bigint)`;

      const overlapping = await tx.appointment.findFirst({
        where: {
          vetId,
          date,
          status: { not: "cancelled" },
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
      });
      if (overlapping) {
        throw new Error("APPOINTMENT_CONFLICT");
      }

      return tx.appointment.create({
        data: { petId, ownerId: req.user!.userId, vetId, date, startTime, endTime, type, reason },
      });
    });

    return res.status(201).json({ appointment });
  } catch (err) {
    if (err instanceof Error && err.message === "APPOINTMENT_CONFLICT") {
      return res.status(409).json({ error: "Bu zaman diliminde veterinerin başka bir randevusu var" });
    }
    throw err;
  }
});

router.get("/", async (req, res) => {
  const where =
    req.user!.role === "pet_owner" ? { ownerId: req.user!.userId } : { vetId: req.user!.userId };

  const appointments = await prisma.appointment.findMany({
    where,
    include: { pet: true, vet: { select: { fullName: true } }, owner: { select: { fullName: true } } },
    orderBy: { date: "desc" },
  });
  return res.json({ appointments });
});

// Veterinerin bugün/bu hafta yaptığı işlemlerin türe göre sayısı ve ortalama süresi
// NOT: "/:id" route'undan ÖNCE tanımlanmalı, yoksa Express "summary" değerini id sanır
router.get("/summary", requireRole("vet_admin"), async (req, res) => {
  const period = req.query.period === "week" ? "week" : "today";

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  let start: Date;
  let end: Date;
  if (period === "today") {
    start = today;
    end = new Date(today);
    end.setUTCDate(end.getUTCDate() + 1);
  } else {
    // İçinde bugünün bulunduğu Pazartesi-Pazar haftası
    const weekday = today.getUTCDay(); // 0 (Pazar) - 6 (Cumartesi)
    const diffToMonday = weekday === 0 ? -6 : 1 - weekday;
    start = new Date(today);
    start.setUTCDate(start.getUTCDate() + diffToMonday);
    end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 7);
  }

  const appointments = await prisma.appointment.findMany({
    where: {
      vetId: req.user!.userId,
      date: { gte: start, lt: end },
      status: { not: "cancelled" },
    },
    select: { type: true, startTime: true, endTime: true },
  });

  const byType = new Map<string, { count: number; totalMinutes: number }>();
  for (const a of appointments) {
    const [sh, sm] = a.startTime.split(":").map(Number);
    const [eh, em] = a.endTime.split(":").map(Number);
    const duration = eh * 60 + em - (sh * 60 + sm);
    const entry = byType.get(a.type) ?? { count: 0, totalMinutes: 0 };
    entry.count += 1;
    entry.totalMinutes += duration;
    byType.set(a.type, entry);
  }

  const types = [...byType.entries()]
    .map(([type, { count, totalMinutes }]) => ({
      type,
      count,
      averageDurationMinutes: Math.round(totalMinutes / count),
    }))
    .sort((a, b) => b.count - a.count);

  return res.json({ period, totalCount: appointments.length, types });
});

router.get("/:id", async (req, res) => {
  const id = String(req.params.id);
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: {
      pet: true,
      vet: { select: { fullName: true } },
      owner: { select: { fullName: true } },
      medicalRecord: true,
    },
  });
  if (!appointment) {
    return res.status(404).json({ error: "Randevu bulunamadı" });
  }
  const isOwner = appointment.ownerId === req.user!.userId;
  const isVet = appointment.vetId === req.user!.userId;
  if (!isOwner && !isVet) {
    return res.status(403).json({ error: "Bu randevuya erişim yetkiniz yok" });
  }
  return res.json({ appointment });
});

// Hayvan sahibi kendi randevusunu iptal eder (randevu saatine en az 2 saat kala)
router.put("/:id/cancel", requireRole("pet_owner"), async (req, res) => {
  const id = String(req.params.id);
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) {
    return res.status(404).json({ error: "Randevu bulunamadı" });
  }
  if (appointment.ownerId !== req.user!.userId) {
    return res.status(403).json({ error: "Bu randevuya erişim yetkiniz yok" });
  }
  if (appointment.status === "completed" || appointment.status === "cancelled") {
    return res.status(400).json({ error: "Bu randevu artık iptal edilemez" });
  }

  const [hh, mm] = appointment.startTime.split(":").map(Number);
  const appointmentDateTime = new Date(appointment.date);
  appointmentDateTime.setUTCHours(hh, mm, 0, 0);
  const twoHoursMs = 2 * 60 * 60 * 1000;
  if (appointmentDateTime.getTime() - Date.now() < twoHoursMs) {
    return res.status(400).json({ error: "Randevuya 2 saatten az kaldığı için iptal edilemez" });
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: { status: "cancelled" },
  });
  return res.json({ appointment: updated });
});

// Veteriner randevu durumunu günceller (confirmed/completed/cancelled/no_show)
router.put("/:id/status", requireRole("vet_admin"), async (req, res) => {
  const id = String(req.params.id);
  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) {
    return res.status(404).json({ error: "Randevu bulunamadı" });
  }
  if (appointment.vetId !== req.user!.userId) {
    return res.status(403).json({ error: "Bu randevuya erişim yetkiniz yok" });
  }
  if (appointment.status === "completed" || appointment.status === "cancelled") {
    return res.status(400).json({ error: "Bu randevunun durumu artık değiştirilemez" });
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: { status: parsed.data.status },
  });
  return res.json({ appointment: updated });
});

// Tamamlanmış bir randevuya muayene kaydı ekler. Kayıt sonradan hiç düzenlenemez/silinemez.
router.post("/:id/medical-record", requireRole("vet_admin"), async (req, res) => {
  const id = String(req.params.id);
  const parsed = createMedicalRecordSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) {
    return res.status(404).json({ error: "Randevu bulunamadı" });
  }
  if (appointment.vetId !== req.user!.userId) {
    return res.status(403).json({ error: "Bu randevuya erişim yetkiniz yok" });
  }
  if (appointment.status !== "completed") {
    return res
      .status(400)
      .json({ error: "Muayene kaydı sadece tamamlanmış randevulara eklenebilir" });
  }

  const existing = await prisma.medicalRecord.findUnique({ where: { appointmentId: id } });
  if (existing) {
    return res.status(409).json({ error: "Bu randevu için zaten muayene kaydı girilmiş" });
  }

  const record = await prisma.medicalRecord.create({
    data: {
      appointmentId: id,
      petId: appointment.petId,
      vetId: appointment.vetId,
      ...parsed.data,
    },
  });
  return res.status(201).json({ record });
});

export default router;
