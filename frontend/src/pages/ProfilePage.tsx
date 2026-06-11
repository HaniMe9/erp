import { useAuth } from "../auth/useAuth";

export function ProfilePage() {
  const { user, loading, logout } = useAuth();

  return (
    <div style={{ padding: 16, textAlign: "left" }}>
      <h1 style={{ marginTop: 0 }}>Profile</h1>
      {loading ? (
        <p>Loading...</p>
      ) : user ? (
        <>
          <p>
            <b>{user.fullName}</b>
          </p>
          <p>Email: {user.email}</p>
          <p>Company ID: {user.companyId}</p>
          <p>Roles: {user.roles.join(", ")}</p>
          <button type="button" onClick={logout}>
            Logout
          </button>
        </>
      ) : (
        <p>Not signed in.</p>
      )}
    </div>
  );
}

