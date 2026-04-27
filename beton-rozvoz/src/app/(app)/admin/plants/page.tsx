import { prisma } from "@/lib/prisma";
import { createPlant } from "@/app/actions/admin";

export default async function AdminPlantsPage() {
  const plants = await prisma.plant.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-semibold">Přidat betonárnu</div>
        <form action={createPlant} className="mt-3 space-y-3">
          <label className="block text-sm">
            Název
            <input name="name" required className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              Zeměpisná šířka
              <input
                name="lat"
                type="number"
                step="0.000001"
                required
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm">
              Zeměpisná délka
              <input
                name="lng"
                type="number"
                step="0.000001"
                required
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              />
            </label>
          </div>
          <button className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800">
            Uložit
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-semibold">Seznam</div>
        <ul className="mt-3 divide-y divide-zinc-100 text-sm">
          {plants.map((p) => (
            <li key={p.id} className="py-2">
              <div className="font-medium">{p.name}</div>
              <div className="text-xs text-zinc-500">
                {p.lat.toFixed(5)}, {p.lng.toFixed(5)}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
