// Helper de fetch para cliente: si el access token expira (401),
// intenta renovar con /api/auth/refresh y reintenta una sola vez.

let refreshInFlight: Promise<boolean> | null = null;

const PUBLIC_AUTH_ENDPOINTS = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/refresh",
  "/api/auth/logout",
];

const getPath = (input: RequestInfo | URL): string => {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.pathname;
  return input.url;
};

const isRefreshEndpoint = (input: RequestInfo | URL): boolean => {
  return getPath(input).includes("/api/auth/refresh");
};

const shouldRedirectOnAuthFailure = (input: RequestInfo | URL): boolean => {
  const path = getPath(input);
  return path.startsWith("/api/auth") && !PUBLIC_AUTH_ENDPOINTS.some((ep) => path.includes(ep));
};

const safeLogout = async (): Promise<void> => {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    // noop
  }
};

const refreshAccessToken = async (): Promise<boolean> => {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const res = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
};

export const fetchWithAutoRefresh = async (
  input: RequestInfo | URL,
  init?: RequestInit & { redirectOnAuthFailure?: boolean }
): Promise<Response> => {
  const { redirectOnAuthFailure = true, ...restInit } = init ?? {};

  const requestInit: RequestInit = {
    credentials: "include",
    ...restInit,
  };

  const response = await fetch(input, requestInit);

  if (response.status !== 401 || isRefreshEndpoint(input)) {
    return response;
  }

  const refreshed = await refreshAccessToken();
  if (!refreshed) {
    if (redirectOnAuthFailure && shouldRedirectOnAuthFailure(input) && typeof window !== "undefined") {
      await safeLogout();
      window.location.assign("/login?reason=expired");
    }
    return response;
  }

  return fetch(input, requestInit);
};

