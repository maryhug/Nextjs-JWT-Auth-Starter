// ============================================================
// src/app/api/auth/login/route.ts
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword } from "@/lib/password";
import { generateAccessToken, generateRefreshToken } from "@/lib/jwt";
import { setAccessTokenCookie, setRefreshTokenCookie } from "@/lib/cookies";
import { validateLogin } from "@/lib/validation";
import type { ApiResponse, PublicUser } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // ─── 1. Validar datos ────────────────────────────────────
    const { valid, errors } = validateLogin(body);
    if (!valid) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Datos inválidos", errors },
        { status: 400 }
      );
    }

    const { email, password } = body;

    // ─── 2. Buscar usuario ───────────────────────────────────
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // ⚠️ Mismo mensaje si no existe o si la contraseña es incorrecta.
    // Esto previene "user enumeration" (saber si un email está registrado).
    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Email o contraseña incorrectos" },
        { status: 401 }
      );
    }

    // ─── 3. Verificar contraseña ─────────────────────────────
    const valid2 = await comparePassword(password, user.password);
    if (!valid2) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Email o contraseña incorrectos" },
        { status: 401 }
      );
    }

    // ─── 4. Generar tokens ───────────────────────────────────
    const payload = { userId: user.id, email: user.email, role: user.role as "USER" | "ADMIN" };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // ─── 5. Guardar refresh token en DB ──────────────────────
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id, expiresAt },
    });

    // ─── 6. Cookies y respuesta ──────────────────────────────
    setAccessTokenCookie(accessToken);
    setRefreshTokenCookie(refreshToken);

    const publicUser: PublicUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role as "USER" | "ADMIN",
      createdAt: user.createdAt,
    };

    return NextResponse.json<ApiResponse<PublicUser>>(
      { success: true, message: "Login exitoso", data: publicUser },
      { status: 200 }
    );
  } catch (error) {
    console.error("[LOGIN]", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
