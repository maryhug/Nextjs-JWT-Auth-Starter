"use client";
// ============================================================
// src/components/LogoutButton.tsx
// ============================================================
// Client Component para el botón de logout.
// Necesita "use client" porque usa eventos de click y useRouter.
// ============================================================

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      setLoading(false);
    }
  };

  return (
    <button onClick={handleLogout} disabled={loading} className="btn btn-danger"
      style={{ fontSize: "0.85rem", padding: "0.5rem 1rem" }}>
      {loading ? <span className="spinner" style={{ borderTopColor: "var(--error)" }} /> : "Salir"}
    </button>
  );
}
