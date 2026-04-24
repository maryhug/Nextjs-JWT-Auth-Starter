// ============================================================
// src/app/admin/page.tsx
// ============================================================
// Solo accesible para usuarios con role === "ADMIN".
// El middleware redirige a /dashboard si el rol no es ADMIN.
// ============================================================

import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LogoutButton from "@/components/LogoutButton";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") redirect("/dashboard");

  // Cargar todos los usuarios (solo para admins)
  const users = await prisma.user.findMany({
    select: { id: true, email: true, username: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  const tokenCount = await prisma.refreshToken.count();

  return (
    <main style={{ minHeight: "100vh", padding: "2rem", maxWidth: "1000px", margin: "0 auto" }}>
      {/* Header */}
      <header style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: "3rem", paddingBottom: "1.5rem",
        borderBottom: "1px solid var(--border)",
      }}>
        <div>
          <h1 style={{ fontSize: "1.5rem" }}>⚙ Panel de <span style={{ color: "var(--warning)" }}>Admin</span></h1>
          <p style={{ color: "var(--text3)", fontSize: "0.8rem", fontFamily: "var(--font-mono)", marginTop: "2px" }}>
            Solo visible para administradores
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <Link href="/dashboard" className="btn btn-ghost" style={{ fontSize: "0.85rem", padding: "0.5rem 1rem" }}>
            ← Dashboard
          </Link>
          <LogoutButton />
        </div>
      </header>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "1rem", marginBottom: "2.5rem" }}>
        {[
          { label: "Total usuarios", value: users.length, icon: "👥" },
          { label: "Admins", value: users.filter(u => u.role === "ADMIN").length, icon: "🛡️" },
          { label: "Sesiones activas", value: tokenCount, icon: "🔑" },
        ].map(stat => (
          <div key={stat.label} className="card" style={{ textAlign: "center" }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{stat.icon}</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--accent2)", fontFamily: "var(--font-mono)" }}>
              {stat.value}
            </div>
            <div style={{ color: "var(--text2)", fontSize: "0.85rem", marginTop: "4px" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Tabla de usuarios */}
      <h2 style={{ fontSize: "1rem", color: "var(--text2)", marginBottom: "1rem", fontWeight: 600 }}>
        TODOS LOS USUARIOS
      </h2>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              {["ID", "Username", "Email", "Rol", "Registrado"].map(h => (
                <th key={h} style={{
                  padding: "0.875rem 1.25rem", textAlign: "left",
                  fontSize: "0.75rem", color: "var(--text3)",
                  fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.05em",
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.id} style={{
                borderBottom: i < users.length - 1 ? "1px solid var(--border)" : "none",
                transition: "background 0.15s",
              }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--bg3)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              >
                <td style={{ padding: "0.875rem 1.25rem", fontFamily: "var(--font-mono)", fontSize: "0.85rem", color: "var(--text3)" }}>
                  #{u.id}
                </td>
                <td style={{ padding: "0.875rem 1.25rem", fontWeight: 600 }}>{u.username}</td>
                <td style={{ padding: "0.875rem 1.25rem", fontFamily: "var(--font-mono)", fontSize: "0.85rem", color: "var(--text2)" }}>
                  {u.email}
                </td>
                <td style={{ padding: "0.875rem 1.25rem" }}>
                  <span className={`badge badge-${u.role.toLowerCase()}`}>{u.role}</span>
                </td>
                <td style={{ padding: "0.875rem 1.25rem", fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: "var(--text3)" }}>
                  {new Date(u.createdAt).toLocaleDateString("es-ES")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
