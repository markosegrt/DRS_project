import React from "react";

export default function AdminQuizConfirmModal({ quiz, onConfirm, onClose, loading }) {
  if (!quiz) return null;

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.45)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000,
      padding: "20px"
    }}>
      <div className="card" style={{ 
        width: "100%", 
        maxWidth: 800, 
        maxHeight: "85vh", 
        overflowY: "auto",
        background: "white", // Modal mora biti čvrst da se vidi tekst
        borderRadius: 24
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 className="cardTitle" style={{ margin: 0 }}>Pregled: {quiz.title || quiz.name}</h2>
          <button className="btnGhost" onClick={onClose} style={{ fontSize: 24 }}>&times;</button>
        </div>

        <div style={{ display: "grid", gap: 16 }}>
          {quiz.questions?.map((q, i) => (
            <div key={i} style={{ 
              padding: 16, 
              borderRadius: 18,
              border: "1px solid rgba(0,0,0,0.08)",
              background: "rgba(0,0,0,0.02)" 
            }}>
              <div style={{ fontWeight: 800, marginBottom: 12 }}>{i + 1}. {q.text}</div>
              <div style={{ display: "grid", gap: 6 }}>
                {(q.options || q.answers || []).map((opt, oi) => {
                  const isCorrect = quiz.questions[i].correctIndexes?.includes(oi);
                  return (
                    <div 
                      key={oi} 
                      style={{ 
                        padding: "10px 14px", 
                        borderRadius: 12, 
                        background: isCorrect ? "rgba(34,197,94,0.12)" : "white",
                        border: isCorrect ? "1px solid rgba(34,197,94,0.3)" : "1px solid rgba(0,0,0,0.04)",
                        fontSize: 14,
                        display: "flex",
                        justifyContent: "space-between"
                      }}
                    >
                      <span>{typeof opt === 'string' ? opt : (opt.text || opt.answer)}</span>
                      {isCorrect && <span style={{ color: "#22c55e" }}>✅ Tačno</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 24, paddingTop: 16, borderTop: "1px solid #eee" }}>
          <button className="btnGhost" onClick={onClose}>Zatvori</button>
          <button 
            className="btnPrimary" 
            onClick={onConfirm} 
            disabled={loading} 
            style={{ minWidth: 160 }}
          >
            {loading ? "Odobravam..." : "Potvrdi i odobri"}
          </button>
        </div>
      </div>
    </div>
  );
}