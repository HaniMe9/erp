import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { ACCESS_TOKEN_KEY, apiFetch, AUTH_LOGOUT_EVENT, REFRESH_TOKEN_KEY } from "../lib/api";

export type RoleCode = "ADMIN" | "FINANCE" | "HR" | "SALES" | "INVENTORY" | "EMPLOYEE";

export type AuthUser = {
  id: number;
  companyId: number;
  email: string;
  fullName: string;
  roles: RoleCode[];
};

type AuthContextValue = {
  accessToken: string | null;
  user: AuthUser | null;
  loading: boolean;
  login: (input: { companyId: number; email: string; password: string }) => Promise<void>;
  register: (input: { companyName: string; fullName: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(() => localStorage.getItem(ACCESS_TOKEN_KEY));
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshMe = async (token: string) => {
    const me = await apiFetch<AuthUser>("/api/v1/auth/me", { method: "GET", token });
    setUser(me);
  };

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        if (accessToken) {
          await refreshMe(accessToken);
        } else {
          setUser(null);
        }
      } catch {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        if (mounted) {
          setAccessToken(null);
          setUser(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    run();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onLogout = () => {
      setAccessToken(null);
      setUser(null);
    };
    window.addEventListener(AUTH_LOGOUT_EVENT, onLogout as EventListener);
    return () => {
      window.removeEventListener(AUTH_LOGOUT_EVENT, onLogout as EventListener);
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      accessToken,
      user,
      loading,
      login: async ({ companyId, email, password }) => {
        const result = await apiFetch<{ user: AuthUser; tokens: { accessToken: string; refreshToken: string } }>(
          "/api/v1/auth/login",
          { method: "POST", body: JSON.stringify({ companyId, email, password }) },
        );
        localStorage.setItem(ACCESS_TOKEN_KEY, result.tokens.accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, result.tokens.refreshToken);
        setAccessToken(result.tokens.accessToken);
        setUser(result.user);
      },
      register: async ({ companyName, fullName, email, password }) => {
        const result = await apiFetch<{ user: AuthUser; tokens: { accessToken: string; refreshToken: string } }>(
          "/api/v1/auth/register",
          { method: "POST", body: JSON.stringify({ companyName, fullName, email, password }) },
        );
        localStorage.setItem(ACCESS_TOKEN_KEY, result.tokens.accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, result.tokens.refreshToken);
        setAccessToken(result.tokens.accessToken);
        setUser(result.user);
      },
      logout: () => {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        setAccessToken(null);
        setUser(null);
      },
    }),
    [accessToken, user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

