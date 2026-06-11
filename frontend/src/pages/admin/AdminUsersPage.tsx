import { useEffect, useMemo, useState, type FormEvent } from "react";

import type { RoleCode } from "../../auth/AuthContext";
import { useAuth } from "../../auth/useAuth";
import { apiFetch } from "../../lib/api";

type AdminUser = {
  id: number;
  companyId: number;
  email: string;
  fullName: string;
  status: string;
  roles: RoleCode[];
};

const allRoles: RoleCode[] = ["ADMIN", "FINANCE", "HR", "SALES", "INVENTORY", "EMPLOYEE"];

export function AdminUsersPage() {
  const { accessToken } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newUserRoles, setNewUserRoles] = useState<RoleCode[]>(["EMPLOYEE"]);

  const token = useMemo(() => accessToken ?? "", [accessToken]);

  const loadUsers = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<AdminUser[]>("/api/v1/auth/users", { method: "GET", token });
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const toggleRole = (role: RoleCode, current: RoleCode[], setFn: (roles: RoleCode[]) => void) => {
    const hasRole = current.includes(role);
    if (hasRole) {
      const next = current.filter((r) => r !== role);
      if (next.length === 0) return;
      setFn(next);
      return;
    }
    setFn([...current, role]);
  };

  const createUser = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await apiFetch<AdminUser>("/api/v1/auth/users", {
        method: "POST",
        token,
        body: JSON.stringify({ fullName, email, password, roleCodes: newUserRoles }),
      });
      setFullName("");
      setEmail("");
      setPassword("");
      setNewUserRoles(["EMPLOYEE"]);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user");
    }
  };

  const updateRoles = async (userId: number, roleCodes: RoleCode[]) => {
    if (!token) return;
    try {
      const updated = await apiFetch<AdminUser>(`/api/v1/auth/users/${userId}/roles`, {
        method: "PATCH",
        token,
        body: JSON.stringify({ roleCodes }),
      });
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update roles");
    }
  };

  return (
    <div>
      <h1 className="page-title">Admin Dashboard</h1>
      <p className="page-subtitle">Create users, assign access privileges, and manage role-based workspaces.</p>
      {error ? <p className="auth-error">{error}</p> : null}

      <div className="admin-grid">
        <section className="panel">
          <h2>Create User</h2>
          <form onSubmit={createUser} className="auth-form">
            <div className="auth-field">
              <label htmlFor="newUserFullName">Full name</label>
              <input
                id="newUserFullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="newUserEmail">Email</label>
              <input
                id="newUserEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="newUserPassword">Password</label>
              <input
                id="newUserPassword"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="roles-box">
              {allRoles.map((role) => (
                <label key={role}>
                  <input
                    type="checkbox"
                    checked={newUserRoles.includes(role)}
                    onChange={() => toggleRole(role, newUserRoles, setNewUserRoles)}
                  />
                  {role}
                </label>
              ))}
            </div>
            <button className="auth-button" type="submit">
              Create User
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Company Users</h2>
          {loading ? (
            <p>Loading users...</p>
          ) : (
            <div className="users-list">
              {users.map((user) => (
                <div key={user.id} className="user-card">
                  <div>
                    <strong>{user.fullName}</strong>
                    <p>{user.email}</p>
                  </div>
                  <div className="roles-box">
                    {allRoles.map((role) => (
                      <label key={`${user.id}-${role}`}>
                        <input
                          type="checkbox"
                          checked={user.roles.includes(role)}
                          onChange={() => {
                            const next = user.roles.includes(role)
                              ? user.roles.filter((r) => r !== role)
                              : [...user.roles, role];
                            if (!next.length) return;
                            updateRoles(user.id, next);
                          }}
                        />
                        {role}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
