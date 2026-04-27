import Link from "next/link";
import type { Role } from "@prisma/client";
import { logoutAction } from "@/app/logout/actions";

export function Nav({ role, email }: { role: Role; email: string }) {
  const link = "text-sm text-zinc-600 hover:text-zinc-900";
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="text-sm font-semibold">
            Beton rozvoz
          </Link>
          <nav className="flex flex-wrap gap-4">
            <Link className={link} href="/dashboard">
              Přehled
            </Link>
            <Link className={link} href="/orders">
              Objednávky
            </Link>
            <Link className={link} href="/calendar">
              Kalendář
            </Link>
            {role === "ADMIN" ? (
              <Link className={link} href="/admin">
                Administrace
              </Link>
            ) : null}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-zinc-500 sm:inline">
            {email} · {role === "ADMIN" ? "admin" : "operátor"}
          </span>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
            >
              Odhlásit
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
