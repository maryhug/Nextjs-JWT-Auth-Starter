// ============================================================
// src/lib/cookies.ts
// ============================================================
import { cookies } from "next/headers";

const baseOptions = {
  httpOnly: true,
  secure: false, // false en desarrollo (HTTP), true en producción (HTTPS)
  sameSite: "lax" as const, // "lax" funciona mejor en desarrollo que "strict"
  path: "/",
};

export const setAccessTokenCookie = (token: string) => {
  cookies().set("accessToken", token, {
    ...baseOptions,
    maxAge: 15 * 60,
  });
};

export const setRefreshTokenCookie = (token: string) => {
  cookies().set("refreshToken", token, {
    ...baseOptions,
    maxAge: 7 * 24 * 60 * 60,
  });
};

export const clearAuthCookies = () => {
  cookies().set("accessToken", "", { ...baseOptions, maxAge: 0 });
  cookies().set("refreshToken", "", { ...baseOptions, maxAge: 0 });
};

export const getAccessToken = (): string | undefined => {
  return cookies().get("accessToken")?.value;
};

export const getRefreshToken = (): string | undefined => {
  return cookies().get("refreshToken")?.value;
};
