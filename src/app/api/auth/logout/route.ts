// ============================================================
// src/app/api/auth/logout/route.ts
// ============================================================
// Revoca el refresh token en DB y limpia las cookies.
// Sin esto, el refresh token seguiría siendo válido hasta expirar.
// ============================================================

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clearAuthCookies, getRefreshToken } from "@/lib/cookies";
import type { ApiResponse } from "@/types";

export async function POST() {
  try {
    const refreshToken = getRefreshToken();

    if (refreshToken) {
      // deleteMany no falla si no encuentra el registro
      await prisma.refreshToken.deleteMany({
        where: { token: refreshToken },
      });
    }

    clearAuthCookies();

    return NextResponse.json<ApiResponse>(
      { success: true, message: "Logout exitoso" },
      { status: 200 }
    );
  } catch (error) {
    console.error("[LOGOUT]", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
