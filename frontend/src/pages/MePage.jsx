import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { http } from "../api/http";
import { Link } from "react-router-dom";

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
    avatar_url: "",
  });

  const [notice, setNotice] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);
  const [noticeTimer, setNoticeTimer] = useState(null);


  // kontrola prikaza slike (fallback ako url pukne)
  const [imgOk, setImgOk] = useState(true);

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
      avatar_url: user.avatar_url || "",
    });
    setImgOk(true);
  }, [user]);

  const showNotice = (type, text) => {
    setNotice({ type, text });

    if (noticeTimer) clearTimeout(noticeTimer);

    const t = setTimeout(() => {
      setNotice({ type: "", text: "" });
    }, 3000);

    setNoticeTimer(t);
  };


  const cleanUrl = useMemo(() => (form.avatar_url || "").trim(), [form.avatar_url]);

  const avatarSrc = useMemo(() => {
    if (!cleanUrl) return DEFAULT_AVATAR;
    if (!cleanUrl.startsWith("https://")) return DEFAULT_AVATAR;
    if (!imgOk) return DEFAULT_AVATAR;
    return cleanUrl;
  }, [cleanUrl, imgOk]);

  const onChange = (k) => (e) => {
    setNotice({ type: "", text: "" });
    const v = e.target.value;
    setForm((p) => ({ ...p, [k]: v }));

    if (k === "avatar_url") {
      setImgOk(true); // reset fallback kad korisnik promijeni link
    }
  };

  const onSave = async (e) => {
    e.preventDefault();
    setNotice({ type: "", text: "" });
    setSaving(true);

    try {
      await http.put("/users/me", {
        ...form,
        avatar_url: form.avatar_url,
      });

      await refreshMe();
      showNotice("success", "Saved.");
    } catch (e2) {
      showNotice("error", e2?.response?.data?.error || "Save failed.");
    } finally {
      setSaving(false);
    }
  };


  if (!user) return null;

  const canAvatar = user.role === "IGRAC" || user.role === "MODERATOR";


  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div className="card" style={{ width: "100%", maxWidth: 820 }}>
        <div className="profileHeader">
          <div>
            <h2 className="cardTitle" style={{ marginBottom: 6 }}>My profile</h2>
            <p className="cardSubtitle" style={{ marginBottom: 0 }}>
              Email: <b>{user.email}</b> · Role: <b>{user.role}</b>
            </p>
            <div style={{ marginTop: 10, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/quizzes">➡️ Quizzes</Link>

            {user.role === "ADMIN" && (
             <Link to="/admin/users">➡️ Admin: Users</Link>
             )}

               {user.role === "MODERATOR" && (
             <Link to="/moderator/quizzes/new">➡️ Create quiz</Link>
              )}

              {user.role === "ADMIN" && (
               <Link to="/admin/quizzes">➡️ Pending quizzes</Link>
               )}
          </div>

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

          {canAvatar && (
            <div className="field">
              <label>Profile image (https URL)</label>
              <input
                className="input"
                value={form.avatar_url}
                onChange={onChange("avatar_url")}
                placeholder="https://example.com/photo.jpg (or leave empty to remove)"
              />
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
