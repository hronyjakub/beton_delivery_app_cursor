import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { getSession } from "@/lib/session";

export async function requireSession() {
  const s = await getSession();
  if (!s) redirect("/login");
  return s;
}

export async function requireRole(role: Role) {
  const s = await requireSession();
  if (s.role !== role) redirect("/dashboard");
  return s;
}
