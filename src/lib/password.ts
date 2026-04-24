// ============================================================
// src/lib/password.ts
// ============================================================
// Hasheo y verificación de contraseñas con bcrypt.
//
// ¿Cómo funciona bcrypt?
// 1. Genera un salt aleatorio (único por contraseña)
// 2. Aplica el algoritmo 2^saltRounds veces
// 3. El salt queda embebido en el hash resultante
//
// Resultado: "$2b$12$[salt22chars][hash31chars]"
// bcrypt.compare() extrae el salt del hash para re-calcular.
//
// Con saltRounds=12: ~300ms por hash → impracticable para brute-force
// ============================================================

import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export const hashPassword = async (plain: string): Promise<string> => {
  return bcrypt.hash(plain, SALT_ROUNDS);
};

export const comparePassword = async (plain: string, hashed: string): Promise<boolean> => {
  // Seguro contra timing attacks (tiempo constante)
  return bcrypt.compare(plain, hashed);
};
