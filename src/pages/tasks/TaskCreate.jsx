import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import AlertMessage from '../../components/common/AlertMessage';

export default function TaskCreate() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true); // <-- 1. Ajout de l'état
  const [form, setForm] = useState({
    title: '', description: '', priorite: 'moyenne',
    projet: '', assigneA: '', dateEcheance: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const url = user?.role === 'admin' ? '/projects' : '/projects/my-projects';
    api.get(url)
      .then((res) => setProjects(res.data.projects))
      .catch(() => {})
      .finally(() => setLoadingProjects(false)); // <-- 2. Fin du chargement
  }, [user?.role]);

  const members = projects.find((p) => p._id === form.projet)?.membres || [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'projet') {
      setForm({ ...form, projet: value, assigneA: '' });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/tasks', form);
      navigate('/tasks');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container form-page">
      <h2> Créer une tâche</h2>
      <AlertMessage type="error" message={error} />

      {/* <-- 3. On attend que loadingProjects soit false avant d'afficher l'erreur */}
      {!loadingProjects && projects.length === 0 && (
        <AlertMessage
          type="error"
          message="Vous n'êtes membre d'aucun projet : impossible de créer une tâche."
        />
      )}

      <form onSubmit={handleSubmit} className="form-card">
        {/* ... reste du formulaire identique ... */}
        <div className="form-group">
          <label>Titre *</label>
          <input type="text" name="title" value={form.title} onChange={handleChange} required placeholder="Ex: Modéliser la base de données" />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={2} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Projet *</label>
            <select name="projet" value={form.projet} onChange={handleChange} required>
              <option value="">— Sélectionner —</option>
              {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Assigné à</label>
            <select name="assigneA" value={form.assigneA} onChange={handleChange}>
              <option value="">— Aucun —</option>
              {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Priorité</label>
            <select name="priorite" value={form.priorite} onChange={handleChange}>
              <option value="faible">Faible</option>
              <option value="moyenne">Moyenne</option>
              <option value="haute">Haute</option>
            </select>
          </div>
          <div className="form-group">
            <label>Date d'échéance</label>
            <input type="date" name="dateEcheance" value={form.dateEcheance} onChange={handleChange} />
          </div>
        </div>
        <div className="form-actions">
          <button type="button" onClick={() => navigate('/tasks')} className="btn btn-outline">Annuler</button>
          <button type="submit" className="btn btn-primary" disabled={loading || projects.length === 0}>
            {loading ? 'Création...' : 'Créer la tâche'}
          </button>
        </div>
      </form>
    </div>
  );
}
