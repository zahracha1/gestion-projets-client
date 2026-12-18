import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import AlertMessage from '../../components/common/AlertMessage';

export default function ReportCreate() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true); 
  const [form, setForm] = useState({ titre: '', contenu: '', projet: '', avancement: 0 });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const url = user?.role === 'admin' ? '/projects' : '/projects/my-projects';
    api.get(url)
      .then((res) => setProjects(res.data.projects))
      .catch(() => {})
      .finally(() => setLoadingProjects(false)); 
  }, [user?.role]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/reports', { ...form, avancement: Number(form.avancement) });
      navigate('/reports');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container form-page">
      <h2> Créer un rapport</h2>

      <AlertMessage type="error" message={error} />

      {/* On attend la fin du chargement avant d'afficher l'alerte */}
      {!loadingProjects && projects.length === 0 && (
        <AlertMessage
          type="error"
          message="Vous n'êtes membre d'aucun projet : impossible de créer un rapport."
        />
      )}

      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-group">
          <label>Titre du rapport *</label>
          <input
            type="text"
            name="titre"
            value={form.titre}
            onChange={handleChange}
            required
            placeholder="Ex: Rapport Semaine 3 — Avancement Back-End"
          />
        </div>

        <div className="form-group">
          <label>Projet *</label>
          <select name="projet" value={form.projet} onChange={handleChange} required>
            <option value="">— Sélectionner un projet —</option>
            {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>Contenu *</label>
          <textarea
            name="contenu"
            value={form.contenu}
            onChange={handleChange}
            rows={6}
            required
            placeholder="Saisissez le contenu du rapport..."
          />
        </div>

        <div className="form-group">
          <label>Avancement : <strong>{form.avancement}%</strong></label>
          <input
            type="range"
            name="avancement"
            min="0"
            max="100"
            value={form.avancement}
            onChange={handleChange}
            className="range-input"
          />
          <div className="progress-preview">
            <div className="progress-bar-track">
              <div className="progress-bar-fill" style={{ width: `${form.avancement}%` }}></div>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" onClick={() => navigate('/reports')} className="btn btn-outline">
            Annuler
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading || projects.length === 0}>
            {loading ? 'Envoi...' : 'Soumettre le rapport'}
          </button>
        </div>
      </form>
    </div>
  );
}
