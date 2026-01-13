import { useEffect, useState } from "react";

export default function App() {
  const [server, setServer] = useState(null);
  const [quiz, setQuiz] = useState(null);

  useEffect(() => {
    fetch("http://127.0.0.1:5000/health")
      .then((r) => r.json())
      .then(setServer)
      .catch((e) => setServer({ error: String(e) }));

    fetch("http://127.0.0.1:5001/health")
      .then((r) => r.json())
      .then(setQuiz)
      .catch((e) => setQuiz({ error: String(e) }));
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Quiz platform – smoke test</h2>

      <h3>Server (5000)</h3>
      <pre>{JSON.stringify(server, null, 2)}</pre>

      <h3>Quiz service (5001)</h3>
      <pre>{JSON.stringify(quiz, null, 2)}</pre>
    </div>
  );
}
