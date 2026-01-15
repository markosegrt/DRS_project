import React, { useEffect, useMemo, useState } from "react";
import { http } from "../api/http";

const ROLES = ["IGRAC", "MODERATOR", "ADMIN"];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => a.id - b.id);
  }, [users]);

  async function load() {
    setErr("");
    setLoading(true);
    try {
      const res = await http.get("/admin/users");
      setUsers(res.data);
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function changeRole(id, role) {
    setErr("");
    try {
      await http.put(`/admin/users/${id}/role`, { role });
      await load();
    } catch (e) {
      setErr(e?.response?.data?.error || "Change role failed");
    }
  }

  async function deleteUser(id) {
    if (!confirm("Delete this user?")) return;
    setErr("");
    try {
      await http.delete(`/admin/users/${id}`);
      await load();
    } catch (e) {
      setErr(e?.response?.data?.error || "Delete failed");
    }
  }

  return (
    <div className="card">
      <div style={styles.header}>
        <h2 style={{ margin: 0 }}>Admin — Users</h2>
        <button className="btnGhost" onClick={load} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {err && <div className="errorBox">{err}</div>}

      {loading ? (
        <div style={{ padding: 12 }}>Loading...</div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Role</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {sortedUsers.map((u) => (
                <tr key={u.id}>
                  <td style={styles.td}>{u.id}</td>
                  <td style={styles.td}>{u.email}</td>
                  <td style={styles.td}>
                    <select
                      className="select"
                      value={u.role}
                      onChange={(e) => changeRole(u.id, e.target.value)}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={styles.td}>
                    {(u.first_name || "")} {(u.last_name || "")}
                  </td>
                  <td style={styles.td}>
                    <button style={styles.danger} onClick={() => deleteUser(u.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {sortedUsers.length === 0 && (
                <tr>
                  <td style={styles.td} colSpan={5}>
                    No users.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
  },
  table: { width: "100%", borderCollapse: "collapse", marginTop: 8 },
  th: {
    textAlign: "left",
    fontSize: 12,
    color: "#6b7280",
    padding: "10px 8px",
    borderBottom: "1px solid #e6e8ef",
  },
  td: {
    padding: "10px 8px",
    borderBottom: "1px solid #f1f3f8",
    verticalAlign: "middle",
  },
  danger: {
    padding: "10px 14px",
    borderRadius: 14,
    border: "1px solid #fecaca",
    background: "#fff1f2",
    color: "#9f1239",
    cursor: "pointer",
    fontWeight: 800,
  },
};
