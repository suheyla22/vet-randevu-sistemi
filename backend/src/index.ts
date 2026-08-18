import "dotenv/config";
import express from "express";
import authRoutes from "./routes/auth.routes";
import { authenticate } from "./middleware/auth";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Vet Randevu Sistemi backend çalışıyor!");
});

app.use("/api/auth", authRoutes);

// Middleware'i test etmek için basit, korumalı bir endpoint
app.get("/api/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

app.listen(PORT, () => {
  console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor`);
});
