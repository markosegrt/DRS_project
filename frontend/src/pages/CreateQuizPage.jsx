import React, { useMemo, useState } from "react";
import { http } from "../api/http";

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

const emptyQuestion = () => ({
  id: uid(),
  text: "",
  points: 1,
  options: ["", ""],        // min 2 opcije
  correct: [false, false],  // može više tačnih
});

export default function CreateQuizPage() {
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(60);
  const [questions, setQuestions] = useState([emptyQuestion()]);

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const show = (type, text) => setNotice({ type, text });

  const addQuestion = () => {
    setQuestions((p) => [...p, emptyQuestion()]);
    setNotice({ type: "", text: "" });
  };

  const removeQuestion = (qid) => {
    setQuestions((p) => {
      const next = p.filter((q) => q.id !== qid);
      return next.length ? next : [emptyQuestion()];
    });
    setNotice({ type: "", text: "" });
  };

  const setQ = (qid, patch) => {
    setQuestions((p) => p.map((q) => (q.id === qid ? { ...q, ...patch } : q)));
    setNotice({ type: "", text: "" });
  };

  const setOption = (qid, idx, value) => {
    setQuestions((p) =>
      p.map((q) => {
        if (q.id !== qid) return q;
        const options = [...q.options];
        options[idx] = value;
        return { ...q, options };
      })
    );
    setNotice({ type: "", text: "" });
  };

  const toggleCorrect = (qid, idx) => {
    setQuestions((p) =>
      p.map((q) => {
        if (q.id !== qid) return q;
        const correct = [...q.correct];
        correct[idx] = !correct[idx];
        return { ...q, correct };
      })
    );
    setNotice({ type: "", text: "" });
  };

  const addOption = (qid) => {
    setQuestions((p) =>
      p.map((q) => {
        if (q.id !== qid) return q;
        return { ...q, options: [...q.options, ""], correct: [...q.correct, false] };
      })
    );
    setNotice({ type: "", text: "" });
  };

  const removeOption = (qid, idx) => {
    setQuestions((p) =>
      p.map((q) => {
        if (q.id !== qid) return q;

        // min 2 opcije
        if (q.options.length <= 2) return q;

        const options = q.options.filter((_, i) => i !== idx);
        const correct = q.correct.filter((_, i) => i !== idx);

        return { ...q, options, correct };
      })
    );
    setNotice({ type: "", text: "" });
  };

  // ---------- VALIDACIJA ----------
  const validation = useMemo(() => {
    const errors = [];

    if (!title.trim()) errors.push("Title is required.");
    const d = Number(duration);
    if (!Number.isFinite(d) || d <= 0) errors.push("Duration must be > 0.");

    if (!questions.length) errors.push("At least one question is required.");

    questions.forEach((q, qi) => {
      if (!q.text.trim()) errors.push(`Question #${qi + 1}: text is required.`);

      const pts = Number(q.points);
      if (!Number.isFinite(pts) || pts <= 0) errors.push(`Question #${qi + 1}: points must be > 0.`);

      if (!Array.isArray(q.options) || q.options.length < 2)
        errors.push(`Question #${qi + 1}: at least 2 options are required.`);

      q.options.forEach((opt, oi) => {
        if (!String(opt || "").trim()) errors.push(`Question #${qi + 1}: option #${oi + 1} is empty.`);
      });

      if (!q.correct.some(Boolean)) errors.push(`Question #${qi + 1}: select at least 1 correct answer.`);
    });

    return errors;
  }, [title, duration, questions]);

  // ---------- PAYLOAD ----------
  const payload = useMemo(() => {
    return {
      title: title.trim(),
      duration: Number(duration),
      questions: questions.map((q) => ({
        text: q.text.trim(),
        options: q.options.map((x) => String(x).trim()),
        points: Number(q.points),
        correctIndexes: q.correct
          .map((isTrue, idx) => (isTrue ? idx : null))
          .filter((x) => x !== null),
      })),
    };
  }, [title, duration, questions]);

  async function create() {
    setNotice({ type: "", text: "" });

    if (validation.length) {
      show("error", validation[0]);
      return;
    }

    try {
      setSaving(true);

      await http.post("/quizzes", payload);

      show("success", "Kviz je poslat na odobravanje.");

      // reset
      setTitle("");
      setDuration(60);
      setQuestions([emptyQuestion()]);
    } catch (e) {
      show("error", e?.response?.data?.error || "Neuspešno kreiranje kviza.");
    } finally {
      setSaving(false);
    }
  }

  const preview = useMemo(() => {
    const qCount = questions.length;
    const totalPts = questions.reduce((s, q) => s + (Number(q.points) || 0), 0);
    return { qCount, totalPts };
  }, [questions]);

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div className="card" style={{ width: "100%", maxWidth: 980 }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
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
              minWidth: 260,
              textAlign: "right",
            }}
          >
            <div style={{ fontSize: 12, opacity: 0.75 }}>Preview</div>
            <div style={{ fontWeight: 900 }}>{title || "Untitled quiz"}</div>
            <div style={{ fontSize: 13, marginTop: 6, opacity: 0.85 }}>
              ⏱ {Number(duration) || 0}s · ❓ {preview.qCount} · ⭐ {preview.totalPts} pts
            </div>
          </div>
        </div>

        {/* Top fields */}
        <div style={{ marginTop: 18, display: "grid", gap: 14 }}>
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
              />
            </div>
          </div>

          {/* Questions header */}
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ fontWeight: 900 }}>Questions</div>
            <button type="button" className="btnGhost" onClick={addQuestion}>+ Add question</button>
          </div>

          {/* Questions list */}
          <div style={{ display: "grid", gap: 12 }}>
            {questions.map((q, qi) => (
              <div
                key={q.id}
                style={{
                  background: "rgba(255,255,255,0.70)",
                  border: "1px solid rgba(0,0,0,0.08)",
                  borderRadius: 16,
                  padding: 14,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ fontWeight: 900 }}>Question #{qi + 1}</div>
                  <button type="button" className="btnGhost" onClick={() => removeQuestion(q.id)}>Remove</button>
                </div>

                <div className="field" style={{ marginTop: 10 }}>
                  <label>Question text</label>
                  <input
                    className="input"
                    value={q.text}
                    onChange={(e) => setQ(q.id, { text: e.target.value })}
                    placeholder="npr. Koliko je 2 + 2?"
                  />
                </div>

                <div className="row2" style={{ marginTop: 10 }}>
                  <div className="field">
                    <label>Points</label>
                    <input
                      className="input"
                      type="number"
                      min="1"
                      value={q.points}
                      onChange={(e) => setQ(q.id, { points: e.target.value })}
                    />
                  </div>

                  <div className="field" style={{ display: "flex", alignItems: "flex-end", justifyContent: "flex-end" }}>
                    <button type="button" className="btnGhost" onClick={() => addOption(q.id)}>+ Add option</button>
                  </div>
                </div>

                <div style={{ marginTop: 10, fontSize: 12, opacity: 0.75, fontWeight: 700 }}>
                  Options (select one or more correct answers)
                </div>

                <div style={{ marginTop: 8, display: "grid", gap: 8 }}>
                  {q.options.map((opt, oi) => (
                    <div
                      key={oi}
                      style={{ display: "grid", gridTemplateColumns: "26px 1fr auto", gap: 10, alignItems: "center" }}
                    >
                      <input
                        type="checkbox"
                        checked={!!q.correct[oi]}
                        onChange={() => toggleCorrect(q.id, oi)}
                        title="Correct answer"
                      />

                      <input
                        className="input"
                        value={opt}
                        onChange={(e) => setOption(q.id, oi, e.target.value)}
                        placeholder={`Option ${oi + 1}`}
                      />

                      <button
                        type="button"
                        className="btnGhost"
                        onClick={() => removeOption(q.id, oi)}
                        disabled={q.options.length <= 2}
                        title={q.options.length <= 2 ? "Min 2 options" : "Remove option"}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* ✅ Notice directly above submit button */}
          {notice.text && (
            <div
              className={notice.type === "success" ? "successBox" : "errorBox"}
              style={{ marginTop: 6, marginBottom: 12 }}
            >
              {notice.text}
            </div>
          )}

          <button className="btnPrimary" disabled={saving} onClick={create} style={{ width: "100%" }}>
            {saving ? "Creating..." : "Create & send for approval"}
          </button>
        </div>
      </div>
    </div>
  );
}
