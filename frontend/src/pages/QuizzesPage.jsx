import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { http } from "../api/http";
import { connectSocket } from "../realtime/socket";

export default function QuizzesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const { user } = useAuth();

  const canPlay = user?.role === "IGRAC";
  const canManage = user?.role === "ADMIN" || user?.role === "MODERATOR";

  const fetchQuizzes = async () => {
    try {
      setErr("");
      setLoading(true);
      const res = await http.get("/quizzes");
      const data = res.data?.items ?? res.data ?? [];
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e?.response?.data?.error || "Ne mogu da učitam kvizove.");
    } finally {
      setLoading(false);
    }
  };

  async function handleDelete(id) {
    if (!window.confirm("Obrisati kviz?")) return;

    try {
      setErr("");
      await http.delete(`/quizzes/${id}`);
      setRefreshKey((x) => x + 1);
    } catch (e) {
      setErr(e?.response?.data?.error || "Brisanje nije uspelo.");
    }
  }

  async function handleReport(id) {
    try {
      setErr("");
      await http.post(`/quizzes/${id}/report`);
      alert("PDF izvještaj je poslat na admin email.");
    } catch (e) {
      setErr(
        e?.response?.data?.error ||
        "Ne mogu kreirati/poslati PDF izvještaj."
      );
    }
  }

  useEffect(() => {
    fetchQuizzes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  useEffect(() => {
    const s = connectSocket();

    const getId = (q) => q?.id || q?._id || q?.quiz_id;

    const upsert = (quiz) => {
      const id = getId(quiz);
      if (!id) return;

      // Ako event nosi status, ubacujemo samo APPROVED u ovu listu
      const st = quiz?.status || quiz?.state;
      if (st && st !== "APPROVED") return;

      setItems((prev) => {
        const filtered = prev.filter((x) => getId(x) !== id);
        return [quiz, ...filtered];
      });
    };

    const remove = (quiz) => {
      const id = getId(quiz);
      if (!id) return;
      setItems((prev) => prev.filter((x) => getId(x) !== id));
    };

    //kad admin approve uradi
    s.on("quiz_approved", upsert);

    //ako se nešto odbije ili vrati na pending, ukloni iz approved liste (da ne ostane “staro”)
    s.on("quiz_rejected", remove);
    s.on("quiz_pending", remove);

    return () => {
      s.off("quiz_approved", upsert);
      s.off("quiz_rejected", remove);
      s.off("quiz_pending", remove);
    };
  }, []);

  useEffect(() => {
    const s = connectSocket();

    const onApproved = () => {
      setRefreshKey((x) => x + 1);
    };

    s.on("quiz_approved", onApproved);

    return () => {
      s.off("quiz_approved", onApproved);
    };
  }, []);


  const normalized = useMemo(() => {
    return items.map((q) => {
      const id = q.id || q._id;
      const title = q.title || q.name || "Kviz";
      const duration = q.duration ?? q.timeLimit ?? null;

      const questionsCount =
        (Array.isArray(q.questions) ? q.questions.length : null) ??
        q.questionsCount ??
        q.numQuestions ??
        null;

      const status = q.status || q.state || null;

      return { id, title, duration, questionsCount, status };
    });
  }, [items]);

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <div className="card" style={{ width: "100%", maxWidth: 980 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 14,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 className="cardTitle">Kvizovi</h2>
            <p className="cardSubtitle" style={{ marginBottom: 0 }}>
              {canPlay
                ? <>Dostupni kvizovi za igranje. Klikni <b>Otvori</b>.</>
                : <>Pregled kvizova (admin / moderator).</>}
            </p>
          </div>

          <button
            className="btnGhost"
            onClick={() => setRefreshKey((x) => x + 1)}
            disabled={loading}
          >
            {loading ? "Učitavam..." : "Refresh"}
          </button>
        </div>

        {err && <div className="errorBox">{err}</div>}

        {!loading && !err && (
          <div style={styles.grid}>
            {normalized.map((q) => (
              <div key={q.id} style={styles.quizCard}>
                <div style={styles.headerRow}>
                  <div>
                    <div style={styles.titleRow}>
                      <div style={styles.quizTitle}>{q.title}</div>
                      {q.status && (
                        <span style={styles.statusPill}>{q.status}</span>
                      )}
                    </div>

                    <div style={styles.metaRow}>
                      {q.questionsCount !== null && (
                        <span style={styles.pill}>
                          {q.questionsCount}{" "}
                          {q.questionsCount === 1 ? "pitanje" : "pitanja"}
                        </span>
                      )}

                      {q.duration !== null && (
                        <span style={styles.pill}>
                          Trajanje: {q.duration}s
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={styles.actions}>
                    {canPlay && (
                      <Link
                        to={`/quizzes/${q.id}`}
                        style={styles.openBtnPurple}
                      >
                        Otvori
                      </Link>
                    )}

                    <Link
                      to={`/quizzes/${q.id}/leaderboard`}
                      className="btnGhost"
                      style={{ textDecoration: "none" }}
                    >
                      Rang lista
                    </Link>

                    {user?.role === "ADMIN" && (
                      <button
                        className="btnGhost"
                        onClick={() => handleReport(q.id)}
                      >
                        PDF izvještaj
                      </button>
                    )}

                    {canManage && (
                      <>
                        <Link
                          to={`/moderator/quizzes/${q.id}/edit`}
                          className="btnGhost"
                          style={{ textDecoration: "none" }}
                        >
                          Edit
                        </Link>

                        <button
                          className="btnGhost"
                          onClick={() => handleDelete(q.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  grid: {
    marginTop: 18,
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: 16,
  },

  quizCard: {
    background: "rgba(255,255,255,0.9)",
    border: "1px solid #e6e8ef",
    borderRadius: 20,
    padding: 20,
    boxShadow: "0 16px 32px rgba(17,24,39,0.10)",
  },

  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 20,
    flexWrap: "wrap",
  },

  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },

  quizTitle: {
    fontSize: 20,
    fontWeight: 900,
    color: "#111827",
  },

  statusPill: {
    fontSize: 12,
    fontWeight: 900,
    padding: "6px 10px",
    borderRadius: 999,
    background: "#eef2ff",
    color: "#4f46e5",
  },

  metaRow: {
    marginTop: 10,
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },

  pill: {
    fontSize: 12,
    fontWeight: 800,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #e6e8ef",
    background: "rgba(255,255,255,0.75)",
    color: "#374151",
  },

  actions: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },

  openBtnPurple: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "12px 18px",
    borderRadius: 14,
    border: "none",
    background: "linear-gradient(135deg, #8b5cf6, #a78bfa)",
    color: "white",
    fontWeight: 900,
    textDecoration: "none",
    boxShadow: "0 10px 22px rgba(139,92,246,0.35)",
  },
};
