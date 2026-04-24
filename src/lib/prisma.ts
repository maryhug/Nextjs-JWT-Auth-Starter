// ============================================================
// src/lib/prisma.ts
// ============================================================
// Singleton de PrismaClient para Next.js.
//
// ¿Por qué singleton?
// Next.js en desarrollo recarga módulos constantemente (Hot Reload).
// Sin singleton, cada recarga crearía una nueva conexión a la DB,
// agotando el pool. Guardamos la instancia en globalThis para
// que persista entre recargas.
// ============================================================

import { PrismaClient } from "@prisma/client";

// Extendemos globalThis para TypeScript (evita error de tipo)
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
