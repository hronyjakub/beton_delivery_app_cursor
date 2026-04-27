import { prisma } from "@/lib/prisma";
import { createConcreteType } from "@/app/actions/admin";

export default async function AdminConcretePage() {
  const items = await prisma.concreteType.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-semibold">Přidat typ betonu</div>
        <form action={createConcreteType} className="mt-3 space-y-3">
          <label className="block text-sm">
            Název
            <input name="name" required className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </label>
          <label className="block text-sm">
            Třída / poznámka (volitelné)
            <input name="grade" className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm" />
          </label>
          <button className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800">
            Uložit
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-semibold">Seznam</div>
        <ul className="mt-3 divide-y divide-zinc-100 text-sm">
          {items.map((c) => (
            <li key={c.id} className="py-2">
              <div className="font-medium">{c.name}</div>
              {c.grade ? <div className="text-xs text-zinc-500">{c.grade}</div> : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
