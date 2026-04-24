import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Auth Project",
  description: "Sistema de autenticación con Next.js + JWT + Prisma",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
