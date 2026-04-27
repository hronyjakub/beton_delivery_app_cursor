"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/authz";
import { VehicleKind } from "@prisma/client";

export async function createPlant(formData: FormData) {
  await requireRole("ADMIN");
  const name = String(formData.get("name") ?? "").trim();
  const lat = Number(formData.get("lat"));
  const lng = Number(formData.get("lng"));
  if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) redirect("/admin/plants?e=1");
  await prisma.plant.create({ data: { name, lat, lng } });
  redirect("/admin/plants");
}

export async function createVehicle(formData: FormData) {
  await requireRole("ADMIN");
  const name = String(formData.get("name") ?? "").trim();
  const licensePlate = String(formData.get("licensePlate") ?? "").trim();
  const kind = String(formData.get("kind") ?? "") as VehicleKind;
  const plantId = String(formData.get("plantId") ?? "") || null;
  if (!name || !licensePlate || !["TIPPER", "MIXER", "PUMP"].includes(kind)) redirect("/admin/vehicles?e=1");
  await prisma.vehicle.create({
    data: {
      name,
      licensePlate,
      kind,
      plantId: plantId && plantId !== "none" ? plantId : null,
    },
  });
  redirect("/admin/vehicles");
}

export async function createDriver(formData: FormData) {
  await requireRole("ADMIN");
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  if (!name) redirect("/admin/drivers?e=1");
  await prisma.driver.create({ data: { name, phone } });
  redirect("/admin/drivers");
}

export async function createConcreteType(formData: FormData) {
  await requireRole("ADMIN");
  const name = String(formData.get("name") ?? "").trim();
  const grade = String(formData.get("grade") ?? "").trim() || null;
  if (!name) redirect("/admin/concrete?e=1");
  await prisma.concreteType.create({ data: { name, grade } });
  redirect("/admin/concrete");
}

export async function createUser(formData: FormData) {
  await requireRole("ADMIN");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "") as "ADMIN" | "OPERATOR";
  if (!email || password.length < 6 || !["ADMIN", "OPERATOR"].includes(role)) redirect("/admin/users?e=1");
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { email, passwordHash, role } });
  redirect("/admin/users");
}
