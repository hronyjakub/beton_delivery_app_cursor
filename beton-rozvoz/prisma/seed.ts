import { PrismaClient, Role, VehicleKind } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("demo123", 10);

  await prisma.user.upsert({
    where: { email: "admin@demo.cz" },
    update: {},
    create: {
      email: "admin@demo.cz",
      passwordHash: password,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "operator@demo.cz" },
    update: {},
    create: {
      email: "operator@demo.cz",
      passwordHash: password,
      role: Role.OPERATOR,
    },
  });

  const plant = await prisma.plant.upsert({
    where: { id: "seed-plant-1" },
    update: {},
    create: {
      id: "seed-plant-1",
      name: "Betonárna Centrum",
      lat: 50.0755,
      lng: 14.4378,
    },
  });

  await prisma.driver.upsert({
    where: { id: "seed-driver-1" },
    update: {},
    create: { id: "seed-driver-1", name: "Jan Novák", phone: "+420 601 000 001" },
  });

  await prisma.driver.upsert({
    where: { id: "seed-driver-2" },
    update: {},
    create: { id: "seed-driver-2", name: "Petr Svoboda", phone: "+420 601 000 002" },
  });

  for (const v of [
    { id: "seed-v-1", name: "Domíchávač 01", plate: "1A2 3456", kind: VehicleKind.MIXER },
    { id: "seed-v-2", name: "Sklápěč 02", plate: "1B2 7890", kind: VehicleKind.TIPPER },
    { id: "seed-v-3", name: "Pumpa 03", plate: "1C2 1111", kind: VehicleKind.PUMP },
  ] as const) {
    await prisma.vehicle.upsert({
      where: { id: v.id },
      update: {},
      create: {
        id: v.id,
        name: v.name,
        licensePlate: v.plate,
        kind: v.kind,
        plantId: plant.id,
      },
    });
  }

  await prisma.concreteType.upsert({
    where: { id: "seed-ct-1" },
    update: {},
    create: { id: "seed-ct-1", name: "C25/30", grade: "XC1" },
  });
  await prisma.concreteType.upsert({
    where: { id: "seed-ct-2" },
    update: {},
    create: { id: "seed-ct-2", name: "C30/37", grade: "XC2" },
  });

  for (const kind of [VehicleKind.TIPPER, VehicleKind.MIXER, VehicleKind.PUMP]) {
    await prisma.predictionProfile.upsert({
      where: { vehicleKind: kind },
      update: {},
      create: { vehicleKind: kind, sampleCount: 0 },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
