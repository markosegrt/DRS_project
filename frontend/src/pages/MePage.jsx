import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { http } from "../api/http";

const DEFAULT_AVATAR = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e9d5ff"/>
      <stop offset="1" stop-color="#c7d2fe"/>
    </linearGradient>
  </defs>
  <rect width="256" height="256" rx="64" fill="url(#g)"/>
  <circle cx="128" cy="104" r="44" fill="rgba(17,24,39,0.16)"/>
  <path d="M48 220c16-44 52-68 80-68s64 24 80 68" fill="rgba(17,24,39,0.16)"/>
  <text x="128" y="120" text-anchor="middle" font-family="system-ui,Segoe UI,Arial" font-size="44" fill="rgba(17,24,39,0.35)">?</text>
</svg>
`)}`;

export default function MePage() {
  const { user, refreshMe } = useAuth();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    birth_date: "",
    gender: "M",
    country: "",
    street: "",
    street_number: "",
  });

  const [notice, setNotice] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);
  const [noticeTimer, setNoticeTimer] = useState(null);
  const [imgOk, setImgOk] = useState(true);

  // Upload UI state
  const fileRef = useRef(null);
  const [pickedName, setPickedName] = useState("");
  const [uploading, setUploading] = useState(false);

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

    setImgOk(true);
  }, [user]);

  const showNotice = (type, text) => {
    setNotice({ type, text });
    if (noticeTimer) clearTimeout(noticeTimer);
    const t = setTimeout(() => setNotice({ type: "", text: "" }), 3000);
    setNoticeTimer(t);
  };

  const onChange = (k) => (e) => {
    setNotice({ type: "", text: "" });
    setForm((p) => ({ ...p, [k]: e.target.value }));
  };

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice({ type: "", text: "" });

    try {
      await http.put("/users/me", form);
      await refreshMe();
      showNotice("success", "Saved.");
    } catch (e2) {
      showNotice("error", e2?.response?.data?.error || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const uploadAvatar = async (file) => {
    const fd = new FormData();
    fd.append("file", file);

    try {
      setUploading(true);
      await http.post("/users/me/avatar", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshMe();
      setImgOk(true);
      showNotice("success", "Profile image updated.");

      // reset input (da može ponovo isti fajl)
      setPickedName("");
      if (fileRef.current) fileRef.current.value = "";
    } catch (e) {
      showNotice("error", e?.response?.data?.error || "Avatar upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const deleteAvatar = async () => {
    try {
      setUploading(true);
      await http.delete("/users/me/avatar");
      await refreshMe();
      setImgOk(false);
      showNotice("success", "Profile image removed.");
    } catch (e) {
      showNotice("error", e?.response?.data?.error || "Avatar delete failed.");
    } finally {
      setUploading(false);
    }
  };

  if (!user) return null;

  const canAvatar = user.role === "IGRAC" || user.role === "MODERATOR" || user.role === "ADMIN";

  const avatarSrc = useMemo(() => {
    if (!user?.has_avatar) return DEFAULT_AVATAR;
    if (!imgOk) return DEFAULT_AVATAR;
    return `${import.meta.env.VITE_API_BASE_URL}/users/${user.id}/avatar`;
  }, [user, imgOk]);

  // Mini inline styles samo za ovaj upload deo (da ne diraš globalni CSS)
  const uploadCard = {
    padding: 14,
    borderRadius: 16,
    border: "1px solid rgba(0,0,0,0.08)",
    background: "rgba(255,255,255,0.55)",
    display: "grid",
    gap: 10,
  };

  const row = {
    display: "flex",
    gap: 10,
    alignItems: "center",
    flexWrap: "wrap",
  };

  const btn = {
    height: 42,
    padding: "0 14px",
    borderRadius: 14,
    border: "1px solid rgba(0,0,0,0.10)",
    background: "rgba(255,255,255,0.85)",
    fontWeight: 800,
    cursor: "pointer",
  };

  const btnPrimary = {
    ...btn,
    border: "1px solid rgba(124,58,237,0.35)",
    background: "rgba(124,58,237,0.10)",
  };

  const btnDanger = {
    ...btn,
    border: "1px solid rgba(220,38,38,0.35)",
    background: "rgba(220,38,38,0.10)",
  };

  const helper = { fontSize: 12, opacity: 0.75, lineHeight: 1.35 };

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div className="card" style={{ width: "100%", maxWidth: 820 }}>
        <div className="profileHeader">
          <div>
            <h2 className="cardTitle" style={{ marginBottom: 6 }}>My profile</h2>
            <p className="cardSubtitle" style={{ marginBottom: 0 }}>
              Email: <b>{user.email}</b> · Role: <b>{user.role}</b>
            </p>
          </div>

          {canAvatar && (
            <div className="avatarWrap" title="Profile image">
              <img
                src={avatarSrc}
                alt="profile"
                className="avatarImg"
                onError={() => setImgOk(false)}
              />
            </div>
          )}
        </div>

        <form onSubmit={onSave} className="formGrid" style={{ marginTop: 18 }}>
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
              <input
                className="input"
                type="date"
                value={form.birth_date}
                onChange={onChange("birth_date")}
              />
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

          {canAvatar && (
            <div className="field" style={{ marginTop: 6 }}>
              <label style={{ marginBottom: 8 }}>Profile image</label>

              <div style={uploadCard}>
                <div style={row}>
                  {/* Hidden input */}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setPickedName(f.name);

                      // optional: basic size limit (2MB)
                      const max = 2 * 1024 * 1024;
                      if (f.size > max) {
                        showNotice("error", "Image is too large. Max 2MB.");
                        // reset
                        if (fileRef.current) fileRef.current.value = "";
                        setPickedName("");
                        return;
                      }

                      uploadAvatar(f);
                    }}
                  />

                  <button
                    type="button"
                    style={btnPrimary}
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                  >
                    {uploading ? "Uploading..." : "Upload new"}
                  </button>

                  <div style={{ fontSize: 13, opacity: 0.85 }}>
                    {pickedName ? (
                      <>
                        Selected: <b>{pickedName}</b>
                      </>
                    ) : user.has_avatar ? (
                      <span>Current image is set.</span>
                    ) : (
                      <span>No image uploaded.</span>
                    )}
                  </div>

                  {user.has_avatar && (
                    <button
                      type="button"
                      style={btnDanger}
                      disabled={uploading}
                      onClick={deleteAvatar}
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div style={helper}>
                  Recommended: square image (e.g., 512×512). JPG/PNG. Max 2MB.
                </div>
              </div>
            </div>
          )}

          <button className="btnPrimary" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>

          {notice.text && (
            <div className={notice.type === "success" ? "successBox" : "errorBox"}>
              {notice.text}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
