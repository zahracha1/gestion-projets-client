import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';
import AlertMessage from '../../components/common/AlertMessage';
import { FaUnlockAlt } from "react-icons/fa";

export default function ReportEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [report, setReport] = useState(null);
  const [form, setForm] = useState({ titre: '', contenu: '', avancement: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/reports/${id}`)
      .then((res) => {
        setReport(res.data);
        setForm({
          titre: res.data.titre,
          contenu: res.data.contenu,
          avancement: res.data.avancement
        });
      })
      .catch((err) => setLoadError(err.response?.data?.message || 'Rapport introuvable'))
      .finally(() => setLoading(false));
  }, [id]);

  const canEdit = report && (user?.role === 'admin' || report.auteur?._id === user?._id);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.put(`/reports/${id}`, { ...form, avancement: Number(form.avancement) });
      navigate('/reports');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la modification');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  if (loadError) {
    return (
      <div className="page-container">
        <AlertMessage type="error" message={loadError} />
        <Link to="/reports" className="btn btn-outline btn-sm">← Retour aux rapports</Link>
      </div>
    );
  }

  if (!canEdit) {
    return (
      <div className="page-container">
        <div className="access-denied">
          <div className="access-denied-icon"><FaUnlockAlt /></div>
          <h2>Accès refusé</h2>
          <p>Seul l'auteur de ce rapport (ou un administrateur) peut le modifier.</p>
          <Link to="/reports" className="btn btn-primary">← Retour aux rapports</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container form-page">
      <h2> Modifier le rapport</h2>
      <AlertMessage type="error" message={error} />

      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-group">
          <label>Projet (non modifiable)</label>
          <div className="readonly-field"> {report.projet?.name}</div>
        </div>

        <div className="form-group">
          <label>Titre *</label>
          <input type="text" name="titre" value={form.titre} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Contenu *</label>
          <textarea name="contenu" value={form.contenu} onChange={handleChange} rows={6} required />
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
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
          </button>
        </div>
      </form>
    </div>
  );
}