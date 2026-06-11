import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

import { useAuth } from "../auth/useAuth";
import { modulesForRoles } from "../rbac/moduleAccess";

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const visibleMenu = modulesForRoles(user?.roles);

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <h2>ERP</h2>
        <nav className="app-nav">
          {visibleMenu.map((item) => (
            <Link
              key={item.key}
              to={item.href}
              className={location.pathname.startsWith(item.href) ? "active" : ""}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="app-main">
        <header className="app-topbar">
          <div>
            <p className="welcome">Welcome</p>
            <strong>{user?.fullName ?? "User"}</strong>
          </div>
          <button type="button" onClick={logout} className="logout-btn">
            Logout
          </button>
        </header>
        <section className="app-content">{children}</section>
        <footer className="app-footer">
          ©HaniTech & Consult: Hanna Meressa : +251 921 259 229
        </footer>
      </main>
    </div>
  );
}
