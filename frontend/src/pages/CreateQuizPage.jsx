import React, { useMemo, useState } from "react";
import { http } from "../api/http";

export default function CreateQuizPage() {
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(60);

  const [qText, setQText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [correct, setCorrect] = useState(1);
  const [points, setPoints] = useState(1);

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const canSubmit = useMemo(() => {
    const t = title.trim();
    const qt = qText.trim();
    const a = optA.trim();
    const b = optB.trim();
    const c = optC.trim();
    const d = Number(duration);
    const p = Number(points);
    return t && qt && a && b && c && Number.isInteger(d) && d > 0 && Number.isInteger(p) && p > 0;
  }, [title, qText, optA, optB, optC, duration, points]);

  const show = (type, text) => setNotice({ type, text });

  async function create() {
    setNotice({ type: "", text: "" });

    if (!canSubmit) {
      show("error", "Popuni sva polja. Duration i points moraju biti pozitivni brojevi.");
      return;
    }

    const payload = {
      title: title.trim(),
      duration: parseInt(duration, 10),
      questions: [
        {
          text: qText.trim(),
          options: [optA.trim(), optB.trim(), optC.trim()],
          points: parseInt(points, 10),
          correctIndexes: [parseInt(correct, 10)],
        },
      ],
    };

    try {
      setSaving(true);
      const res = await http.post("/quizzes", payload);
      const id = res.data?.id || res.data?._id || "";
      show("success", id ? `Kviz je poslat na odobravanje (ID: ${id}).` : "Kviz je poslat na odobravanje.");

      // reset form
      setTitle("");
      setDuration(60);
      setQText("");
      setOptA("");
      setOptB("");
      setOptC("");
      setCorrect(1);
      setPoints(1);
    } catch (e) {
      show("error", e?.response?.data?.error || "Neuspešno kreiranje kviza.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div className="card" style={{ width: "100%", maxWidth: 980 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
          <div>
            <h2 className="cardTitle" style={{ marginBottom: 6 }}>Create quiz</h2>
            <p className="cardSubtitle" style={{ margin: 0 }}>
              Moderator kreira kviz → Admin odobrava → Igrač igra.
            </p>
          </div>

          <div
            style={{
              padding: "10px 14px",
              borderRadius: 14,
              background: "rgba(255,255,255,0.65)",
              border: "1px solid rgba(0,0,0,0.06)",
              minWidth: 220,
              textAlign: "right",
            }}
          >
            <div style={{ fontSize: 12, opacity: 0.75 }}>Required fields</div>
            <div style={{ fontWeight: 700 }}>Title · Duration · Question</div>
          </div>
        </div>

        <div style={{ marginTop: 18, display: "grid", gap: 14 }}>
          {/* Top row */}
          <div className="row2">
            <div className="field">
              <label>Title</label>
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="npr. Opšte znanje"
              />
            </div>

            <div className="field">
              <label>Duration (seconds)</label>
              <input
                className="input"
                type="number"
                min="1"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="60"
              />
            </div>
          </div>

          {/* Question */}
          <div className="field">
            <label>Question</label>
            <input
              className="input"
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="npr. Koliko je 2 + 2?"
            />
          </div>

          {/* Options */}
          <div className="row2">
            <div className="field">
              <label>Option A</label>
              <input className="input" value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="npr. 3" />
            </div>

            <div className="field">
              <label>Option B</label>
              <input className="input" value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="npr. 4" />
            </div>
          </div>

          <div className="row2">
            <div className="field">
              <label>Option C</label>
              <input className="input" value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="npr. 5" />
            </div>

            <div className="field">
              <label>Correct answer</label>
              <select className="select" value={correct} onChange={(e) => setCorrect(e.target.value)}>
                <option value={0}>A</option>
                <option value={1}>B</option>
                <option value={2}>C</option>
              </select>
            </div>
          </div>

          {/* Points */}
          <div className="row2">
            <div className="field">
              <label>Points</label>
              <input
                className="input"
                type="number"
                min="1"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
              />
            </div>

            <div
              style={{
                borderRadius: 16,
                padding: 14,
                background: "rgba(255,255,255,0.55)",
                border: "1px solid rgba(0,0,0,0.06)",
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Preview</div>
              <div style={{ opacity: 0.85 }}>
                <div><b>{title || "Untitled quiz"}</b></div>
                <div style={{ fontSize: 13, marginTop: 6 }}>
                  ⏱ {duration || 0}s · ⭐ {points} pts · ✅ Correct: {["A", "B", "C"][Number(correct)]}
                </div>
              </div>
            </div>
          </div>

          <button className="btnPrimary" disabled={saving} onClick={create}>
            {saving ? "Creating..." : "Create & send for approval"}
          </button>

          {notice.text && (
            <div className={notice.type === "success" ? "successBox" : "errorBox"}>
              {notice.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
