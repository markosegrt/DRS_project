import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http } from "../api/http";
import { connectSocket } from "../realtime/socket";

export default function ModeratorRejectedQuizzesPage() {
    const nav = useNavigate();
    const [items, setItems] = useState([]);
    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(true);

    const load = async () => {
        setErr("");
        setLoading(true);
        try {
            const res = await http.get("/quizzes/mine", {
                params: { status: "REJECTED" },
            });
            setItems(res.data?.items || []);
        } catch (e) {
            setErr(e?.response?.data?.message || "Failed to load rejected quizzes.");
        } finally {
            setLoading(false);
        }
    };

    const onDelete = async (id) => {
        if (!window.confirm("Delete this quiz?")) return;
        try {
            await http.delete(`/quizzes/${id}`);
            await load();
        } catch (e) {
            alert(e?.response?.data?.message || "Delete failed.");
        }
    };

    useEffect(() => {
        load();

        const s = connectSocket();
        // ✅ Kad dođe socket event, samo reload liste (REST vraća puni objekt)
        const onRejected = () => {
            load();
        };

        // ✅ Ako se vrati na PENDING (npr. moderator edituje), samo reload da nestane iz rejected
        const onPending = () => {
            load();
        };

        s.on("quiz_rejected", onRejected);
        s.on("quiz_pending", onPending);

        return () => {
            s.off("quiz_rejected", onRejected);
            s.off("quiz_pending", onPending);
        };

    }, []);


    if (loading) return <div style={{ padding: 16 }}>Loading...</div>;

    return (
        <div style={styles.wrap}>
            <div style={styles.wrapperCard}>
                <div style={styles.topRow}>
                    <h2 style={{ margin: 0 }}>Rejected quizzes</h2>
                    <button style={styles.refreshBtn} onClick={load}>
                        Refresh
                    </button>
                </div>

                {err && <div style={styles.err}>{err}</div>}

                {items.length === 0 ? (
                    <div style={styles.empty}>No rejected quizzes.</div>
                ) : (
                    <div style={styles.grid}>
                        {items.map((q) => (
                            <div key={q.id} style={styles.card}>
                                <div style={styles.titleRow}>
                                    <div style={styles.title}>{q.title}</div>
                                    <div style={styles.badge}>REJECTED</div>
                                </div>

                                <div style={styles.meta}>
                                    Duration: <b>{q.duration}</b> s
                                </div>

                                {q.rejectReason && (
                                    <div style={styles.reason}>
                                        <div style={styles.reasonLabel}>Reject reason:</div>
                                        <div style={styles.reasonText}>{q.rejectReason}</div>
                                    </div>
                                )}

                                <div style={styles.actions}>
                                    <button
                                        style={styles.primaryBtn}
                                        onClick={() => nav(`/moderator/quizzes/${q.id}/edit`)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        style={styles.dangerBtn}
                                        onClick={() => onDelete(q.id)}
                                    >
                                        Delete
                                    </button>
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
    wrap: { padding: 16 },
    wrapperCard: {
        background: "rgba(255,255,255,0.95)",
        border: "1px solid rgba(168,85,247,0.18)",
        borderRadius: 22,
        padding: 20,
        boxShadow: "0 12px 34px rgba(17,24,39,0.08)",
    },

    topRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        marginBottom: 16,
    },

    refreshBtn: {
        border: "1px solid #e6e8ef",
        background: "white",
        padding: "10px 14px",
        borderRadius: 14,
        cursor: "pointer",
        fontWeight: 700,
    },

    err: {
        background: "#fee2e2",
        border: "1px solid #fecaca",
        padding: 12,
        borderRadius: 14,
        marginBottom: 14,
        color: "#991b1b",
        fontWeight: 600,
    },

    empty: {
        padding: 14,
        background: "rgba(255,255,255,0.85)",
        border: "1px solid rgba(168,85,247,0.18)",
        borderRadius: 16,
    },

    grid: {
        display: "grid",
        flexDirection: "column",
        gap: 14,
    },

    card: {
        background: "rgba(255,255,255,0.9)",
        border: "1px solid rgba(168,85,247,0.18)",
        borderRadius: 18,
        padding: 14,
        boxShadow: "0 10px 30px rgba(17,24,39,0.06)",
    },

    titleRow: { display: "flex", justifyContent: "space-between", gap: 10 },

    title: { fontSize: 16, fontWeight: 900, color: "#111827" },

    badge: {
        fontSize: 12,
        fontWeight: 900,
        padding: "6px 10px",
        borderRadius: 999,
        background: "#fee2e2",
        border: "1px solid #fecaca",
        color: "#991b1b",
        height: "fit-content",
    },

    meta: { marginTop: 10, color: "#374151" },

    reason: {
        marginTop: 10,
        padding: 10,
        borderRadius: 14,
        background: "#f9fafb",
        border: "1px solid #e5e7eb",
    },

    reasonLabel: { fontWeight: 900, marginBottom: 6, color: "#111827" },

    reasonText: { color: "#374151", whiteSpace: "pre-wrap" },

    actions: { display: "flex", gap: 10, marginTop: 14 },

    primaryBtn: {
        flex: 1,
        border: "1px solid #c7d2fe",
        background: "#eef2ff",
        padding: "10px 14px",
        borderRadius: 14,
        cursor: "pointer",
        fontWeight: 900,
    },

    dangerBtn: {
        border: "1px solid #fecaca",
        background: "#fee2e2",
        padding: "10px 14px",
        borderRadius: 14,
        cursor: "pointer",
        fontWeight: 900,
        color: "#991b1b",
    },
};