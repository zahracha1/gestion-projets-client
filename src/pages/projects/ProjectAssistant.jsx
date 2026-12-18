import { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import AlertMessage from '../../components/common/AlertMessage';

const SUGGESTIONS = [
  'Explique-moi ce projet',
  "Où en est l'avancement ?",
  'Quelles tâches sont en retard ?',
  "Qui fait quoi dans l'équipe ?",
  'Résume les derniers rapports'
];

export default function ProjectAssistant({ projectId }) {
  const [messages, setMessages] = useState([]); 
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const listRef = useRef(null);

  // Fait défiler la conversation vers le dernier message
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  const ask = async (question) => {
    const q = question.trim();
    if (!q || loading) return;

    setError('');
    setInput('');

    // Historique envoyé au serveur : les 6 derniers messages 
    const historique = messages.slice(-6).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      text: m.text
    }));

    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setLoading(true);

    try {
      const res = await api.post('/ai/project-assistant', {
        projectId,
        question: q,
        historique
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: res.data.reponse }]);
    } catch (err) {
      setMessages((prev) => prev.slice(0, -1));
      setInput(q);
      setError(err.response?.data?.message || "Erreur de l'assistant.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <div className="assistant-block">
      <div className="assistant-header">
        <h3>🤖 Assistant du projet</h3>
        {messages.length > 0 && (
          <button
            type="button"
            className="btn btn-outline btn-xs"
            onClick={() => { setMessages([]); setError(''); }}
          >
            Nouvelle conversation
          </button>
        )}
      </div>
      <p className="assistant-sub">
        Posez une question sur ce projet : l'assistant analyse ses informations, ses tâches et ses rapports.
      </p>

      <div className="assistant-suggestions">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            className="suggestion-chip"
            onClick={() => ask(s)}
            disabled={loading}
          >
            {s}
          </button>
        ))}
      </div>

      {messages.length > 0 && (
        <div className="assistant-messages" ref={listRef}>
          {messages.map((m, i) => (
            <div key={i} className={m.role === 'user' ? 'msg msg-user' : 'msg msg-bot'}>
              {m.text}
            </div>
          ))}
          {loading && <div className="msg-typing">⏳ L'assistant analyse le projet...</div>}
        </div>
      )}

      <AlertMessage type="error" message={error} />

      <form onSubmit={handleSubmit} className="assistant-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ex : Quelle est la prochaine échéance ?"
          maxLength={500}
          disabled={loading}
        />
        <button type="submit" className="btn btn-ai" disabled={loading || input.trim().length < 3}>
          {loading ? '⏳' : 'Envoyer'}
        </button>
      </form>
    </div>
  );
}