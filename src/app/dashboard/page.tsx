// ============================================================
// src/app/dashboard/page.tsx
// ============================================================
// Server Component — se renderiza en el servidor.
// El middleware ya validó que el usuario está autenticado.
// Aquí obtenemos datos frescos del usuario desde DB.
// ============================================================

import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
import ApiTester from "@/components/ApiTester";

export default async function DashboardPage() {
  // getCurrentUser() lee la cookie y busca en DB
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <main style={{ minHeight: "100vh", padding: "2rem", maxWidth: "900px", margin: "0 auto" }}>
      {/* Header */}
      <header style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: "3rem", paddingBottom: "1.5rem",
        borderBottom: "1px solid var(--border)",
      }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", color: "var(--text)" }}>
            🔐 Auth<span style={{ color: "var(--accent2)" }}>Project</span>
          </h1>
          <p style={{ color: "var(--text3)", fontSize: "0.8rem", fontFamily: "var(--font-mono)", marginTop: "2px" }}>
            Dashboard
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {user.role === "ADMIN" && (
            <Link href="/admin" className="btn btn-ghost" style={{ fontSize: "0.85rem", padding: "0.5rem 1rem" }}>
              ⚙ Admin
            </Link>
          )}
          <LogoutButton />
        </div>
      </header>

      {/* Perfil del usuario */}
      <section style={{ marginBottom: "2.5rem" }}>
        <h2 style={{ fontSize: "1rem", color: "var(--text2)", marginBottom: "1rem", fontWeight: 600 }}>
          TU PERFIL
        </h2>
        <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))", gap: "1.5rem" }}>
          {[
            { label: "ID", value: `#${user.id}` },
            { label: "Username", value: user.username },
            { label: "Email", value: user.email },
            { label: "Rol", value: (
              <span className={`badge badge-${user.role.toLowerCase()}`}>{user.role}</span>
            )},
            { label: "Miembro desde", value: new Date(user.createdAt).toLocaleDateString("es-ES", {
                day: "numeric", month: "long", year: "numeric",
              }),
            },
          ].map(({ label, value }) => (
            <div key={label}>
              <p style={{ fontSize: "0.75rem", color: "var(--text3)", fontFamily: "var(--font-mono)", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {label}
              </p>
              <p style={{ fontFamily: typeof value === "string" ? "var(--font-mono)" : "inherit", color: "var(--text)", fontSize: "0.9rem" }}>
                {value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Panel de pruebas de la API */}
      <section>
        <h2 style={{ fontSize: "1rem", color: "var(--text2)", marginBottom: "1rem", fontWeight: 600 }}>
          PANEL DE PRUEBAS DE LA API
        </h2>
        <ApiTester />
      </section>
    </main>
  );
}
