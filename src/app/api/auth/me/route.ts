// ============================================================
// src/app/api/auth/me/route.ts
// ============================================================
// Devuelve el perfil del usuario autenticado.
// Lee el accessToken de la cookie y verifica la firma JWT.
// ============================================================

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import type { ApiResponse, PublicUser } from "@/types";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "No autenticado" },
        { status: 401 }
      );
    }

    return NextResponse.json<ApiResponse<PublicUser>>(
      { success: true, message: "OK", data: user },
      { status: 200 }
    );
  } catch (error) {
    console.error("[ME]", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
