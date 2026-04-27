import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

export default async function DashboardPage() {
  const [orderTotal, plantTotal, vehicleTotal] = await Promise.all([
    prisma.order.count(),
    prisma.plant.count(),
    prisma.vehicle.count(),
  ]);

  const active = await prisma.order.count({
    where: { status: { in: [OrderStatus.PLANNED, OrderStatus.IN_PROGRESS] } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Přehled</h1>
        <p className="mt-1 text-sm text-zinc-600">Rychlý stav provozu a odkaz na práci.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-zinc-500">Aktivní zakázky</div>
          <div className="mt-2 text-3xl font-semibold">{active}</div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-zinc-500">Objednávky celkem</div>
          <div className="mt-2 text-3xl font-semibold">{orderTotal}</div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-zinc-500">Zdroje</div>
          <div className="mt-2 text-sm text-zinc-700">
            Betonárny: <span className="font-semibold">{plantTotal}</span>
            <span className="mx-2 text-zinc-300">·</span>
            Vozidla: <span className="font-semibold">{vehicleTotal}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/orders/new"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Nová objednávka
        </Link>
        <Link
          href="/calendar"
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-50"
        >
          Kalendář vozidel
        </Link>
      </div>
    </div>
  );
}
