import Link from "next/link";
import { requireRole } from "@/lib/authz";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("ADMIN");

  const tab =
    "rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Administrace</h1>
        <p className="mt-1 text-sm text-zinc-600">Správa provozoven, vozidel, řidičů, betonu a uživatelů.</p>
      </div>

      <div className="flex flex-wrap gap-2 rounded-xl border border-zinc-200 bg-white p-2 shadow-sm">
        <Link className={tab} href="/admin/plants">
          Betonárny
        </Link>
        <Link className={tab} href="/admin/vehicles">
          Vozidla
        </Link>
        <Link className={tab} href="/admin/drivers">
          Řidiči
        </Link>
        <Link className={tab} href="/admin/concrete">
          Typy betonu
        </Link>
        <Link className={tab} href="/admin/users">
          Uživatelé
        </Link>
        <Link className={tab} href="/admin/database">
          Databáze
        </Link>
      </div>

      {children}
    </div>
  );
}
