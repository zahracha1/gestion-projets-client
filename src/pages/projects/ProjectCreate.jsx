import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import AlertMessage from '../../components/common/AlertMessage';

export default function ProjectCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'en_attente',
    dateDebut: '',
    dateFin: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/projects', form);
      navigate(`/projects/${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container form-page">
      <h2> Créer un nouveau projet</h2>

      <AlertMessage type="error" message={error} />

      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-group">
          <label>Nom du projet *</label>
          <input type="text" name="name" value={form.name} onChange={handleChange} required placeholder="Ex: Refonte Site Web" />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Décrivez les objectifs du projet..." />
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
          <button type="button" onClick={() => navigate('/projects')} className="btn btn-outline">Annuler</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Création...' : 'Créer le projet'}
          </button>
        </div>
      </form>
    </div>
  );
}