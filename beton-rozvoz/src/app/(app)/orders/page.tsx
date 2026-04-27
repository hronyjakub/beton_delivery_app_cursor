import Link from "next/link";
import { format } from "date-fns";
import { cs } from "date-fns/locale";
import { prisma } from "@/lib/prisma";

export default async function OrdersPage() {
  const rows = await prisma.order.findMany({
    orderBy: { plannedStart: "asc" },
    include: {
      plant: true,
      vehicle: true,
      driver: true,
      concreteType: true,
    },
    take: 200,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Objednávky</h1>
          <p className="mt-1 text-sm text-zinc-600">Plánované časy vycházejí z odhadu + rezervy auta.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/export/orders"
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-50"
          >
            Stáhnout Excel
          </a>
          <Link
            href="/orders/new"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Nová
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-600">
            <tr>
              <th className="px-3 py-2 font-medium">Začátek</th>
              <th className="px-3 py-2 font-medium">Auto</th>
              <th className="px-3 py-2 font-medium">Řidič</th>
              <th className="px-3 py-2 font-medium">Beton</th>
              <th className="px-3 py-2 font-medium">m³</th>
              <th className="px-3 py-2 font-medium">Stav</th>
              <th className="px-3 py-2 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} className="border-b border-zinc-100 last:border-0">
                <td className="px-3 py-2 whitespace-nowrap">
                  {format(o.plannedStart, "Pp", { locale: cs })}
                </td>
                <td className="px-3 py-2">
                  {o.vehicle.name}
                  <div className="text-xs text-zinc-500">{o.vehicle.kind}</div>
                </td>
                <td className="px-3 py-2">{o.driver.name}</td>
                <td className="px-3 py-2">{o.concreteType.name}</td>
                <td className="px-3 py-2">{o.volumeM3}</td>
                <td className="px-3 py-2">{o.status}</td>
                <td className="px-3 py-2 text-right">
                  <Link className="text-sm text-zinc-700 underline" href={`/orders/${o.id}`}>
                    Detail
                  </Link>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td className="px-3 py-6 text-center text-sm text-zinc-600" colSpan={7}>
                  Zatím žádné objednávky.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
