import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "../validation/schemas";
import { useAuth } from "../auth/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export default function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data) => {
    setServerError("");
    try {
      await login(data.email, data.password);
      nav("/me");
    } catch (e) {
      setServerError(e?.response?.data?.error || "Login failed");
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div className="card" style={{ width: "100%", maxWidth: 430 }}>
        <h2 className="cardTitle">Login</h2>
        <p className="cardSubtitle">Sign in to continue.</p>


        <form onSubmit={handleSubmit(onSubmit)} className="formGrid">
          <div className="field">
            <label>Email</label>
            <input className="input" placeholder="you@example.com" {...register("email")} />
            {errors.email && <div style={{ color: "#b91c1c", fontSize: 13 }}>{errors.email.message}</div>}
          </div>

          <div className="field">
            <label>Password</label>
            <input className="input" type="password" placeholder="••••••••" {...register("password")} />
            {errors.password && (
              <div style={{ color: "#b91c1c", fontSize: 13 }}>{errors.password.message}</div>
            )}
          </div>

          <button className="btnPrimary" disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : "Login"}
          </button>
          {serverError && <div className="errorBox">{serverError}</div>}

        </form>

        <div className="hint">
          No account? <Link to="/register" style={{ color: "#4f46e5", fontWeight: 600 }}>Register</Link>
        </div>
      </div>
    </div>
  );
}
