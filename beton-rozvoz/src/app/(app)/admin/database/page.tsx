import { clearDatabasePath, saveDatabasePath } from "@/app/actions/database";
import { getConfigFilePathForDisplay, readDbConfig, getResolvedDatabaseUrl } from "@/lib/db-config";

export default async function AdminDatabasePage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = (await searchParams) ?? {};
  const saved = sp.saved === "1";
  const cfg = readDbConfig();
  const effectiveUrl = getResolvedDatabaseUrl();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Soubor databáze (SQLite)</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Cesta se ukládá do konfiguračního souboru v projektu. Aplikace k ní připojí Prisma za běhu (bez úpravy{" "}
          <span className="font-mono">.env</span>).
        </p>
      </div>

      {saved ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          Nastavení uloženo. Pokud je soubor nový, spusťte se shodnou cestou v <span className="font-mono">.env</span>{" "}
          <span className="font-mono">npx prisma db push</span> a <span className="font-mono">npm run db:seed</span>.
        </div>
      ) : null}

      <div className="space-y-2 rounded-xl border border-zinc-200 bg-white p-4 text-sm shadow-sm">
        <div>
          <span className="text-zinc-500">Konfigurační soubor:</span>{" "}
          <span className="break-all font-mono text-xs">{getConfigFilePathForDisplay()}</span>
        </div>
        <div>
          <span className="text-zinc-500">Aktuálně používaná URL:</span>{" "}
          <span className="break-all font-mono text-xs">{effectiveUrl}</span>
        </div>
      </div>

      <form action={saveDatabasePath} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <label className="block text-sm font-medium">
          Cesta k souboru .db
          <input
            name="sqliteFile"
            defaultValue={cfg.sqliteFile ?? ""}
            placeholder="Např. C:\Data\beton.db nebo data\moje.db"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm"
          />
        </label>
        <p className="text-xs text-zinc-500">
          V prohlížeči nejde bezpečně vybrat libovolný soubor na disku jako cestu. Zkopírujte úplnou cestu (ve Windows:
          Průzkumník → soubor → Shift+pravý klik → „Copy as path“ a uvozovky smažte). Prázdné pole + „Uložit“ = stejné
          jako „Vymazat nastavení“.
        </p>
        <button type="submit" className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800">
          Uložit cestu
        </button>
      </form>

      <form action={clearDatabasePath}>
        <button
          type="submit"
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-50"
        >
          Vymazat nastavení (zpět na .env / výchozí)
        </button>
      </form>

      <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
        <p>
          <strong>Prisma CLI</strong> (migrate / seed) stále čte <span className="font-mono">DATABASE_URL</span> z{" "}
          <span className="font-mono">.env</span>. Ať se schémata shodují, nastavte v <span className="font-mono">.env</span>{" "}
          stejnou cestu jako zde, nebo používejte jen výchozí <span className="font-mono">data/beton.db</span>.
        </p>
        <p>
          Po změně cesty může být potřeba <strong>restartovat</strong> server (<span className="font-mono">npm run dev</span>).
        </p>
      </div>
    </div>
  );
}
