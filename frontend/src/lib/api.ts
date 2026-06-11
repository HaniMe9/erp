export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: { message: string; details?: unknown };
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";
const ACCESS_TOKEN_KEY = "erp_access_token";
const REFRESH_TOKEN_KEY = "erp_refresh_token";
const AUTH_LOGOUT_EVENT = "erp-auth-logout";

let refreshInFlight: Promise<string | null> | null = null;

const clearStoredTokens = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

const notifyLogout = () => {
  window.dispatchEvent(new CustomEvent(AUTH_LOGOUT_EVENT));
};

const refreshAccessToken = async (): Promise<string | null> => {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      const json = (await res.json().catch(() => null)) as ApiResponse<{
        accessToken: string;
        refreshToken: string;
      }> | null;

      if (!res.ok || !json?.data?.accessToken) {
        clearStoredTokens();
        notifyLogout();
        return null;
      }

      localStorage.setItem(ACCESS_TOKEN_KEY, json.data.accessToken);
      if (json.data.refreshToken) {
        localStorage.setItem(REFRESH_TOKEN_KEY, json.data.refreshToken);
      }
      return json.data.accessToken;
    } catch {
      clearStoredTokens();
      notifyLogout();
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
};

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string; retryOnAuthError?: boolean } = {},
): Promise<T> {
  const { token, retryOnAuthError = true, ...init } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  const json = (await res.json().catch(() => null)) as ApiResponse<T>;

  if (res.status === 401 && token && retryOnAuthError) {
    const newAccessToken = await refreshAccessToken();
    if (newAccessToken) {
      return apiFetch<T>(path, {
        ...options,
        token: newAccessToken,
        retryOnAuthError: false,
      });
    }
    clearStoredTokens();
    notifyLogout();
  }

  if (!res.ok) {
    throw new Error(json?.error?.message || `Request failed: ${res.status}`);
  }
  if (json?.success === false) {
    throw new Error(json.error?.message || "Request failed");
  }
  return json.data as T;
}

export { ACCESS_TOKEN_KEY, AUTH_LOGOUT_EVENT, REFRESH_TOKEN_KEY };

