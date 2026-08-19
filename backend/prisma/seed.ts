import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const DEMO_PASSWORD = "sifre123";

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const vet = await prisma.user.upsert({
    where: { email: "elif@vetklinik.com" },
    update: {},
    create: {
      fullName: "Elif Demir",
      email: "elif@vetklinik.com",
      passwordHash,
      role: "vet_admin",
      phone: "0555 111 22 33",
      isApproved: true, // demo hesabı, elle onaylı geliyor
      emailVerified: true, // demo hesabı, elle doğrulanmış geliyor
    },
  });

  await prisma.vetProfile.upsert({
    where: { userId: vet.id },
    update: {},
    create: {
      userId: vet.id,
      specialty: "İç Hastalıkları",
      clinicName: "Şifa Veteriner Kliniği",
      bio: "10 yıllık deneyimli veteriner hekim.",
      licenseNumber: "TR-VET-4821",
      // Ören, Anamur/Mersin — gerçek bir konum, kurgusal bir klinik adıyla
      address: "Ören Mahallesi, Anamur/Mersin",
      latitude: 36.0461506,
      longitude: 32.7791804,
    },
  });

  // Klinik yöneticisi: bekleyen veteriner başvurularını onaylayan hesap
  await prisma.user.upsert({
    where: { email: "admin@vetklinik.com" },
    update: {},
    create: {
      fullName: "Klinik Yöneticisi",
      email: "admin@vetklinik.com",
      passwordHash,
      role: "pet_owner",
      isAdmin: true,
      emailVerified: true,
    },
  });

  const owner = await prisma.user.upsert({
    where: { email: "mehmet@example.com" },
    update: {},
    create: {
      fullName: "Mehmet Kaya",
      email: "mehmet@example.com",
      passwordHash,
      role: "pet_owner",
      phone: "0555 444 55 66",
      emailVerified: true,
    },
  });

  const existingPets = await prisma.pet.findMany({ where: { ownerId: owner.id } });
  let boncuk = existingPets.find((p) => p.name === "Boncuk");
  if (!boncuk) {
    boncuk = await prisma.pet.create({
      data: {
        ownerId: owner.id,
        name: "Boncuk",
        species: "Kedi",
        breed: "Tekir",
        birthDate: new Date("2022-03-15"),
        weight: 3.2,
      },
    });
  }
  let duman = existingPets.find((p) => p.name === "Duman");
  if (!duman) {
    duman = await prisma.pet.create({
      data: {
        ownerId: owner.id,
        name: "Duman",
        species: "Köpek",
        breed: "Golden Retriever",
        birthDate: new Date("2020-07-01"),
        weight: 28,
      },
    });
  }

  // Pazartesi-Cuma 09:00-17:00 haftalık müsaitlik (zaten varsa tekrar eklemez)
  const existingSlots = await prisma.availabilitySlot.findMany({ where: { vetId: vet.id } });
  for (let weekday = 1; weekday <= 5; weekday++) {
    const already = existingSlots.some((s) => s.weekday === weekday && !s.isException);
    if (!already) {
      await prisma.availabilitySlot.create({
        data: { vetId: vet.id, weekday, startTime: "09:00", endTime: "17:00" },
      });
    }
  }

  console.log("Seed tamamlandı.\n");
  console.log("Veteriner girişi : elif@vetklinik.com / " + DEMO_PASSWORD);
  console.log("Hayvan sahibi girişi : mehmet@example.com / " + DEMO_PASSWORD);
  console.log("Admin girişi : admin@vetklinik.com / " + DEMO_PASSWORD);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
