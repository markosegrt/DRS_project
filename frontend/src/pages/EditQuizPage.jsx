import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { http } from "../api/http";

/** podrži i slučaj kad backend vrati options kao stringove */
function normAnswer(a, fallbackCorrect = false) {
  if (typeof a === "string") {
    return { text: a, correct: Boolean(fallbackCorrect) };
  }

  return {
    text: a?.text ?? a?.answer ?? a?.label ?? a?.value ?? "",
    correct: Boolean(a?.correct ?? a?.isCorrect ?? fallbackCorrect),
  };
}

function normQuestion(q) {
  const text =
    q?.text ?? q?.question ?? q?.questionText ?? q?.question_text ?? "";

  const rawAnswers =
    q?.answers ??
    q?.options ??
    q?.choices ??
    q?.possibleAnswers ??
    q?.possible_answers ??
    [];

  const answersArr = Array.isArray(rawAnswers) ? rawAnswers : [];

  const correctIndex =
    Number.isFinite(q?.correctIndex) ? q.correctIndex : q?.correct_index;

  const correctIndexes =
    Array.isArray(q?.correctIndexes) ? q.correctIndexes : q?.correct_indexes;

  // IZMENA: Uklonjen while (answers.length < 4) koji je forsirao prazna polja
  let answers = answersArr.map((a, idx) => {
    const isCorrect =
      (Number.isFinite(correctIndex) && idx === correctIndex) ||
      (Array.isArray(correctIndexes) && correctIndexes.includes(idx));
    return normAnswer(a, isCorrect);
  });

  // Garantuj bar jedan tačan ako ih nema
  if (!answers.some((x) => x.correct) && answers.length > 0) {
    answers[0].correct = true;
  }

  const points = Number.isFinite(q?.points) ? Number(q.points) : 1;

  return { text, answers, points };
}

function normQuiz(apiQuiz) {
  const title = apiQuiz?.title ?? apiQuiz?.name ?? "";
  const duration = apiQuiz?.duration ?? apiQuiz?.timeLimit ?? 60;

  const rawQuestions = apiQuiz?.questions ?? apiQuiz?.items ?? [];
  const qs = Array.isArray(rawQuestions) ? rawQuestions : [];

  return {
    title,
    duration,
    questions: qs.map(normQuestion),
  };
}

export default function EditQuizPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(60);
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    async function loadQuiz() {
      try {
        setError("");
        setLoading(true);

        const res = await http.get(`/quizzes/${id}`);
        const normalized = normQuiz(res.data);

        setTitle(normalized.title);
        setDuration(normalized.duration);
        setQuestions(normalized.questions);
      } catch (e) {
        setError(e?.response?.data?.error || "Ne mogu da učitam kviz.");
      } finally {
        setLoading(false);
      }
    }

    loadQuiz();
  }, [id]);

  const updateQuestionText = (qi, value) => {
    setQuestions((prev) => {
      const copy = [...prev];
      copy[qi] = { ...copy[qi], text: value };
      return copy;
    });
  };

  const updatePoints = (qi, value) => {
    setQuestions((prev) => {
      const copy = [...prev];
      const pts = Number(value);
      copy[qi] = { ...copy[qi], points: Number.isFinite(pts) ? pts : 1 };
      return copy;
    });
  };

  const updateAnswerText = (qi, ai, value) => {
    setQuestions((prev) => {
      const copy = [...prev];
      const q = copy[qi];
      const answers = Array.isArray(q?.answers) ? [...q.answers] : [];
      answers[ai] = {
        ...(answers[ai] ?? { text: "", correct: false }),
        text: value,
      };
      copy[qi] = { ...q, answers };
      return copy;
    });
  };

  const toggleCorrect = (qi, ai) => {
    setQuestions((prev) => {
      const copy = [...prev];
      const q = copy[qi];
      const answers = Array.isArray(q?.answers) ? [...q.answers] : [];

      answers[ai] = {
        ...(answers[ai] ?? { text: "", correct: false }),
        correct: !Boolean(answers[ai]?.correct),
      };

      copy[qi] = { ...q, answers };
      return copy;
    });
  };

  // LOGIKA ZA DODAVANJE ODGOVORA (sigurnija verzija)
    const addAnswer = (qi) => {
      setQuestions((prev) => {
        return prev.map((q, index) => {
          if (index !== qi) return q;
          return {
            ...q,
            answers: [...q.answers, { text: "", correct: false }]
          };
        });
      });
    };

    // LOGIKA ZA BRISANJE ODGOVORA (fiksiran problem sa brisanjem svega ispod)
    const removeAnswer = (qi, ai) => {
      setQuestions((prev) => {
        return prev.map((q, qIndex) => {
          if (qIndex !== qi) return q;
          // Filtriramo odgovore tako da izbacimo samo onaj sa indexom ai
          const newAnswers = q.answers.filter((_, aIndex) => aIndex !== ai);
          return {
            ...q,
            answers: newAnswers
          };
        });
      });
    };

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        text: "",
        points: 1,
        answers: [
          { text: "", correct: true },
          { text: "", correct: false },
        ],
      },
    ]);
  };

  const removeQuestion = (qi) => {
    setQuestions((prev) => {
      const copy = [...prev];
      copy.splice(qi, 1);
      return copy;
    });
  };

  async function handleSave(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        title: String(title || "").trim(),
        duration: Number(duration),
        questions: questions.map((q) => {
          const options = (q.answers || []).map((a) => String(a?.text || "").trim());

          let correctIndexes = (q.answers || [])
            .map((a, idx) => (a?.correct ? idx : null))
            .filter((x) => x !== null);

          if (!correctIndexes.length) correctIndexes = [0];

          return {
            text: String(q?.text || "").trim(),
            options,
            points: Number(q?.points) || 1,
            correctIndexes,
          };
        }),
      };

      await http.put(`/quizzes/${id}`, payload);
      navigate("/quizzes");
    } catch (e) {
      setError(e?.response?.data?.error || e?.response?.data?.message || "Izmena kviza nije uspela.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div style={{ padding: 24 }}>Učitavanje...</div>;
  }

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <form
        onSubmit={handleSave}
        className="card"
        style={{ width: "100%", maxWidth: 900 }}
      >
        <h2 className="cardTitle">Izmeni kviz</h2>

        {error && <div className="errorBox">{error}</div>}

        <div style={{ marginBottom: 20 }}>
          <label className="label">Naziv kviza</label>
          <input
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label className="label">Trajanje (sekunde)</label>
          <input
            className="input"
            type="number"
            min={10}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            required
          />
        </div>

        <h3>Pitanja</h3>

        {questions.map((q, qi) => (
          <div key={qi} style={styles.questionCard}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <b>Pitanje {qi + 1}</b>
              <button
                type="button"
                className="btnGhost"
                onClick={() => removeQuestion(qi)}
              >
                Ukloni
              </button>
            </div>

            <input
              className="input"
              placeholder="Tekst pitanja"
              value={q?.text ?? ""}
              onChange={(e) => updateQuestionText(qi, e.target.value)}
              style={{ marginTop: 10 }}
              required
            />

            <div style={{ marginTop: 12 }}>
              <label className="label">Poeni</label>
              <input
                className="input"
                type="number"
                min={1}
                value={q?.points ?? 1}
                onChange={(e) => updatePoints(qi, e.target.value)}
                required
              />
            </div>

            <div style={{ marginTop: 12 }}>
              <label className="label">Odgovori</label>
              {(q?.answers ?? []).map((a, ai) => (
                <div key={ai} style={styles.answerRow}>
                  <input
                    type="checkbox"
                    checked={Boolean(a?.correct)}
                    onChange={() => toggleCorrect(qi, ai)}
                  />
                  <input
                    className="input"
                    placeholder={`Odgovor ${ai + 1}`}
                    value={a?.text ?? ""}
                    onChange={(e) => updateAnswerText(qi, ai, e.target.value)}
                    required
                  />
                  {/* DUGME ZA BRISANJE ODGOVORA */}
                  <button 
                    type="button" 
                    onClick={() => removeAnswer(qi, ai)}
                    style={{ border: 'none', background: 'none', color: 'red', cursor: 'pointer', fontSize: '18px' }}
                  >
                    ×
                  </button>
                </div>
              ))}
              {/* DUGME ZA DODAVANJE ODGOVORA */}
              <button 
                type="button" 
                className="btnGhost" 
                style={{ marginTop: '8px', fontSize: '12px' }}
                onClick={() => addAnswer(qi)}
              >
                + Dodaj odgovor
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          className="btnGhost"
          onClick={addQuestion}
          style={{ marginTop: 12 }}
        >
          + Dodaj pitanje
        </button>

        <div style={{ display: "flex", gap: 12, marginTop: 28 }}>
          <button className="btnPrimary" type="submit" disabled={saving}>
            {saving ? "Čuvam..." : "Sačuvaj izmene"}
          </button>

          <button
            type="button"
            className="btnGhost"
            onClick={() => navigate("/quizzes")}
          >
            Otkaži
          </button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  questionCard: {
    marginTop: 16,
    padding: 14,
    borderRadius: 14,
    border: "1px solid #e5e7eb",
    background: "rgba(255,255,255,0.8)",
  },
  answerRow: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    marginTop: 8,
  },
};