// SOLO PARA DESARROLLO — borra este archivo en producción
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/jwt";

export async function GET() {
  const allCookies = cookies().getAll();
  const accessToken = cookies().get("accessToken")?.value;

  let decoded = null;
  let tokenError = null;

  if (accessToken) {
    try {
      decoded = verifyAccessToken(accessToken);
    } catch (e: unknown) {
      tokenError = (e as Error).message;
    }
  }

  return NextResponse.json({
    cookies: allCookies.map(c => ({ name: c.name, value: c.value.slice(0, 30) + "..." })),
    accessTokenFound: !!accessToken,
    decoded,
    tokenError,
  });
}
