import { prisma } from "@/lib/prisma";
import { createVehicle } from "@/app/actions/admin";

export default async function AdminVehiclesPage() {
  const [vehicles, plants] = await Promise.all([
    prisma.vehicle.findMany({ orderBy: { name: "asc" }, include: { plant: true } }),
    prisma.plant.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-semibold">Přidat vozidlo</div>
        <form action={createVehicle} className="mt-3 space-y-3">
          <label className="block text-sm">
            Název
            <input name="name" required className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </label>
          <label className="block text-sm">
            SPZ
            <input
              name="licensePlate"
              required
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            Typ
            <select name="kind" required className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              <option value="TIPPER">Sklápěč</option>
              <option value="MIXER">Domíchávač</option>
              <option value="PUMP">Pumpa</option>
            </select>
          </label>
          <label className="block text-sm">
            Domovská betonárna (volitelné)
            <select name="plantId" className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              <option value="none">—</option>
              {plants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <button className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800">
            Uložit
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-semibold">Seznam</div>
        <ul className="mt-3 divide-y divide-zinc-100 text-sm">
          {vehicles.map((v) => (
            <li key={v.id} className="py-2">
              <div className="font-medium">
                {v.name} · {v.licensePlate}
              </div>
              <div className="text-xs text-zinc-500">
                {v.kind}
                {v.plant ? ` · ${v.plant.name}` : ""}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
