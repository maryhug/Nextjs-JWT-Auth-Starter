// ============================================================
// src/lib/auth.ts
// ============================================================
// Helper para obtener el usuario actual desde Server Components
// y Route Handlers leyendo la cookie de accessToken.
// ============================================================

import { cookies } from "next/headers";
import { verifyAccessToken } from "./jwt";
import { prisma } from "./prisma";
import type { JwtPayload, PublicUser } from "@/types";

// ─── Obtener payload del JWT (sin ir a DB) ───────────────────
// Útil cuando solo necesitas userId/role sin datos frescos
export const getTokenPayload = (): JwtPayload | null => {
  try {
    const token = cookies().get("accessToken")?.value;
    if (!token) return null;
    return verifyAccessToken(token);
  } catch {
    return null;
  }
};

// ─── Obtener usuario completo desde DB ──────────────────────
// Útil cuando necesitas datos actualizados del usuario
export const getCurrentUser = async (): Promise<PublicUser | null> => {
  try {
    const payload = getTokenPayload();
    if (!payload) return null;

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        createdAt: true,
      },
    });

    return user as PublicUser | null;
  } catch {
    return null;
  }
};
