"use client";
// ============================================================
// src/components/ApiTester.tsx
// ============================================================
// Panel interactivo para probar todos los endpoints de la API
// directamente desde el dashboard.
// ============================================================

import { useState } from "react";
import { fetchWithAutoRefresh } from "@/lib/client-fetch";

interface Endpoint {
  label: string;
  method: "GET" | "POST";
  path: string;
  body?: object;
  description: string;
}

const ENDPOINTS: Endpoint[] = [
  {
    label: "GET /api/auth/me",
    method: "GET",
    path: "/api/auth/me",
    description: "Obtener perfil del usuario autenticado (lee la cookie)",
  },
  {
    label: "POST /api/auth/refresh",
    method: "POST",
    path: "/api/auth/refresh",
    description: "Renovar el access token usando el refresh token",
  },
  {
    label: "POST /api/auth/logout",
    method: "POST",
    path: "/api/auth/logout",
    description: "Cerrar sesión (revoca refresh token en DB)",
  },
];

interface Result {
  status: number;
  data: unknown;
  time: number;
}

export default function ApiTester() {
  const [results, setResults] = useState<Record<string, Result>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const call = async (ep: Endpoint) => {
    setLoading(prev => ({ ...prev, [ep.path]: true }));
    const start = Date.now();

    try {
      const res = await fetchWithAutoRefresh(ep.path, {
        method: ep.method,
        headers: { "Content-Type": "application/json" },
        ...(ep.body ? { body: JSON.stringify(ep.body) } : {}),
      });
      const data = await res.json();
      setResults(prev => ({
        ...prev,
        [ep.path]: { status: res.status, data, time: Date.now() - start },
      }));
    } catch (e) {
      setResults(prev => ({
        ...prev,
        [ep.path]: { status: 0, data: { error: "Error de red" }, time: Date.now() - start },
      }));
    } finally {
      setLoading(prev => ({ ...prev, [ep.path]: false }));
    }
  };

  const statusColor = (s: number) => {
    if (s >= 200 && s < 300) return "var(--success)";
    if (s >= 400) return "var(--error)";
    return "var(--warning)";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {ENDPOINTS.map(ep => {
        const result = results[ep.path];
        const isLoading = loading[ep.path];

        return (
          <div key={ep.path} className="card" style={{ padding: "1.25rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", marginBottom: result ? "1rem" : 0 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                  {/* Badge del método */}
                  <span style={{
                    fontSize: "0.7rem", fontFamily: "var(--font-mono)", fontWeight: 700,
                    padding: "2px 7px", borderRadius: "5px",
                    background: ep.method === "GET" ? "rgba(59,130,246,0.15)" : "rgba(34,197,94,0.15)",
                    color: ep.method === "GET" ? "var(--accent2)" : "var(--success)",
                    border: `1px solid ${ep.method === "GET" ? "rgba(59,130,246,0.3)" : "rgba(34,197,94,0.3)"}`,
                  }}>
                    {ep.method}
                  </span>
                  <code style={{ fontSize: "0.85rem", color: "var(--text)", fontFamily: "var(--font-mono)" }}>
                    {ep.path}
                  </code>
                  {result && (
                    <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: statusColor(result.status) }}>
                      {result.status} · {result.time}ms
                    </span>
                  )}
                </div>
                <p style={{ fontSize: "0.8rem", color: "var(--text3)" }}>{ep.description}</p>
              </div>
              <button
                onClick={() => call(ep)}
                disabled={isLoading}
                className="btn btn-ghost"
                style={{ padding: "0.4rem 0.9rem", fontSize: "0.8rem", whiteSpace: "nowrap", flexShrink: 0 }}
              >
                {isLoading ? <span className="spinner" style={{ width: "14px", height: "14px" }} /> : "▶ Ejecutar"}
              </button>
            </div>

            {/* Resultado */}
            {result && (
              <pre className={`code-block ${result.status >= 200 && result.status < 300 ? "success" : "error-r"}`}>
                {JSON.stringify(result.data, null, 2)}
              </pre>
            )}
          </div>
        );
      })}
    </div>
  );
}
