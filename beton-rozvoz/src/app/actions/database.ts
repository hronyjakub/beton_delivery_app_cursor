"use server";

import { redirect } from "next/navigation";
import { writeDbConfig } from "@/lib/db-config";
import { requireRole } from "@/lib/authz";

export async function saveDatabasePath(formData: FormData) {
  await requireRole("ADMIN");

  const sqliteFile = String(formData.get("sqliteFile") ?? "").trim();
  if (!sqliteFile) {
    writeDbConfig({});
  } else {
    writeDbConfig({ sqliteFile });
  }

  redirect("/admin/database?saved=1");
}

export async function clearDatabasePath() {
  await requireRole("ADMIN");
  writeDbConfig({});
  redirect("/admin/database?saved=1");
}
