// ============================================================
// src/types/index.ts
// ============================================================
// Tipos compartidos en toda la aplicación.
// Tener los tipos centralizados evita inconsistencias.
// ============================================================

// Roles permitidos — usamos un tipo union en lugar de enum
// porque SQLite no soporta enums en Prisma
export type Role = "USER" | "ADMIN";

// ─── Payload del JWT ────────────────────────────────────────
// Lo que guardamos DENTRO del token.
// Regla de oro: nunca incluir datos sensibles (contraseñas, etc.)
export interface JwtPayload {
  userId: number;
  email: string;
  role: Role;
  iat?: number; // issued at — lo agrega JWT automáticamente
  exp?: number; // expiration — lo agrega JWT automáticamente
}

// ─── Usuario público ────────────────────────────────────────
// Lo que devolvemos al cliente (sin contraseña)
export interface PublicUser {
  id: number;
  email: string;
  username: string;
  role: Role;
  createdAt: Date;
}

// ─── Respuesta genérica de la API ───────────────────────────
// Todas las respuestas siguen este formato para consistencia
export interface ApiResponse<T = null> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Array<{ field: string; message: string }>;
}

// ─── Body del registro ──────────────────────────────────────
export interface RegisterBody {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

// ─── Body del login ─────────────────────────────────────────
export interface LoginBody {
  email: string;
  password: string;
}
