import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { http } from "../api/http";
import LoadBoard from "../components/LoadBoard";

function fmt(sec) {
  const s = Math.max(0, Number(sec || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export default function QuizPlayPage() {
  const { id } = useParams();
  const nav = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);

  // { [questionIndex]: optionIndex }
  const [answers, setAnswers] = useState({});

  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [attemptId, setAttemptId] = useState(null);

  const [remaining, setRemaining] = useState(null);
  const [locked, setLocked] = useState(false);

  const [processing, setProcessing] = useState(false);

  const timerRef = useRef(null);
  const pollRef = useRef(null);

  const [notice, setNotice] = useState({ type: "", text: "" });
  const show = (type, text) => setNotice({ type, text });

  const duration = useMemo(() => {
    if (!quiz) return 0;
    return Number(quiz.duration ?? quiz.duration_seconds ?? 60);
  }, [quiz]);

  const canStart = useMemo(() => !started && !locked, [started, locked]);
  const canSubmit = useMemo(() => started && !locked && !!attemptId && questions.length > 0, [
    started,
    locked,
    attemptId,
    questions.length,
  ]);

  async function loadQuiz() {
    setLoading(true);
    setNotice({ type: "", text: "" });
    try {
      const res = await http.get(`/quizzes/${id}`);
      setQuiz(res.data);
      setQuestions(Array.isArray(res.data?.questions) ? res.data.questions : []);
    } catch (e) {
      show("error", e?.response?.data?.error || "Ne mogu da učitam kviz.");
    } finally {
      setLoading(false);
    }
  }

  function stopTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  useEffect(() => {
    loadQuiz();
    return () => {
      stopTimer();
      if (pollRef.current) clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function startQuiz() {
    try {
      setNotice({ type: "", text: "" });

      const res = await http.post(`/quizzes/${id}/start`);
      const aId = res.data?.attemptId || res.data?.attempt_id || res.data?.id;

      if (!aId) {
        show("error", "Start nije vratio attemptId.");
        return;
      }

      setAttemptId(aId);
      setStarted(true);
      setLocked(false);
      setProcessing(false);
      setAnswers({});
      show("success", "Kviz je pokrenut.");

      setRemaining(duration);

      stopTimer();
      timerRef.current = setInterval(() => {
        setRemaining((prev) => {
          if (prev === null) return prev;
          if (prev <= 1) {
            stopTimer();
            submitQuiz(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (e) {
      show("error", e?.response?.data?.error || "Start nije uspeo.");
    }
  }

  function choose(qIdx, optIdx) {
    setAnswers((p) => ({ ...p, [qIdx]: optIdx }));
  }

  async function submitQuiz(auto = false) {
    try {
      setNotice({ type: "", text: "" });

      if (!attemptId) {
        show("error", "AttemptId nedostaje. Pokreni kviz ponovo.");
        return;
      }

      // STOP TIMER on submit
      stopTimer();

      setLocked(true);
      setProcessing(true);

      const payload = {
        attemptId,
        answers: questions.map((q, idx) => ({
          questionIndex: idx,
          chosen: answers[idx] !== undefined ? [Number(answers[idx])] : [],
        })),
      };

      await http.post(`/quizzes/${id}/submit`, payload);

      show(
        "success",
        auto ? "Vrijeme je isteklo. Odgovori su poslati na obradu..." : "Odgovori su poslati. Obrada u toku..."
      );

      startPollingForResult();
    } catch (e) {
      setLocked(false);
      setProcessing(false);
      show("error", e?.response?.data?.error || "Submit nije uspeo.");
    }
  }

  function startPollingForResult() {
    if (pollRef.current) clearInterval(pollRef.current);

    pollRef.current = setInterval(async () => {
      try {
        const res = await http.get(`/play/quizzes/${id}/leaderboard`);
        const items = res.data?.items ?? res.data ?? [];

        const mine = Array.isArray(items)
          ? items.find((x) => x.attemptId === attemptId || x.attempt_id === attemptId)
          : null;

        if (mine) {
          clearInterval(pollRef.current);
          pollRef.current = null;

          setProcessing(false);

          const pts = mine.points ?? mine.score ?? 0;
          show("success", `Obrada završena. Osvojili ste ${pts} bodova.`);
        }
      } catch {
        // ignore
      }
    }, 1500);
  }

  if (loading) return <div style={{ padding: 20 }}>Učitavanje...</div>;
  if (!quiz) return <div style={{ padding: 20 }}>Kviz nije pronađen.</div>;

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div className="card" style={{ width: "100%", maxWidth: 980 }}>
        {/* Header (lepši, bez “pre ovog prozora” osećaja) */}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
          <div>
            <h2 className="cardTitle" style={{ marginBottom: 6 }}>{quiz.title || "Quiz"}</h2>
            <p className="cardSubtitle" style={{ margin: 0 }}>
              {questions.length} pitanja · Trajanje {duration}s
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button
              onClick={() => nav(-1)}
              style={{
                height: 44,
                borderRadius: 14,
                border: "1px solid rgba(0,0,0,0.12)",
                background: "rgba(0,0,0,0.04)",
                fontWeight: 800,
                cursor: "pointer",
                padding: "0 14px",
              }}
            >
              ← Nazad
            </button>

            <div
              style={{
                padding: "10px 14px",
                borderRadius: 14,
                background: "rgba(255,255,255,0.65)",
                border: "1px solid rgba(0,0,0,0.06)",
                minWidth: 180,
                textAlign: "right",
              }}
            >
              <div style={{ fontSize: 12, opacity: 0.75 }}>{started ? "Preostalo" : "Trajanje"}</div>
              <div style={{ fontWeight: 900, fontSize: 18 }}>
                {started && remaining !== null ? fmt(remaining) : fmt(duration)}
              </div>
            </div>
          </div>
        </div>

        {notice.text && (
          <div style={{ marginTop: 14 }} className={notice.type === "success" ? "successBox" : "errorBox"}>
            {notice.text}
          </div>
        )}

        {/* Actions */}
        <div style={{ marginTop: 18, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button className="btnPrimary" disabled={!canStart} onClick={startQuiz}>
            Start
          </button>

          <button className="btnPrimary" disabled={!canSubmit} onClick={() => submitQuiz(false)}>
            Pošalji odgovore
          </button>

          <button
            disabled={!started || locked}
            onClick={() => {
              setAnswers({});
              show("success", "Odabiri su resetovani.");
            }}
            style={{
              height: 44,
              borderRadius: 14,
              border: "1px solid rgba(0,0,0,0.12)",
              background: "rgba(0,0,0,0.04)",
              fontWeight: 800,
              cursor: "pointer",
              padding: "0 14px",
            }}
          >
            Reset
          </button>

          {locked && (
            <button
              onClick={() => nav("/quizzes")}
              style={{
                height: 44,
                borderRadius: 14,
                border: "1px solid rgba(0,0,0,0.12)",
                background: "rgba(255,255,255,0.7)",
                fontWeight: 800,
                cursor: "pointer",
                padding: "0 14px",
              }}
            >
              ⟵ Lista kvizova
            </button>
          )}
        </div>

        {/* Loadboard */}
        {processing && <LoadBoard />}

        {/* Questions */}
        <div style={{ marginTop: 18, display: "grid", gap: 14 }}>
          {questions.map((q, qIdx) => (
            <div
              key={qIdx}
              style={{
                padding: 14,
                borderRadius: 18,
                border: "1px solid rgba(0,0,0,0.08)",
                background: "rgba(255,255,255,0.55)",
              }}
            >
              <div style={{ fontWeight: 900, marginBottom: 10 }}>
                {qIdx + 1}. {q.text}
              </div>

              <div style={{ display: "grid", gap: 8 }}>
                {(q.options || []).map((opt, oIdx) => {
                  const checked = answers[qIdx] === oIdx;
                  return (
                    <label
                      key={oIdx}
                      style={{
                        display: "flex",
                        gap: 10,
                        alignItems: "center",
                        padding: "10px 12px",
                        borderRadius: 14,
                        border: checked
                          ? "1px solid rgba(124,58,237,0.35)"
                          : "1px solid rgba(0,0,0,0.08)",
                        background: checked ? "rgba(124,58,237,0.10)" : "rgba(255,255,255,0.65)",
                        cursor: !started || locked ? "not-allowed" : "pointer",
                        opacity: !started || locked ? 0.75 : 1,
                      }}
                    >
                      <input
                        type="radio"
                        name={`q_${qIdx}`}
                        checked={checked}
                        onChange={() => choose(qIdx, oIdx)}
                        disabled={!started || locked}
                      />
                      <span style={{ fontWeight: 700 }}>{opt}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {started && locked && (
          <div style={{ marginTop: 18, opacity: 0.85 }}>
            Odgovori su poslati. Izmene nisu moguće. Sačekaj obradu.
          </div>
        )}
      </div>
    </div>
  );
}
