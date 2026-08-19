import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, requireAdmin } from "../middleware/auth";

const router = Router();

router.use(authenticate, requireAdmin);

// Onay bekleyen veteriner kayıtlarını listeler
router.get("/vets/pending", async (req, res) => {
  const pending = await prisma.user.findMany({
    where: { role: "vet_admin", isApproved: false },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      createdAt: true,
      vetProfile: { select: { licenseNumber: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return res.json({ vets: pending });
});

// Bekleyen veterineri onaylar, artık giriş yapabilir
router.put("/vets/:id/approve", async (req, res) => {
  const id = String(req.params.id);
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== "vet_admin") {
    return res.status(404).json({ error: "Bekleyen veteriner kaydı bulunamadı" });
  }

  const updated = await prisma.user.update({ where: { id }, data: { isApproved: true } });
  return res.json({
    user: { id: updated.id, fullName: updated.fullName, email: updated.email },
  });
});

// Bekleyen veteriner başvurusunu reddeder (hesabı siler)
router.delete("/vets/:id", async (req, res) => {
  const id = String(req.params.id);
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== "vet_admin" || user.isApproved) {
    return res.status(404).json({ error: "Bekleyen veteriner kaydı bulunamadı" });
  }

  await prisma.$transaction([
    prisma.vetProfile.deleteMany({ where: { userId: id } }),
    prisma.user.delete({ where: { id } }),
  ]);
  return res.status(204).send();
});

export default router;
