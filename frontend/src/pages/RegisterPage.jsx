import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "../validation/schemas";
import { useAuth } from "../auth/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const { register: doRegister } = useAuth();
  const nav = useNavigate();

  const [serverError, setServerError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { gender: "M" },
  });

  const fe = (name) => fieldErrors?.[name];

  const onSubmit = async (data) => {
    setServerError("");
    setFieldErrors({});
    try {
      await doRegister(data);
      nav("/login");
    } catch (e) {
      const resp = e?.response?.data;
      setServerError(resp?.error || "Register failed");
      setFieldErrors(resp?.fields || {});
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div className="card" style={{ width: "100%", maxWidth: 720 }}>
        <h2 className="cardTitle">Register</h2>
        <p className="cardSubtitle">Create a new account.</p>

        {serverError && <div className="errorBox">{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="formGrid">
          <div className="row2">
            <div className="field">
              <label>First name</label>
              <input className="input" {...register("first_name")} />
              <div style={{ color: "#b91c1c", fontSize: 13 }}>
                {errors.first_name?.message || fe("first_name")}
              </div>
            </div>

            <div className="field">
              <label>Last name</label>
              <input className="input" {...register("last_name")} />
              <div style={{ color: "#b91c1c", fontSize: 13 }}>
                {errors.last_name?.message || fe("last_name")}
              </div>
            </div>
          </div>

          <div className="row2">
            <div className="field">
              <label>Email</label>
              <input className="input" placeholder="you@example.com" {...register("email")} />
              <div style={{ color: "#b91c1c", fontSize: 13 }}>
                {errors.email?.message || fe("email")}
              </div>
            </div>

            <div className="field">
              <label>Password</label>
              <input className="input" type="password" placeholder="min 8 chars" {...register("password")} />
              <div style={{ color: "#b91c1c", fontSize: 13 }}>
                {errors.password?.message || fe("password")}
              </div>
            </div>
          </div>

          <div className="row2">
            <div className="field">
              <label>Birth date</label>
              <input className="input" type="date" {...register("birth_date")} />
              <div style={{ color: "#b91c1c", fontSize: 13 }}>
                {errors.birth_date?.message || fe("birth_date")}
              </div>
            </div>

            <div className="field">
              <label>Gender</label>
              <select className="select" {...register("gender")}>
                <option value="M">M</option>
                <option value="F">F</option>
              </select>
              <div style={{ color: "#b91c1c", fontSize: 13 }}>
                {errors.gender?.message || fe("gender")}
              </div>
            </div>
          </div>

          <div className="row2">
            <div className="field">
              <label>Country</label>
              <input className="input" {...register("country")} />
              <div style={{ color: "#b91c1c", fontSize: 13 }}>
                {errors.country?.message || fe("country")}
              </div>
            </div>

            <div className="field">
              <label>Street</label>
              <input className="input" {...register("street")} />
              <div style={{ color: "#b91c1c", fontSize: 13 }}>
                {errors.street?.message || fe("street")}
              </div>
            </div>
          </div>

          <div className="field">
            <label>Street number</label>
            <input className="input" {...register("street_number")} />
            <div style={{ color: "#b91c1c", fontSize: 13 }}>
              {errors.street_number?.message || fe("street_number")}
            </div>
          </div>

          <button className="btnPrimary" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create account"}
          </button>
        </form>

        <div className="hint">
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#4f46e5", fontWeight: 600 }}>
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
