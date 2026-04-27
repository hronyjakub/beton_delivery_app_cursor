import { PrismaClient } from "@prisma/client";
import { getResolvedDatabaseUrl } from "@/lib/db-config";

type Ref = { client: PrismaClient | null; url: string | null };

const globalForPrisma = globalThis as unknown as { prismaRef?: Ref };

function getRef(): Ref {
  if (!globalForPrisma.prismaRef) {
    globalForPrisma.prismaRef = { client: null, url: null };
  }
  return globalForPrisma.prismaRef;
}

function getClient(): PrismaClient {
  const url = getResolvedDatabaseUrl();
  const ref = getRef();
  if (!ref.client || ref.url !== url) {
    void ref.client?.$disconnect().catch(() => {});
    ref.client = new PrismaClient({
      datasources: { db: { url } },
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
    ref.url = url;
  }
  return ref.client;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getClient();
    const value = Reflect.get(client as object, prop, receiver);
    if (typeof value === "function") {
      return value.bind(client);
    }
    return value;
  },
}) as PrismaClient;
