import React, { useEffect, useMemo, useState } from "react";
import { http } from "../api/http";
import { connectSocket } from "../realtime/socket";
import AdminQuizConfirmModal from "../components/AdminQuizConfirmModal";

export default function AdminPendingQuizzesPage() {
  const [items, setItems] = useState([]);
  const [reasonById, setReasonById] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState({ type: "", text: "" });

  // Stanje za modal
  const [previewQuiz, setPreviewQuiz] = useState(null);

  const show = (type, text) => setNotice({ type, text });

  const getId = (q) => q?.id || q?._id || q?.quiz_id;

  async function load() {
    setLoading(true);
    setNotice({ type: "", text: "" });
    try {
      const res = await http.get("/quizzes/pending");
      const data = res.data?.items ?? res.data ?? [];
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      show("error", e?.response?.data?.error || "Ne mogu da učitam pending kvizove.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const s = connectSocket();

    const onConnect = () => {
      load();
    };

    const onPending = (quiz) => {
      const qid = getId(quiz);
      if (!qid) return;

      setItems((prev) => {
        if (prev.some((x) => getId(x) === qid)) return prev;
        return [quiz, ...prev];
      });
    };

    const removeFromPending = (quiz) => {
      const qid = getId(quiz);
      if (!qid) return;
      setItems((prev) => prev.filter((x) => getId(x) !== qid));
    };

    s.on("connect", onConnect);
    s.on("quiz_pending", onPending);
    s.on("quiz_approved", removeFromPending);
    s.on("quiz_rejected", removeFromPending);

    return () => {
      s.off("connect", onConnect);
      s.off("quiz_pending", onPending);
      s.off("quiz_approved", removeFromPending);
      s.off("quiz_rejected", removeFromPending);
    };
  }, []);

  const total = useMemo(() => items.length, [items]);

  async function approve(id) {
    setBusyId(id);
    setNotice({ type: "", text: "" });
    try {
      await http.post(`/quizzes/${id}/approve`);
      show("success", "Kviz je odobren.");
      await load();
    } catch (e) {
      show("error", e?.response?.data?.error || "Approve nije uspeo.");
    } finally {
      setBusyId(null);
    }
  }

  async function reject(id) {
    const reason = (reasonById[id] || "").trim();
    if (!reason) {
      show("error", "Unesi razlog odbijanja.");
      return;
    }

    setBusyId(id);
    setNotice({ type: "", text: "" });
    try {
      await http.post(`/quizzes/${id}/reject`, { reason });
      show("success", "Kviz je odbijen.");
      await load();
    } catch (e) {
      show("error", e?.response?.data?.error || "Reject nije uspeo.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      {/* MODAL KOMPONENTA - Iskače preko celog ekrana */}
      <AdminQuizConfirmModal 
        quiz={previewQuiz} 
        onClose={() => setPreviewQuiz(null)} 
        onConfirm={() => {
          approve(getId(previewQuiz));
          setPreviewQuiz(null);
        }}
        loading={busyId === getId(previewQuiz)}
      />

      <div className="card" style={{ width: "100%", maxWidth: 980 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
          <div>
            <h2 className="cardTitle" style={{ marginBottom: 6 }}>Pending quizzes</h2>
            <p className="cardSubtitle" style={{ margin: 0 }}>
              Admin odobrava ili odbija kvizove koje je kreirao moderator.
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
            <div style={{ fontSize: 12, opacity: 0.75 }}>Pending</div>
            <div style={{ fontWeight: 800 }}>{total}</div>
          </div>
        </div>

        {notice.text && (
          <div style={{ marginTop: 14 }} className={notice.type === "success" ? "successBox" : "errorBox"}>
            {notice.text}
          </div>
        )}

        {loading ? (
          <div style={{ marginTop: 18, opacity: 0.85 }}>Učitavanje...</div>
        ) : items.length === 0 ? (
          <div style={{ marginTop: 18, opacity: 0.85 }}>Nema pending kvizova.</div>
        ) : (
          <div style={{ marginTop: 18, display: "grid", gap: 14 }}>
            {items.map((q, idx) => {
              const id = getId(q) || String(idx);
              const title = q.title || q.name || "Quiz";
              const questionsCount = (q.questions && Array.isArray(q.questions)) ? q.questions.length : null;
              const duration = q.duration ?? q.duration_seconds ?? null;

              return (
                <div
                  key={id}
                  style={{
                    padding: 14,
                    borderRadius: 18,
                    border: "1px solid rgba(0,0,0,0.08)",
                    background: "rgba(255,255,255,0.55)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "start" }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 16 }}>{title}</div>
                      <div style={{ fontSize: 13, opacity: 0.8, marginTop: 6 }}>
                        ID: <span style={{ fontFamily: "monospace" }}>{id}</span>
                        {duration !== null ? <> · ⏱ {duration}s</> : null}
                        {questionsCount !== null ? <> · ❓ {questionsCount} pitanja</> : null}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      {/* DODATO: Dugme za pregled usklađeno sa tvojim stilom */}
                      <button 
                        className="btnGhost" 
                        onClick={async () => {
                          setBusyId(id);
                          try {
                            const res = await http.get(`/quizzes/${id}`);
                            setPreviewQuiz(res.data);
                          } catch (e) {
                            show("error", "Ne mogu da učitam pitanja.");
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        style={{ fontSize: 12, padding: "6px 12px", height: "auto" }}
                        disabled={busyId === id}
                      >
                        {busyId === id ? "..." : "👁 Pregled"}
                      </button>

                      <div
                        style={{
                          padding: "6px 10px",
                          borderRadius: 999,
                          background: "rgba(124,58,237,0.12)",
                          border: "1px solid rgba(124,58,237,0.2)",
                          fontWeight: 700,
                          fontSize: 12,
                        }}
                      >
                        PENDING
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
                    <div className="row2">
                      <div className="field" style={{ margin: 0 }}>
                        <label>Razlog odbijanja (samo ako reject)</label>
                        <input
                          className="input"
                          value={reasonById[id] || ""}
                          onChange={(e) => setReasonById((p) => ({ ...p, [id]: e.target.value }))}
                          placeholder="npr. Nema dovoljno pitanja / loša formulacija..."
                        />
                      </div>

                      <div
                        style={{
                          display: "flex",
                          gap: 10,
                          alignItems: "end",
                          justifyContent: "flex-end",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          className="btnPrimary"
                          disabled={busyId === id}
                          onClick={() => approve(id)}
                          style={{ minWidth: 140 }}
                        >
                          {busyId === id ? "..." : "Approve"}
                        </button>

                        <button
                          disabled={busyId === id}
                          onClick={() => reject(id)}
                          style={{
                            minWidth: 140,
                            height: 44,
                            borderRadius: 14,
                            border: "1px solid rgba(220,38,38,0.35)",
                            background: "rgba(220,38,38,0.10)",
                            fontWeight: 800,
                            cursor: "pointer",
                          }}
                        >
                          {busyId === id ? "..." : "Reject"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}