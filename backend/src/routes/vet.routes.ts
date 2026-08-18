import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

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
