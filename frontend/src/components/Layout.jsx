import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

function QuizLogo() {
  return (
    <div style={styles.logoWrap} title="Quiz">
      <svg width="46" height="46" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#6366f1" />
            <stop offset="1" stopColor="#22c55e" />
          </linearGradient>
        </defs>

        <circle cx="32" cy="32" r="28" fill="url(#g)" opacity="0.18" />
        <circle cx="26" cy="28" r="16" fill="url(#g)" opacity="0.30" />
        <circle cx="40" cy="36" r="16" fill="url(#g)" opacity="0.25" />

        <path
          d="M28 24c0-3 2.4-5 6-5 3.7 0 6 1.8 6 5 0 2.6-1.6 3.8-3.5 5.0-1.6 1-2.5 1.8-2.5 3.5v1.2h-4.4v-1.7c0-3.0 1.5-4.3 3.4-5.5 1.7-1.1 2.6-1.7 2.6-2.8 0-1.2-1.1-2-2.9-2-1.7 0-2.9 0.8-3 2.3H28z"
          fill="#111827"
          opacity="0.9"
        />
        <circle cx="32" cy="44.5" r="2.3" fill="#111827" opacity="0.9" />
      </svg>

      <div style={styles.logoTitle}>Quiz</div>
    </div>
  );
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const loc = useLocation();

  const isActive = (path) => loc.pathname === path;

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <QuizLogo />

        <nav style={styles.nav}>
          {user ? (
            <>
              <Link style={{ ...styles.link, ...(isActive("/me") ? styles.active : {}) }} to="/me">
                My profile
              </Link>

              {user.role === "ADMIN" && (
                <Link
                  style={{ ...styles.link, ...(isActive("/admin/users") ? styles.active : {}) }}
                  to="/admin/users"
                >
                  Admin Users
                </Link>
              )}

              <button style={styles.logoutBtn} onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link style={{ ...styles.link, ...(isActive("/login") ? styles.active : {}) }} to="/login">
                Login
              </Link>
              <Link
                style={{ ...styles.link, ...(isActive("/register") ? styles.active : {}) }}
                to="/register"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </header>

      <main style={styles.main}>
        <div style={styles.container}>{children}</div>
      </main>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f6f7fb" },

  header: {
    height: 76,
    background: "white",
    borderBottom: "1px solid #e6e8ef",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 18px",
  },

  logoWrap: {
    display: "flex",
    gap: 12,
    alignItems: "center",
  },
  logoTitle: {
    fontWeight: 900,
    fontSize: 22,
    letterSpacing: 0.2,
    color: "#111827",
  },

  nav: { display: "flex", gap: 10, alignItems: "center" },

  link: {
    color: "#111827",
    padding: "10px 12px",
    borderRadius: 14,
    fontWeight: 600,
  },
  active: { background: "#eef2ff" },

  logoutBtn: {
    border: "1px solid #e6e8ef",
    background: "white",
    padding: "10px 14px",
    borderRadius: 14,
    cursor: "pointer",
    fontWeight: 700,
  },

  main: { padding: "30px 16px" },

  container: {
    width: "100%",
    maxWidth: 980,
    margin: "0 auto",
  },
};
