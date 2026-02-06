import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { http } from "../api/http";

export default function QuizzesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const { user } = useAuth();
  const canManage = user?.role === "ADMIN" || user?.role === "MODERATOR";

  const fetchQuizzes = async () => {
    try {
      setErr("");
      setLoading(true);
      const res = await http.get("/quizzes");
      // backend može vratiti {items:[...]} ili direktno [...]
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

  useEffect(() => {
    fetchQuizzes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const normalized = useMemo(() => {
    return items.map((q) => {
      const id = q.id || q._id;
      const title = q.title || q.name || "Kviz";
      const duration = q.duration ?? q.timeLimit ?? null;

      // nekad backend pošalje questions (array), nekad questionsCount
      const questionsCount =
        (Array.isArray(q.questions) ? q.questions.length : null) ??
        q.questionsCount ??
        q.numQuestions ??
        null;

      const status = q.status || q.state || null;

      return { id, title, duration, questionsCount, status, raw: q };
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
              Dostupni kvizovi za igranje. Odaberi kviz i klikni <b>Otvori</b>.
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

        {loading && !err && (
          <div style={{ padding: "18px 2px", color: "#6b7280" }}>
            Učitavanje kvizova...
          </div>
        )}

        {!loading && !err && normalized.length === 0 && (
          <div style={{ padding: "18px 2px", color: "#6b7280" }}>
            Nema dostupnih kvizova.
          </div>
        )}

        {!loading && !err && normalized.length > 0 && (
          <div style={styles.grid}>
            {normalized.map((q) => (
              <div key={q.id} style={styles.quizCard}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={styles.quizTitle} title={q.title}>
                      {q.title}
                    </div>

                    <div style={styles.metaRow}>
                      {q.questionsCount !== null && (
                        <span style={styles.pill}>
                          {q.questionsCount}{" "}
                          {q.questionsCount === 1 ? "pitanje" : "pitanja"}
                        </span>
                      )}

                      {q.duration !== null && (
                        <span style={styles.pill}>Trajanje: {q.duration}s</span>
                      )}

                      {q.status && <span style={styles.pill}>{q.status}</span>}
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Link to={`/quizzes/${q.id}`} style={{ ...styles.openBtn }}>
                      Otvori
                    </Link>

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
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 14,
  },

  quizCard: {
    background: "rgba(255,255,255,0.85)",
    border: "1px solid #e6e8ef",
    borderRadius: 18,
    padding: 16,
    boxShadow: "0 12px 26px rgba(17,24,39,0.08)",
  },

  quizTitle: {
    fontSize: 18,
    fontWeight: 900,
    letterSpacing: -0.2,
    color: "#111827",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },

  metaRow: {
    marginTop: 10,
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },

  pill: {
    fontSize: 12,
    fontWeight: 700,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #e6e8ef",
    background: "rgba(255,255,255,0.75)",
    color: "#374151",
  },

  openBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid #e6e8ef",
    background: "#111827",
    color: "white",
    fontWeight: 800,
    textDecoration: "none",
    whiteSpace: "nowrap",
  },
};
