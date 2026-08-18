import express from "express";

const app = express();
const PORT = 3000;

app.get("/", (req, res) => {
  res.send("Vet Randevu Sistemi backend çalışıyor!");
});

app.listen(PORT, () => {
  console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor`);
});
