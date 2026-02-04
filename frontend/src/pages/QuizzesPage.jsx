import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { http } from "../api/http";

export default function QuizzesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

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

          <button className="btnGhost" onClick={() => setRefreshKey((x) => x + 1)} disabled={loading}>
            {loading ? "Učitavam..." : "Refresh"}
          </button>
        </div>

        {err && <div className="errorBox">{err}</div>}

        {loading && !err && (
          <div style={{ padding: "18px 2px", color: "#6b7280" }}>Učitavanje kvizova...</div>
        )}

        {!loading && !err && normalized.length === 0 && (
          <div style={{ padding: "18px 2px", color: "#6b7280" }}>Nema dostupnih kvizova.</div>
        )}

        {!loading && !err && normalized.length > 0 && (
          <div style={styles.grid}>
            {normalized.map((q) => (
              <div key={q.id} style={styles.quizCard}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={styles.quizTitle} title={q.title}>
                      {q.title}
                    </div>

                    <div style={styles.metaRow}>
                      {q.questionsCount !== null && (
                        <span style={styles.pill}>
                          {q.questionsCount} {q.questionsCount === 1 ? "pitanje" : "pitanja"}
                        </span>
                      )}

                      {q.duration !== null && (
                        <span style={styles.pill}>Trajanje: {q.duration}s</span>
                      )}
                    </div>
                  </div>

                  <Link
                    to={`/quizzes/${q.id}`}
                    style={{
                      ...styles.openBtn,
                    }}
                  >
                    Otvori
                  </Link>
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
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 800,
    border: "1px solid #e6e8ef",
    color: "#374151",
    background: "#ffffff",
  },

  pillOk: {
    background: "#dcfce7",
    borderColor: "#86efac",
    color: "#166534",
  },

  pillWarn: {
    background: "#fef9c3",
    borderColor: "#fde047",
    color: "#854d0e",
  },

  pillBad: {
    background: "#fee2e2",
    borderColor: "#fca5a5",
    color: "#991b1b",
  },

  openBtn: {
    flex: "0 0 auto",
    alignSelf: "flex-start",
    padding: "10px 14px",
    borderRadius: 14,
    fontWeight: 900,
    color: "white",
    textDecoration: "none",
    background: "linear-gradient(90deg, #7c3aed, #4f46e5)",
    boxShadow: "0 14px 26px rgba(124,58,237,0.22)",
  },

  divider: {
    marginTop: 14,
    marginBottom: 12,
    height: 1,
    background: "rgba(17,24,39,0.08)",
  },

  smallHint: {
    color: "#6b7280",
    fontSize: 13,
    lineHeight: 1.4,
  },
};

// responsive bez CSS fajla: 1 kolona na manjim ekranima
const mq = window.matchMedia?.("(max-width: 780px)");
if (mq?.matches) {
  styles.grid.gridTemplateColumns = "1fr";
}
