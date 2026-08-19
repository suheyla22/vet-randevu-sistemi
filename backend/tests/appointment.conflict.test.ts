import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";

// Testler her çalıştırmada çakışmasın diye benzersiz email'ler kullanıyoruz
const runId = Date.now();
const vetEmail = `test-vet-${runId}@example.com`;
const ownerEmail = `test-owner-${runId}@example.com`;

let vetToken: string;
let vetId: string;
let ownerToken: string;
let petId: string;

const TEST_DATE = new Date();
TEST_DATE.setUTCHours(0, 0, 0, 0);
const TEST_DATE_STR = TEST_DATE.toISOString().slice(0, 10);
const TEST_WEEKDAY = TEST_DATE.getUTCDay();

beforeAll(async () => {
  // Kayıt sonrası email doğrulaması ve admin onayı beklenir (token dönmez);
  // test bunu gerçek akışlara girmeden doğrudan veritabanında işaretleyerek atlıyor
  await request(app).post("/api/auth/register").send({
    fullName: "Test Vet",
    email: vetEmail,
    password: "sifre123",
    role: "vet_admin",
    licenseNumber: "TEST-LICENSE-1",
  });
  await prisma.user.update({
    where: { email: vetEmail },
    data: { isApproved: true, emailVerified: true },
  });

  const vetLoginRes = await request(app)
    .post("/api/auth/login")
    .send({ email: vetEmail, password: "sifre123" });
  vetToken = vetLoginRes.body.accessToken;
  vetId = vetLoginRes.body.user.id;

  await request(app)
    .post("/api/availability")
    .set("Authorization", `Bearer ${vetToken}`)
    .send({ weekday: TEST_WEEKDAY, startTime: "00:00", endTime: "23:59" });

  await request(app).post("/api/auth/register").send({
    fullName: "Test Owner",
    email: ownerEmail,
    password: "sifre123",
    role: "pet_owner",
  });
  await prisma.user.update({ where: { email: ownerEmail }, data: { emailVerified: true } });

  const ownerLoginRes = await request(app)
    .post("/api/auth/login")
    .send({ email: ownerEmail, password: "sifre123" });
  ownerToken = ownerLoginRes.body.accessToken;

  const petRes = await request(app)
    .post("/api/pets")
    .set("Authorization", `Bearer ${ownerToken}`)
    .send({ name: "Test Pet", species: "Kedi" });
  petId = petRes.body.pet.id;
});

afterAll(async () => {
  // Test sırasında oluşan veriyi temizle
  await prisma.appointment.deleteMany({ where: { vetId } });
  await prisma.availabilitySlot.deleteMany({ where: { vetId } });
  await prisma.pet.deleteMany({ where: { id: petId } });
  await prisma.vetProfile.deleteMany({ where: { userId: vetId } });
  await prisma.user.deleteMany({ where: { email: { in: [vetEmail, ownerEmail] } } });
  await prisma.$disconnect();
});

describe("Randevu çakışma kontrolü", () => {
  it("müsaitlik içindeki bir randevuyu kabul eder (201)", async () => {
    const res = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ petId, vetId, date: TEST_DATE_STR, startTime: "10:00", type: "rutin_kontrol", reason: "Test" });

    expect(res.status).toBe(201);
    expect(res.body.appointment.status).toBe("pending");
  });

  it("aynı saate ikinci bir randevuyu reddeder (409)", async () => {
    const res = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ petId, vetId, date: TEST_DATE_STR, startTime: "10:15", type: "rutin_kontrol", reason: "Çakışan" });

    expect(res.status).toBe(409);
  });

  it("müsaitlik tanımlanmamış bir güne randevuyu reddeder (400)", async () => {
    const nextDate = new Date(TEST_DATE);
    nextDate.setUTCDate(nextDate.getUTCDate() + 1);

    const res = await request(app)
      .post("/api/appointments")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        petId,
        vetId,
        date: nextDate.toISOString().slice(0, 10),
        startTime: "10:00",
        type: "rutin_kontrol",
        reason: "Tanımsız gün",
      });

    expect(res.status).toBe(400);
  });

  it("aynı zaman dilimine gelen 10 eşzamanlı istekten sadece 1'i başarılı olur", async () => {
    const attempts = Array.from({ length: 10 }, () =>
      request(app)
        .post("/api/appointments")
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ petId, vetId, date: TEST_DATE_STR, startTime: "15:00", type: "asi", reason: "Paralel" })
    );

    const results = await Promise.all(attempts);
    const successCount = results.filter((r) => r.status === 201).length;
    const conflictCount = results.filter((r) => r.status === 409).length;

    expect(successCount).toBe(1);
    expect(conflictCount).toBe(9);

    // Veritabanında da gerçekten tek satır olduğunu doğrula
    const rowCount = await prisma.appointment.count({
      where: { vetId, date: TEST_DATE, startTime: "15:00" },
    });
    expect(rowCount).toBe(1);
  });
});
