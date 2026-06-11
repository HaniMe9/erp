import type { ReactElement } from "react";
import { Navigate } from "react-router-dom";

import { useAuth } from "../auth/useAuth";
import type { RoleCode } from "../auth/AuthContext";

export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: ReactElement;
  allowedRoles?: RoleCode[];
}) {
  const { accessToken, loading, user } = useAuth();

  if (loading) return <div className="loading-state">Loading...</div>;
  if (!accessToken) return <Navigate to="/login" replace />;
  if (allowedRoles?.length) {
    const roles = user?.roles ?? [];
    const canAccess = allowedRoles.some((role) => roles.includes(role));
    if (!canAccess) return <Navigate to="/dashboard" replace />;
  }

  // If token exists but user didn't load, still allow rendering the page.
  // The page can show auth-dependent data once user is available.
  return children;
}

