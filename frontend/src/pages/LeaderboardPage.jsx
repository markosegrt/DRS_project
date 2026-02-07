import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { http } from "../api/http";

function fmtSeconds(sec) {
  const s = Number(sec);
  if (!Number.isFinite(s) || s < 0) return "-";
  const mm = Math.floor(s / 60);
  const ss = s % 60;

  // Ako ima minuta: mm:ss, ako nema: 12s
  return mm > 0 ? `${mm}:${String(ss).padStart(2, "0")}` : `${ss}s`;
}

export default function LeaderboardPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [quizTitle, setQuizTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  async function load() {
    try {
      setErr("");
      setLoading(true);

      // 1) leaderboard (glavno)
      const lbRes = await http.get(`/quizzes/${id}/leaderboard`);
      const data = lbRes.data || {};
      setItems(Array.isArray(data.items) ? data.items : []);

      // 2) naziv kviza: prvo iz leaderboard response-a, a ako nema - fallback /quizzes/:id
      const titleFromLb = data.quizTitle || "";
      if (titleFromLb) {
        setQuizTitle(titleFromLb);
      } else {
        try {
          const quizRes = await http.get(`/quizzes/${id}`);
          const q = quizRes.data || {};
          setQuizTitle(q.title || q.name || "Kviz");
        } catch {
          setQuizTitle("Kviz");
        }
      }
    } catch (e) {
      setErr(e?.response?.data?.error || "Ne mogu učitati rang listu.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const rows = useMemo(() => {
    return items.map((it, idx) => {
      const user = it.user || {};
      const displayName =
        user.displayName ||
        `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
        "-";

      const email = user.email || "-";
      const timeSpent = it.timeSpent ?? null;
      const points = it.points ?? 0;

      return {
        rank: it.rank ?? idx + 1,
        displayName,
        email,
        timeSpent,
        points,
      };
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
            <h2 className="cardTitle">Rang lista</h2>
            <p className="cardSubtitle" style={{ marginBottom: 0 }}>
              Kviz: <b>{quizTitle || "Kviz"}</b>
            </p>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btnGhost" onClick={load} disabled={loading}>
              {loading ? "Učitavam..." : "Refresh"}
            </button>
            <button className="btnGhost" onClick={() => navigate(-1)}>
              Nazad
            </button>
          </div>
        </div>

        {err && <div className="errorBox">{err}</div>}

        {loading && !err && (
          <div style={{ padding: "18px 2px", color: "#6b7280" }}>
            Učitavanje rang liste...
          </div>
        )}

        {!loading && !err && rows.length === 0 && (
          <div style={{ padding: "18px 2px", color: "#6b7280" }}>
            Nema završenih pokušaja za ovaj kviz.
          </div>
        )}

        {!loading && !err && rows.length > 0 && (
          <div style={{ marginTop: 18, overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>Korisnik</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Vrijeme</th>
                  <th style={styles.th}>Bodovi</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((r) => (
                  <tr key={`${r.rank}-${r.email}`}>
                    <td style={styles.td}>{r.rank}</td>
                    <td style={styles.td}>{r.displayName}</td>
                    <td style={styles.td}>{r.email}</td>

                    {/* ✅ vrijeme bez zagrade */}
                    <td style={styles.td}>{fmtSeconds(r.timeSpent)}</td>

                    <td style={styles.td}>
                      <span style={styles.pointsPill}>{r.points}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  table: {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: 0,
    border: "1px solid #e6e8ef",
    borderRadius: 14,
    overflow: "hidden",
    background: "rgba(255,255,255,0.85)",
    boxShadow: "0 12px 26px rgba(17,24,39,0.08)",
  },
  th: {
    textAlign: "left",
    padding: "12px 12px",
    fontSize: 12,
    fontWeight: 900,
    color: "#111827",
    borderBottom: "1px solid #e6e8ef",
    background: "rgba(255,255,255,0.75)",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "12px 12px",
    borderBottom: "1px solid #eef0f6",
    color: "#111827",
    fontWeight: 700,
    fontSize: 14,
    whiteSpace: "nowrap",
  },
  pointsPill: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #e6e8ef",
    background: "rgba(255,255,255,0.75)",
    color: "#111827",
    fontWeight: 900,
    minWidth: 44,
  },
};
