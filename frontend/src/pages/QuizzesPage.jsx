import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { http } from "../api/http";

export default function QuizzesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        const res = await http.get("/quizzes");
        // backend može vratiti {items:[...]} ili direktno [...]
        const data = res.data?.items ?? res.data ?? [];
        setItems(Array.isArray(data) ? data : []);
      } catch (e) {
        setErr(e?.response?.data?.error || "Ne mogu da učitam kvizove.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Kvizovi</h2>

      {loading && <div>Učitavanje...</div>}
      {err && <div style={{ color: "crimson" }}>{err}</div>}

      {!loading && !err && items.length === 0 && (
        <div>Nema dostupnih kvizova.</div>
      )}

      <ul style={{ lineHeight: "1.9" }}>
        {items.map((q) => (
          <li key={q.id || q._id}>
            <b>{q.title || q.name || "Kviz"}</b>{" "}
            <Link to={`/quizzes/${q.id || q._id}`}>Otvori</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
