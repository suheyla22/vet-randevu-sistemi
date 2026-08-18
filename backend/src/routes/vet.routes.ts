import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireRole } from "../middleware/auth";
import { updateVetProfileSchema } from "../validators/vetProfile.schema";

const router = Router();

router.use(authenticate);

// Veterinerin kendi klinik/uzmanlık bilgisini görüntülemesi
router.get("/me/profile", requireRole("vet_admin"), async (req, res) => {
  const profile = await prisma.vetProfile.findUnique({ where: { userId: req.user!.userId } });
  return res.json({ profile });
});

// Veterinerin kendi klinik/uzmanlık bilgisini oluşturması ya da güncellemesi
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

// Hayvan sahibinin "veteriner seç" ekranı için kayıtlı tüm veterinerler
router.get("/", async (req, res) => {
  const vets = await prisma.user.findMany({
    where: { role: "vet_admin" },
    select: {
      id: true,
      fullName: true,
      email: true,
      vetProfile: { select: { specialty: true, clinicName: true, bio: true } },
    },
  });
  return res.json({ vets });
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

export default router;
