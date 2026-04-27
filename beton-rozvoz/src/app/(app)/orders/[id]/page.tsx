import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { cs } from "date-fns/locale";
import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { completeOrder, setOrderStatus } from "@/app/actions/orders";

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = (await searchParams) ?? {};

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      plant: true,
      vehicle: true,
      driver: true,
      concreteType: true,
      actual: true,
    },
  });
  if (!order) notFound();

  const done = sp.done === "1";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs text-zinc-500">
            <Link className="underline" href="/orders">
              Objednávky
            </Link>{" "}
            / detail
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{order.address}</h1>
          <p className="mt-1 text-sm text-zinc-600">
            {format(order.plannedStart, "Pp", { locale: cs })} → {format(order.plannedEnd, "Pp", { locale: cs })}
          </p>
        </div>
        <div className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium">
          {order.status}
        </div>
      </div>

      {done ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          Zakázka byla uzavřena a data šla do učení predikce.
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-sm font-semibold">Provoz</div>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">Betonárna</dt>
              <dd className="font-medium">{order.plant.name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">Vozidlo</dt>
              <dd className="font-medium">
                {order.vehicle.name} ({order.vehicle.kind})
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">Řidič</dt>
              <dd className="font-medium">{order.driver.name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">Beton</dt>
              <dd className="font-medium">{order.concreteType.name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">Objem</dt>
              <dd className="font-medium">{order.volumeM3} m³</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">Vzdálenost</dt>
              <dd className="font-medium">{order.distanceKm.toFixed(2)} km</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-sm font-semibold">Odhad (při vytvoření)</div>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">Jízda tam</dt>
              <dd className="font-medium">{order.estDriveOutMin} min</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">Vykládka</dt>
              <dd className="font-medium">{order.estUnloadMin} min</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">Jízda zpět</dt>
              <dd className="font-medium">{order.estDriveBackMin} min</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-zinc-500">Rezerva</dt>
              <dd className="font-medium">{order.estBufferMin} min</dd>
            </div>
          </dl>
        </div>
      </div>

      {order.status !== OrderStatus.DONE && order.status !== OrderStatus.CANCELLED ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-sm font-semibold">Stav zakázky</div>
          <form action={setOrderStatus} className="mt-3 flex flex-wrap gap-2">
            <input type="hidden" name="orderId" value={order.id} />
            <button
              name="status"
              value="IN_PROGRESS"
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-50"
            >
              Označit: probíhá
            </button>
            <button
              name="status"
              value="PLANNED"
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-50"
            >
              Vrátit: plánováno
            </button>
            <button
              name="status"
              value="CANCELLED"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900 hover:bg-red-100"
            >
              Zrušit
            </button>
          </form>
        </div>
      ) : null}

      {order.actual ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-sm font-semibold">Skutečné časy</div>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
            <div>
              <div className="text-xs text-zinc-500">Jízda tam</div>
              <div className="font-medium">{order.actual.driveOutMin} min</div>
            </div>
            <div>
              <div className="text-xs text-zinc-500">Vykládka</div>
              <div className="font-medium">{order.actual.unloadMin} min</div>
            </div>
            <div>
              <div className="text-xs text-zinc-500">Jízda zpět</div>
              <div className="font-medium">{order.actual.driveBackMin} min</div>
            </div>
          </dl>
        </div>
      ) : order.status !== OrderStatus.CANCELLED ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-sm font-semibold">Uzavřít zakázku (jde do predikce)</div>
          <p className="mt-1 text-xs text-zinc-600">
            Zadejte reálné minuty po dokončení. Model si upraví odhady pro typ vozidla ({order.vehicle.kind}).
          </p>
          <form action={completeOrder} className="mt-4 grid gap-3 sm:grid-cols-4">
            <input type="hidden" name="orderId" value={order.id} />
            <label className="text-sm">
              Jízda tam (min)
              <input
                name="driveOutMin"
                type="number"
                min={0}
                required
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                defaultValue={order.estDriveOutMin}
              />
            </label>
            <label className="text-sm">
              Vykládka (min)
              <input
                name="unloadMin"
                type="number"
                min={0}
                required
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                defaultValue={order.estUnloadMin}
              />
            </label>
            <label className="text-sm">
              Jízda zpět (min)
              <input
                name="driveBackMin"
                type="number"
                min={0}
                required
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                defaultValue={order.estDriveBackMin}
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
              >
                Uložit a dokončit
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
