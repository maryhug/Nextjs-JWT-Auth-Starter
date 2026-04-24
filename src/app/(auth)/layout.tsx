// ============================================================
// src/app/(auth)/layout.tsx
// ============================================================
// Layout compartido para /login y /register.
// El paréntesis en (auth) es un "Route Group" de Next.js:
// agrupa rutas sin afectar la URL. /login y /register son
// accesibles directamente, no como /auth/login.
// ============================================================

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "1.5rem",
      background: "radial-gradient(ellipse at 30% 20%, rgba(59,130,246,0.08) 0%, transparent 60%), var(--bg)",
    }}>
      {children}
    </main>
  );
}
