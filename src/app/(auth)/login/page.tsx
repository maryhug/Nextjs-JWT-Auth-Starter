"use client";
// ============================================================
// src/app/(auth)/login/page.tsx
// ============================================================
// "use client" porque usamos useState, eventos de formulario
// y fetch del cliente para llamar a la API.
//
// En Next.js App Router:
// - Server Components: sin "use client", se renderizan en servidor
// - Client Components: con "use client", tienen interactividad
// ============================================================

import { useState, FormEvent, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface FieldErrors {
  email?: string;
  password?: string;
}

export default function LoginPage() {
  const router = useRouter();

  // Estado del formulario
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");

  // Estado de UI
  const [loading, setLoading]         = useState(false);
  const [apiError, setApiError]       = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("reason") === "expired") {
      setApiError("Tu sesion expiro. Inicia sesion nuevamente.");
    }
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError("");
    setFieldErrors({});
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!data.success) {
        // Si hay errores de campo, los mostramos en cada input
        if (data.errors?.length) {
          const fe: FieldErrors = {};
          data.errors.forEach((err: { field: string; message: string }) => {
            fe[err.field as keyof FieldErrors] = err.message;
          });
          setFieldErrors(fe);
        } else {
          setApiError(data.message);
        }
        return;
      }

      // Login exitoso → redirigir al dashboard
      router.push("/dashboard");
      router.refresh(); // Refrescar el estado de los Server Components
    } catch {
      setApiError("Error de conexión. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: "100%", maxWidth: "420px" }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: "56px", height: "56px", borderRadius: "14px",
          background: "rgba(59,130,246,0.15)", border: "1.5px solid rgba(59,130,246,0.3)",
          fontSize: "1.5rem", marginBottom: "1.25rem",
        }}>🔐</div>
        <h1 style={{ fontSize: "1.75rem", color: "var(--text)" }}>Bienvenido</h1>
        <p style={{ color: "var(--text2)", marginTop: "0.4rem", fontSize: "0.95rem" }}>
          Inicia sesión en tu cuenta
        </p>
      </div>

      {/* Card del formulario */}
      <div className="card">
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

          {/* Error global de la API */}
          {apiError && <div className="alert alert-error">{apiError}</div>}

          {/* Email */}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className={`input${fieldErrors.email ? " error-field" : ""}`}
              placeholder="usuario@ejemplo.com"
              autoComplete="email"
              disabled={loading}
            />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>

          {/* Password */}
          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className={`input${fieldErrors.password ? " error-field" : ""}`}
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={loading}
            />
            {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
          </div>

          {/* Botón */}
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
            style={{ marginTop: "0.5rem", height: "48px" }}
          >
            {loading ? <span className="spinner" /> : "Iniciar sesión"}
          </button>
        </form>

        {/* Link a registro */}
        <p style={{ textAlign: "center", marginTop: "1.5rem", color: "var(--text2)", fontSize: "0.9rem" }}>
          ¿No tienes cuenta?{" "}
          <Link href="/register" style={{ color: "var(--accent2)", textDecoration: "none", fontWeight: 600 }}>
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  );
}
