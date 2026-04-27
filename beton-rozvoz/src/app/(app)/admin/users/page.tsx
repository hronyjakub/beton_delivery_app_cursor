import { prisma } from "@/lib/prisma";
import { createUser } from "@/app/actions/admin";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({ orderBy: { email: "asc" } });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="text-sm font-semibold">Přidat uživatele</div>
        <form action={createUser} className="mt-3 space-y-3">
          <label className="block text-sm">
            E-mail
            <input
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            Heslo (min. 6 znaků)
            <input
              name="password"
              type="password"
              minLength={6}
              required
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            Role
            <select name="role" required className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              <option value="OPERATOR">Operátor</option>
              <option value="ADMIN">Admin</option>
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
          {users.map((u) => (
            <li key={u.id} className="py-2">
              <div className="font-medium">{u.email}</div>
              <div className="text-xs text-zinc-500">{u.role}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
