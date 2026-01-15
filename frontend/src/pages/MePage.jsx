import React, { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { http } from "../api/http";

export default function MePage() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    birth_date: "",
    gender: "M",
    country: "",
    street: "",
    street_number: "",
  });

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      birth_date: user.birth_date || "",
      gender: user.gender || "M",
      country: user.country || "",
      street: user.street || "",
      street_number: user.street_number || "",
    });
  }, [user]);

  const onChange = (k) => (e) => {
    setMsg("");
    setErr("");
    setForm((p) => ({ ...p, [k]: e.target.value }));
  };

  const onSave = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    setSaving(true);

    try {
      await http.put("/users/me", form);
      setMsg("Saved.");
    } catch (e2) {
      setErr(e2?.response?.data?.error || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div className="card" style={{ width: "100%", maxWidth: 740 }}>
        <h2 className="cardTitle">My profile</h2>
        <p className="cardSubtitle">
          Email: <b>{user.email}</b> · Role: <b>{user.role}</b>
        </p>

        {err && <div className="errorBox">{err}</div>}
        {msg && (
          <div
            style={{
              background: "#dcfce7",
              border: "1px solid #86efac",
              color: "#166534",
              padding: 10,
              borderRadius: 14,
              marginBottom: 14,
            }}
          >
            {msg}
          </div>
        )}

        <form onSubmit={onSave} className="formGrid">
          <div className="row2">
            <div className="field">
              <label>First name</label>
              <input className="input" value={form.first_name} onChange={onChange("first_name")} />
            </div>

            <div className="field">
              <label>Last name</label>
              <input className="input" value={form.last_name} onChange={onChange("last_name")} />
            </div>
          </div>

          <div className="row2">
            <div className="field">
              <label>Birth date</label>
              <input className="input" type="date" value={form.birth_date} onChange={onChange("birth_date")} />
            </div>

            <div className="field">
              <label>Gender</label>
              <select className="select" value={form.gender} onChange={onChange("gender")}>
                <option value="M">M</option>
                <option value="F">F</option>
              </select>
            </div>
          </div>

          <div className="row2">
            <div className="field">
              <label>Country</label>
              <input className="input" value={form.country} onChange={onChange("country")} />
            </div>

            <div className="field">
              <label>Street</label>
              <input className="input" value={form.street} onChange={onChange("street")} />
            </div>
          </div>

          <div className="field">
            <label>Street number</label>
            <input className="input" value={form.street_number} onChange={onChange("street_number")} />
          </div>

          <button className="btnPrimary" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
