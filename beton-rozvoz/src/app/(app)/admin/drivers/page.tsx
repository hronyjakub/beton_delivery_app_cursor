import { prisma } from "@/lib/prisma";
import { createDriver } from "@/app/actions/admin";

export default async function AdminDriversPage() {
  const drivers = await prisma.driver.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-semibold">Přidat řidiče</div>
        <form action={createDriver} className="mt-3 space-y-3">
          <label className="block text-sm">
            Jméno
            <input name="name" required className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </label>
          <label className="block text-sm">
            Telefon (volitelné)
            <input name="phone" className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </label>
          <button className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800">
            Uložit
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-semibold">Seznam</div>
        <ul className="mt-3 divide-y divide-zinc-100 text-sm">
          {drivers.map((d) => (
            <li key={d.id} className="py-2">
              <div className="font-medium">{d.name}</div>
              {d.phone ? <div className="text-xs text-zinc-500">{d.phone}</div> : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
