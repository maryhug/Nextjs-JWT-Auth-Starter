// ============================================================
// src/lib/jwt.ts
// ============================================================
// Helpers tipados para generar y verificar JWTs.
//
// Estrategia de dos tokens:
// ┌─────────────────┬──────────────┬────────────────────────┐
// │ Token           │ Vida         │ Propósito              │
// ├─────────────────┼──────────────┼────────────────────────┤
// │ Access Token    │ 15 minutos   │ Autenticar requests    │
// │ Refresh Token   │ 7 días       │ Renovar access token   │
// └─────────────────┴──────────────┴────────────────────────┘
//
// El refresh token se guarda en DB → logout real (revocación).
// El access token NO se guarda en DB → se valida por firma.
// ============================================================

import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import type { JwtPayload } from "@/types";

const getEnvOrThrow = (name: "JWT_ACCESS_SECRET" | "JWT_REFRESH_SECRET"): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} no esta configurado`);
  }
  return value;
};

const ACCESS_SECRET: Secret = getEnvOrThrow("JWT_ACCESS_SECRET");
const REFRESH_SECRET: Secret = getEnvOrThrow("JWT_REFRESH_SECRET");

const ACCESS_EXPIRES_IN =
  (process.env.JWT_ACCESS_EXPIRY ?? "15m") as SignOptions["expiresIn"];
const REFRESH_EXPIRES_IN =
  (process.env.JWT_REFRESH_EXPIRY ?? "7d") as SignOptions["expiresIn"];

// ─── ACCESS TOKEN ────────────────────────────────────────────
export const generateAccessToken = (payload: Omit<JwtPayload, "iat" | "exp">): string => {
  return jwt.sign(payload, ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRES_IN,
  });
};

export const verifyAccessToken = (token: string): JwtPayload => {
  // Lanza JsonWebTokenError o TokenExpiredError si es inválido
  return jwt.verify(token, ACCESS_SECRET) as JwtPayload;
};

// ─── REFRESH TOKEN ───────────────────────────────────────────
export const generateRefreshToken = (payload: Omit<JwtPayload, "iat" | "exp">): string => {
  return jwt.sign(payload, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES_IN,
  });
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, REFRESH_SECRET) as JwtPayload;
};
