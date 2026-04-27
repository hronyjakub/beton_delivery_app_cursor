import fs from "fs";
import path from "path";

const CONFIG_DIR = path.join(process.cwd(), "data");
const CONFIG_FILE = path.join(CONFIG_DIR, "db-config.json");

export type DbConfigFile = {
  /** Absolutní nebo relativní cesta k souboru .db (bez prefixu file:) */
  sqliteFile?: string;
};

export function readDbConfig(): DbConfigFile {
  try {
    const raw = fs.readFileSync(CONFIG_FILE, "utf8");
    return JSON.parse(raw) as DbConfigFile;
  } catch {
    return {};
  }
}

export function writeDbConfig(cfg: DbConfigFile) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
  fs.writeFileSync(CONFIG_FILE, `${JSON.stringify(cfg, null, 2)}\n`, "utf8");
}

export function toPrismaSqliteUrl(filePath: string): string {
  const trimmed = filePath.trim();
  const abs = path.isAbsolute(trimmed) ? trimmed : path.join(process.cwd(), trimmed);
  const posix = abs.replace(/\\/g, "/");
  if (posix.startsWith("file:")) return posix;
  return `file:${posix}`;
}

/** URL pro Prisma: nejdřív ui konfigurace, pak env, pak výchozí ./data/beton.db */
export function getResolvedDatabaseUrl(): string {
  const cfg = readDbConfig();
  if (cfg.sqliteFile && cfg.sqliteFile.trim().length > 0) {
    return toPrismaSqliteUrl(cfg.sqliteFile);
  }
  const fromEnv = process.env.DATABASE_URL?.trim();
  if (fromEnv) return fromEnv;
  return toPrismaSqliteUrl(path.join(CONFIG_DIR, "beton.db"));
}

export function getConfigFilePathForDisplay() {
  return CONFIG_FILE;
}
