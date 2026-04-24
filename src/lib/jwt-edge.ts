import type { JwtPayload } from "@/types";

const getAccessSecret = (): Uint8Array => {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) {
    throw new Error("JWT_ACCESS_SECRET no esta configurado");
  }
  return new TextEncoder().encode(secret);
};

const base64UrlToBytes = (value: string): Uint8Array => {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
};

const parsePayload = (payloadPart: string): JwtPayload => {
  const payloadJson = new TextDecoder().decode(base64UrlToBytes(payloadPart));
  const payload = JSON.parse(payloadJson) as Partial<JwtPayload>;

  if (
    typeof payload.userId !== "number" ||
    typeof payload.email !== "string" ||
    (payload.role !== "USER" && payload.role !== "ADMIN")
  ) {
    throw new Error("Payload JWT invalido");
  }

  if (typeof payload.exp === "number" && Date.now() >= payload.exp * 1000) {
    throw new Error("Token expirado");
  }

  return payload as JwtPayload;
};

export const verifyAccessTokenEdge = async (token: string): Promise<JwtPayload> => {
  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new Error("JWT malformado");
  }

  const [headerPart, payloadPart, signaturePart] = parts;
  const data = new TextEncoder().encode(`${headerPart}.${payloadPart}`);
  const signature = base64UrlToBytes(signaturePart);

  const key = await crypto.subtle.importKey(
    "raw",
    getAccessSecret() as BufferSource,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  );

  const isValid = await crypto.subtle.verify(
    "HMAC",
    key,
    signature as BufferSource,
    data as BufferSource
  );
  if (!isValid) {
    throw new Error("Firma JWT invalida");
  }

  return parsePayload(payloadPart);
};

