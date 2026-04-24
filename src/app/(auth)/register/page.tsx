"use client";
// ============================================================
// src/app/(auth)/register/page.tsx
// ============================================================

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface FieldErrors {
  email?: string;
  username?: string;
  password?: string;
  confirmPassword?: string;
}

// ─── Indicador de fuerza de contraseña ──────────────────────
function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;

  const checks = [
    { label: "8+ caracteres", ok: password.length >= 8 },
    { label: "Mayúscula", ok: /[A-Z]/.test(password) },
    { label: "Minúscula", ok: /[a-z]/.test(password) },
    { label: "Número", ok: /\d/.test(password) },
  ];

  const score = checks.filter(c => c.ok).length;
  const colors = ["var(--error)", "var(--error)", "var(--warning)", "var(--warning)", "var(--success)"];

  return (
    <div style={{ marginTop: "0.5rem" }}>
      {/* Barra de fuerza */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "0.5rem" }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} style={{
            height: "3px", flex: 1, borderRadius: "2px",
            background: i < score ? colors[score] : "var(--border)",
            transition: "background 0.3s",
          }} />
        ))}
      </div>
      {/* Checks */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        {checks.map(c => (
          <span key={c.label} style={{
            fontSize: "0.72rem", fontFamily: "var(--font-mono)",
            color: c.ok ? "var(--success)" : "var(--text3)",
            display: "flex", alignItems: "center", gap: "3px",
          }}>
            {c.ok ? "✓" : "○"} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    email: "", username: "", password: "", confirmPassword: "",
  });
  const [loading, setLoading]         = useState(false);
  const [apiError, setApiError]       = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    // Limpiar error del campo cuando el usuario empieza a escribir
    if (fieldErrors[field]) setFieldErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError("");
    setFieldErrors({});
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!data.success) {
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

      router.push("/dashboard");
      router.refresh();
    } catch {
      setApiError("Error de conexión. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: "100%", maxWidth: "440px" }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: "56px", height: "56px", borderRadius: "14px",
          background: "rgba(59,130,246,0.15)", border: "1.5px solid rgba(59,130,246,0.3)",
          fontSize: "1.5rem", marginBottom: "1.25rem",
        }}>✨</div>
        <h1 style={{ fontSize: "1.75rem", color: "var(--text)" }}>Crear cuenta</h1>
        <p style={{ color: "var(--text2)", marginTop: "0.4rem", fontSize: "0.95rem" }}>
          Únete hoy mismo
        </p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {apiError && <div className="alert alert-error">{apiError}</div>}

          {/* Email */}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={form.email} onChange={set("email")}
              className={`input${fieldErrors.email ? " error-field" : ""}`}
              placeholder="usuario@ejemplo.com" autoComplete="email" disabled={loading} />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>

          {/* Username */}
          <div className="field">
            <label htmlFor="username">Username</label>
            <input id="username" type="text" value={form.username} onChange={set("username")}
              className={`input${fieldErrors.username ? " error-field" : ""}`}
              placeholder="mi_usuario" autoComplete="username" disabled={loading} />
            {fieldErrors.username && <span className="field-error">{fieldErrors.username}</span>}
          </div>

          {/* Password con strength indicator */}
          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <input id="password" type="password" value={form.password} onChange={set("password")}
              className={`input${fieldErrors.password ? " error-field" : ""}`}
              placeholder="••••••••" autoComplete="new-password" disabled={loading} />
            <PasswordStrength password={form.password} />
            {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
          </div>

          {/* Confirm password */}
          <div className="field">
            <label htmlFor="confirmPassword">Confirmar contraseña</label>
            <input id="confirmPassword" type="password" value={form.confirmPassword} onChange={set("confirmPassword")}
              className={`input${fieldErrors.confirmPassword ? " error-field" : ""}`}
              placeholder="••••••••" autoComplete="new-password" disabled={loading} />
            {fieldErrors.confirmPassword && <span className="field-error">{fieldErrors.confirmPassword}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-full"
            disabled={loading} style={{ marginTop: "0.5rem", height: "48px" }}>
            {loading ? <span className="spinner" /> : "Crear cuenta"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "1.5rem", color: "var(--text2)", fontSize: "0.9rem" }}>
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" style={{ color: "var(--accent2)", textDecoration: "none", fontWeight: 600 }}>
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
