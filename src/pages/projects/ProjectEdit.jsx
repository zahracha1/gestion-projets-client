import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import AlertMessage from '../../components/common/AlertMessage';
import Spinner from '../../components/common/Spinner';

const toInputDate = (value) => (value ? value.slice(0, 10) : '');

export default function ProjectEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'en_attente',
    dateDebut: '',
    dateFin: ''
  });
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/projects/${id}`)
      .then((res) => {
        const p = res.data;
        setForm({
          name: p.name || '',
          description: p.description || '',
          status: p.status || 'en_attente',
          dateDebut: toInputDate(p.dateDebut),
          dateFin: toInputDate(p.dateFin)
        });
      })
      .catch((err) => {
        setNotFound(true);
        setError(err.response?.data?.message || 'Projet introuvable');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.put(`/projects/${id}`, form);
      navigate(`/projects/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la modification');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  if (notFound) {
    return (
      <div className="page-container">
        <AlertMessage type="error" message={error} />
        <Link to="/projects" className="btn btn-outline btn-sm">← Retour aux projets</Link>
      </div>
    );
  }

  return (
    <div className="page-container form-page">
      <h2> Modifier le projet</h2>

      <AlertMessage type="error" message={error} />

      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-group">
          <label>Nom du projet *</label>
          <input type="text" name="name" value={form.name} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={3} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Statut</label>
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="en_attente">En attente</option>
              <option value="en_cours">En cours</option>
              <option value="termine">Terminé</option>
              <option value="annule">Annulé</option>
            </select>
          </div>
          <div className="form-group">
            <label>Date de début</label>
            <input type="date" name="dateDebut" value={form.dateDebut} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Date de fin prévue</label>
            <input type="date" name="dateFin" value={form.dateFin} onChange={handleChange} />
          </div>
        </div>
        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate(`/projects/${id}`)}
            className="btn btn-outline"
          >
            Annuler
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
          </button>
        </div>
      </form>
    </div>
  );
}