import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { loginAction } from "./actions";

export default async function LoginPage() {
  const s = await getSession();
  if (s) redirect("/dashboard");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <h1 className="text-2xl font-semibold tracking-tight">Beton rozvoz</h1>
      <p className="mt-1 text-sm text-zinc-600">Přihlášení operátora nebo administrátora.</p>

      <form action={loginAction} className="mt-8 space-y-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <label className="block text-sm font-medium">
          E-mail
          <input
            name="email"
            type="email"
            required
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-zinc-400 focus:ring-2"
            autoComplete="username"
          />
        </label>
        <label className="block text-sm font-medium">
          Heslo
          <input
            name="password"
            type="password"
            required
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none ring-zinc-400 focus:ring-2"
            autoComplete="current-password"
          />
        </label>
        <button
          type="submit"
          className="w-full rounded-lg bg-zinc-900 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Přihlásit
        </button>
        <p className="text-xs text-zinc-500">
          Demo: <span className="font-mono">admin@demo.cz</span> / <span className="font-mono">demo123</span> nebo{" "}
          <span className="font-mono">operator@demo.cz</span>
        </p>
      </form>
    </main>
  );
}
