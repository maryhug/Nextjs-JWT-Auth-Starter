// ============================================================
// src/lib/validation.ts
// ============================================================
// Funciones de validación puras (sin dependencias externas).
// Retornan un objeto { valid, errors } para uso en Route Handlers.
//
// ¿Por qué validar en el servidor?
// Nunca confíes solo en validaciones del frontend.
// Un atacante puede hacer requests directas con curl/Postman.
// ============================================================

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

// ─── VALIDAR REGISTRO ────────────────────────────────────────
export const validateRegister = (data: {
  email?: unknown;
  username?: unknown;
  password?: unknown;
  confirmPassword?: unknown;
}): ValidationResult => {
  const errors: ValidationError[] = [];

  // Email
  if (!data.email || typeof data.email !== "string" || !data.email.trim()) {
    errors.push({ field: "email", message: "El email es requerido" });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push({ field: "email", message: "El email no es válido" });
  } else if (data.email.length > 255) {
    errors.push({ field: "email", message: "El email es demasiado largo" });
  }

  // Username
  if (!data.username || typeof data.username !== "string" || !data.username.trim()) {
    errors.push({ field: "username", message: "El username es requerido" });
  } else if (data.username.length < 3 || data.username.length > 30) {
    errors.push({ field: "username", message: "El username debe tener entre 3 y 30 caracteres" });
  } else if (!/^[a-zA-Z0-9_-]+$/.test(data.username)) {
    errors.push({ field: "username", message: "El username solo puede tener letras, números, _ y -" });
  }

  // Password
  if (!data.password || typeof data.password !== "string") {
    errors.push({ field: "password", message: "La contraseña es requerida" });
  } else if (data.password.length < 8) {
    errors.push({ field: "password", message: "La contraseña debe tener al menos 8 caracteres" });
  } else if (data.password.length > 128) {
    errors.push({ field: "password", message: "La contraseña es demasiado larga" });
  } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(data.password)) {
    errors.push({ field: "password", message: "Debe tener al menos 1 mayúscula, 1 minúscula y 1 número" });
  }

  // Confirm password
  if (!data.confirmPassword) {
    errors.push({ field: "confirmPassword", message: "Confirma tu contraseña" });
  } else if (data.password !== data.confirmPassword) {
    errors.push({ field: "confirmPassword", message: "Las contraseñas no coinciden" });
  }

  return { valid: errors.length === 0, errors };
};

// ─── VALIDAR LOGIN ───────────────────────────────────────────
export const validateLogin = (data: {
  email?: unknown;
  password?: unknown;
}): ValidationResult => {
  const errors: ValidationError[] = [];

  if (!data.email || typeof data.email !== "string" || !data.email.trim()) {
    errors.push({ field: "email", message: "El email es requerido" });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push({ field: "email", message: "El email no es válido" });
  }

  if (!data.password || typeof data.password !== "string") {
    errors.push({ field: "password", message: "La contraseña es requerida" });
  } else if (data.password.length > 128) {
    errors.push({ field: "password", message: "Contraseña inválida" });
  }

  return { valid: errors.length === 0, errors };
};
