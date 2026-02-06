import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { http } from "../api/http";
import { connectSocket, disconnectSocket } from "../realtime/socket";


const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);      // {id,email,role,...}
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("access_token");

  async function fetchMe() {
    try {
      const res = await http.get("/users/me");
      setUser(res.data);
    } catch {
      setUser(null);
    }
  }

  async function login(email, password) {
    const res = await http.post("/auth/login", { email, password });
    const accessToken = res.data.access_token;
    localStorage.setItem("access_token", accessToken);
    // odmah povuci profil
    await fetchMe();
    connectSocket();
  }

  async function register(payload) {
    await http.post("/auth/register", payload);
    // nakon registera ne logujemo automatski 
  }

  async function logout() {
    try {
      await http.post("/auth/logout");
    } finally {
      localStorage.removeItem("access_token");
      setUser(null);
    }
  }

  useEffect(() => {
    (async () => {
      if (token) {
        await fetchMe();
      }
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user) connectSocket();
    else disconnectSocket();
  }, [user]);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refreshMe: fetchMe }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
