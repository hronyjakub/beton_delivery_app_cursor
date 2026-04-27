"use server";

import { addMinutes } from "date-fns";
import { OrderStatus } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { haversineKm } from "@/lib/geo";
import { estimateMinutes, mergeEma, observedRates } from "@/lib/prediction";
import { requireSession } from "@/lib/authz";

function overlap(a0: Date, a1: Date, b0: Date, b1: Date) {
  return a0 < b1 && b0 < a1;
}

async function assertVehicleFree(params: {
  vehicleId: string;
  plannedStart: Date;
  plannedEnd: Date;
  ignoreOrderId?: string;
}) {
  const busy = await prisma.order.findMany({
    where: {
      vehicleId: params.vehicleId,
      status: { in: [OrderStatus.PLANNED, OrderStatus.IN_PROGRESS] },
      ...(params.ignoreOrderId ? { NOT: { id: params.ignoreOrderId } } : {}),
    },
    select: { id: true, plannedStart: true, plannedEnd: true },
  });

  for (const o of busy) {
    if (overlap(params.plannedStart, params.plannedEnd, o.plannedStart, o.plannedEnd)) {
      throw new Error("AUTO_OBSAZENE");
    }
  }
}

export async function createOrder(formData: FormData) {
  await requireSession();

  const plantId = String(formData.get("plantId") ?? "");
  const address = String(formData.get("address") ?? "").trim();
  const deliveryLat = Number(formData.get("deliveryLat"));
  const deliveryLng = Number(formData.get("deliveryLng"));
  const volumeM3 = Number(formData.get("volumeM3"));
  const concreteTypeId = String(formData.get("concreteTypeId") ?? "");
  const vehicleId = String(formData.get("vehicleId") ?? "");
  const driverId = String(formData.get("driverId") ?? "");
  const plannedStartRaw = String(formData.get("plannedStart") ?? "");

  if (!plantId || !address || !concreteTypeId || !vehicleId || !driverId || !plannedStartRaw) {
    redirect("/orders/new?e=missing");
  }
  if (!Number.isFinite(deliveryLat) || !Number.isFinite(deliveryLng)) {
    redirect("/orders/new?e=geo");
  }
  if (!Number.isFinite(volumeM3) || volumeM3 <= 0) {
    redirect("/orders/new?e=vol");
  }

  const plannedStart = new Date(plannedStartRaw);
  if (Number.isNaN(plannedStart.getTime())) {
    redirect("/orders/new?e=time");
  }

  const plant = await prisma.plant.findUnique({ where: { id: plantId } });
  const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
  if (!plant || !vehicle) {
    redirect("/orders/new?e=data");
  }

  const distanceKm = haversineKm(plant.lat, plant.lng, deliveryLat, deliveryLng);
  const profile = await prisma.predictionProfile.findUnique({
    where: { vehicleKind: vehicle.kind },
  });

  const est = estimateMinutes({
    kind: vehicle.kind,
    distanceKm,
    volumeM3,
    profile,
  });

  const plannedEnd = addMinutes(plannedStart, est.totalMin);

  try {
    await assertVehicleFree({ vehicleId, plannedStart, plannedEnd });
  } catch (e) {
    if (e instanceof Error && e.message === "AUTO_OBSAZENE") {
      redirect("/orders/new?e=overlap");
    }
    throw e;
  }

  const me = await requireSession();

  await prisma.order.create({
    data: {
      plantId,
      address,
      deliveryLat,
      deliveryLng,
      volumeM3,
      concreteTypeId,
      vehicleId,
      driverId,
      plannedStart,
      plannedEnd,
      distanceKm,
      estDriveOutMin: est.driveOutMin,
      estUnloadMin: est.unloadMin,
      estDriveBackMin: est.driveBackMin,
      estBufferMin: est.bufferMin,
      status: OrderStatus.PLANNED,
      createdById: me.sub,
    },
  });

  redirect("/orders");
}

export async function completeOrder(formData: FormData) {
  await requireSession();

  const orderId = String(formData.get("orderId") ?? "");
  const driveOutMin = Number(formData.get("driveOutMin"));
  const unloadMin = Number(formData.get("unloadMin"));
  const driveBackMin = Number(formData.get("driveBackMin"));

  if (!orderId) redirect("/orders?e=id");
  if (![driveOutMin, unloadMin, driveBackMin].every((n) => Number.isFinite(n) && n >= 0)) {
    redirect(`/orders/${orderId}?e=nums`);
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { vehicle: true },
  });
  if (!order || order.status === OrderStatus.CANCELLED) {
    redirect("/orders?e=missing");
  }

  const rates = observedRates({
    kind: order.vehicle.kind,
    distanceKm: order.distanceKm,
    volumeM3: order.volumeM3,
    driveOutMin,
    unloadMin,
    driveBackMin,
  });

  await prisma.$transaction(async (tx) => {
    await tx.orderActual.upsert({
      where: { orderId },
      create: { orderId, driveOutMin, unloadMin, driveBackMin },
      update: { driveOutMin, unloadMin, driveBackMin },
    });

    await tx.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.DONE },
    });

    const prev = await tx.predictionProfile.findUnique({
      where: { vehicleKind: order.vehicle.kind },
    });
    if (!prev) return;

    const n = prev.sampleCount;
    const next = {
      sampleCount: n + 1,
      emaDriveOutMinPerKm: mergeEma(prev.emaDriveOutMinPerKm, rates.driveOutMinPerKm, n),
      emaDriveBackMinPerKm: mergeEma(prev.emaDriveBackMinPerKm, rates.driveBackMinPerKm, n),
      emaUnloadScale: mergeEma(prev.emaUnloadScale, rates.unloadScale, n),
    };

    await tx.predictionProfile.update({
      where: { vehicleKind: order.vehicle.kind },
      data: next,
    });
  });

  redirect(`/orders/${orderId}?done=1`);
}

export async function setOrderStatus(formData: FormData) {
  await requireSession();
  const orderId = String(formData.get("orderId") ?? "");
  const statusRaw = String(formData.get("status") ?? "");
  if (!orderId || !["PLANNED", "IN_PROGRESS", "CANCELLED"].includes(statusRaw)) {
    redirect("/orders?e=status");
  }
  const status = statusRaw as OrderStatus;
  await prisma.order.update({ where: { id: orderId }, data: { status } });
  redirect(`/orders/${orderId}`);
}
