// ============================================================
// src/app/api/auth/register/route.ts
// ============================================================
// Route Handler de Next.js App Router para registro de usuarios.
//
// En Next.js App Router, cada archivo route.ts exporta funciones
// nombradas por método HTTP: GET, POST, PUT, DELETE, etc.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { generateAccessToken, generateRefreshToken } from "@/lib/jwt";
import { setAccessTokenCookie, setRefreshTokenCookie } from "@/lib/cookies";
import { validateRegister } from "@/lib/validation";
import type { ApiResponse, PublicUser } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // ─── 1. Validar datos de entrada ─────────────────────────
    const { valid, errors } = validateRegister(body);
    if (!valid) {
      return NextResponse.json<ApiResponse>(
        { success: false, message: "Datos inválidos", errors },
        { status: 400 }
      );
    }

    const { email, username, password } = body;

    // ─── 2. Verificar que email/username no existan ──────────
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: email.toLowerCase() }, { username }] },
    });

    if (existing) {
      const field = existing.email === email.toLowerCase() ? "email" : "username";
      return NextResponse.json<ApiResponse>(
        { success: false, message: `El ${field} ya está registrado` },
        { status: 409 }
      );
    }

    // ─── 3. Hashear contraseña ───────────────────────────────
    const hashedPassword = await hashPassword(password);

    // ─── 4. Crear usuario ────────────────────────────────────
    const user = await prisma.user.create({
      data: { email: email.toLowerCase(), username, password: hashedPassword },
      select: { id: true, email: true, username: true, role: true, createdAt: true },
    });

    // ─── 5. Generar tokens ───────────────────────────────────
    const payload = { userId: user.id, email: user.email, role: user.role as "USER" | "ADMIN" };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // ─── 6. Guardar refresh token en DB ──────────────────────
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id, expiresAt },
    });

    // ─── 7. Setear cookies y responder ───────────────────────
    setAccessTokenCookie(accessToken);
    setRefreshTokenCookie(refreshToken);

    return NextResponse.json<ApiResponse<PublicUser>>(
      { success: true, message: "Usuario registrado exitosamente", data: user as PublicUser },
      { status: 201 }
    );
  } catch (error) {
    console.error("[REGISTER]", error);
    return NextResponse.json<ApiResponse>(
      { success: false, message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
