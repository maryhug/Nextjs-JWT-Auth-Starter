// ============================================================
// src/app/api/auth/refresh/route.ts
// ============================================================
// Renueva el access token usando el refresh token.
//
// Flujo del cliente cuando el access token expira:
// 1. Request a ruta protegida → 401 TOKEN_EXPIRED
// 2. Cliente llama a POST /api/auth/refresh automáticamente
// 3. Si el refresh token es válido → nuevo access token en cookie
// 4. Cliente reintenta la request original
// ============================================================

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRefreshToken, generateAccessToken } from "@/lib/jwt";
import { setAccessTokenCookie, clearAuthCookies, getRefreshToken } from "@/lib/cookies";
import type { ApiResponse } from "@/types";

export async function POST() {
  try {
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Refresh token no encontrado" },
        { status: 401 }
      );
    }

    // Buscar en DB (si no está → fue revocado o es falso)
    const stored = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: { select: { id: true, email: true, role: true } } },
    });

    if (!stored) {
      clearAuthCookies();
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Refresh token inválido o revocado" },
        { status: 401 }
      );
    }

    // Verificar expiración en DB
    if (new Date() > stored.expiresAt) {
      await prisma.refreshToken.delete({ where: { id: stored.id } });
      clearAuthCookies();
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Sesión expirada. Inicia sesión nuevamente." },
        { status: 401 }
      );
    }

    // Verificar firma JWT
    verifyRefreshToken(refreshToken);

    // Emitir nuevo access token
    const newAccessToken = generateAccessToken({
      userId: stored.user.id,
      email: stored.user.email,
      role: stored.user.role as "USER" | "ADMIN",
    });

    setAccessTokenCookie(newAccessToken);

    return NextResponse.json<ApiResponse>(
      { success: true, message: "Access token renovado" },
      { status: 200 }
    );
  } catch (error: unknown) {
    const e = error as { name?: string };
    if (e.name === "JsonWebTokenError" || e.name === "TokenExpiredError") {
      clearAuthCookies();
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Refresh token inválido" },
        { status: 401 }
      );
    }
    console.error("[REFRESH]", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
