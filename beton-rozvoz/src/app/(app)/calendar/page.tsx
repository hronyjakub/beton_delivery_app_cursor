import { addDays, format, startOfDay } from "date-fns";
import { cs } from "date-fns/locale";
import { prisma } from "@/lib/prisma";

export default async function CalendarPage() {
  const from = startOfDay(new Date());
  const to = addDays(from, 14);

  const orders = await prisma.order.findMany({
    where: { plannedStart: { gte: from, lte: to } },
    orderBy: { plannedStart: "asc" },
    include: { vehicle: true, driver: true },
  });

  const vehicles = await prisma.vehicle.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Kalendář (14 dní)</h1>
        <p className="mt-1 text-sm text-zinc-600">Bloky = plánované okno vozidla podle odhadu.</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm">
        <table className="min-w-[900px] w-full text-left text-xs">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
            <tr>
              <th className="px-2 py-2 font-medium">Vozidlo</th>
              {Array.from({ length: 14 }).map((_, i) => {
                const d = addDays(from, i);
                return (
                  <th key={i} className="px-2 py-2 font-medium whitespace-nowrap">
                    {format(d, "EEE d.M.", { locale: cs })}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id} className="border-b border-zinc-100 align-top">
                <td className="px-2 py-2 font-medium whitespace-nowrap">
                  <div>{v.name}</div>
                  <div className="text-[10px] text-zinc-500">{v.kind}</div>
                </td>
                {Array.from({ length: 14 }).map((_, i) => {
                  const day = addDays(from, i);
                  const dayStart = startOfDay(day);
                  const dayEnd = addDays(dayStart, 1);
                  const items = orders.filter(
                    (o) => o.vehicleId === v.id && o.plannedStart < dayEnd && o.plannedEnd > dayStart,
                  );
                  return (
                    <td key={i} className="px-2 py-2">
                      <div className="space-y-1">
                        {items.map((o) => (
                          <a
                            key={o.id}
                            href={`/orders/${o.id}`}
                            className="block rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 hover:bg-zinc-100"
                            title={o.address}
                          >
                            <div className="font-medium text-zinc-900">
                              {format(o.plannedStart, "HH:mm")}–{format(o.plannedEnd, "HH:mm")}
                            </div>
                            <div className="text-[10px] text-zinc-600">{o.driver.name}</div>
                          </a>
                        ))}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
