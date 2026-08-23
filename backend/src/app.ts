import express from "express";
import authRoutes from "./routes/auth.routes";
import petRoutes from "./routes/pet.routes";
import vetRoutes from "./routes/vet.routes";
import availabilityRoutes from "./routes/availability.routes";
import appointmentRoutes from "./routes/appointment.routes";
import adminRoutes from "./routes/admin.routes";
import { authenticate } from "./middleware/auth";
import { generalApiLimiter } from "./middleware/rateLimit";

export const app = express();

// Render/Vercel gibi ters proxy arkasında çalışırken gerçek istemci IP'sini
// X-Forwarded-For başlığından okuyabilmek için gerekli — yoksa rate limiting
// herkesi aynı IP sanıp tek bir kovaya koyar
app.set("trust proxy", 1);

app.use(express.json());
app.use("/api", generalApiLimiter);

app.get("/", (req, res) => {
  res.send("Vet Randevu Sistemi backend çalışıyor!");
});

app.use("/api/auth", authRoutes);
app.use("/api/pets", petRoutes);
app.use("/api/vets", vetRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/admin", adminRoutes);

// Middleware'i test etmek için basit, korumalı bir endpoint
app.get("/api/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

app.use((req, res) => {
  res.status(404).json({ error: "Bulunamadı" });
});

// Merkezi hata yakalayıcı — beklenmeyen hatalarda stack trace/iç detay hiçbir
// zaman istemciye sızmaz, sadece backend loglarına yazılır
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Beklenmeyen hata:", err);
  res.status(500).json({ error: "Sunucu hatası oluştu, lütfen tekrar dene." });
});
