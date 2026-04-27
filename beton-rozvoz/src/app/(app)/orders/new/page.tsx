import { prisma } from "@/lib/prisma";
import { OrderFormClient } from "@/components/OrderFormClient";

export default async function NewOrderPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = (await searchParams) ?? {};
  const e = typeof sp.e === "string" ? sp.e : undefined;

  const [plants, vehicles, drivers, concreteTypes] = await Promise.all([
    prisma.plant.findMany({ orderBy: { name: "asc" } }),
    prisma.vehicle.findMany({ orderBy: { name: "asc" }, include: { plant: true } }),
    prisma.driver.findMany({ orderBy: { name: "asc" } }),
    prisma.concreteType.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (plants.length === 0 || vehicles.length === 0 || drivers.length === 0 || concreteTypes.length === 0) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Chybí seed data (betonárna / vozidlo / řidič / beton). Spusťte{" "}
        <span className="font-mono">npm run db:push</span> a <span className="font-mono">npm run db:seed</span>.
      </div>
    );
  }

  const err =
    e === "overlap"
      ? "Vybrané auto je v tomto intervalu už obsazené jinou zakázkou."
      : e === "missing"
        ? "Vyplňte všechna povinná pole."
        : e === "geo"
          ? "Neplatné souřadnice doručení."
          : e === "vol"
            ? "Neplatný objem."
            : e === "time"
              ? "Neplatný čas začátku."
              : e === "data"
                ? "Neplatná data formuláře."
                : null;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Nová objednávka</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Mapa + parametry. Systém dopočítá vzdálenost, odhad času a uzavře časové okno vozidla.
        </p>
      </div>

      {err ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{err}</div>
      ) : null}

      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <OrderFormClient plants={plants} vehicles={vehicles} drivers={drivers} concreteTypes={concreteTypes} />
      </div>
    </div>
  );
}
