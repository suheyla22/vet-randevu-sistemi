import express from "express";
import authRoutes from "./routes/auth.routes";
import petRoutes from "./routes/pet.routes";
import vetRoutes from "./routes/vet.routes";
import availabilityRoutes from "./routes/availability.routes";
import appointmentRoutes from "./routes/appointment.routes";
import adminRoutes from "./routes/admin.routes";
import { authenticate } from "./middleware/auth";

export const app = express();

app.use(express.json());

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
