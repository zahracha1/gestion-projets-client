import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';
import AlertMessage from '../../components/common/AlertMessage';
import { TbReportAnalytics } from "react-icons/tb";
import { MdOutlineCreate } from "react-icons/md";
import { SlCalender } from "react-icons/sl";

export default function ReportList() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/reports')
      .then((res) => setReports(res.data.reports))
      .catch((err) => setError(err.response?.data?.message || 'Erreur'))
      .finally(() => setLoading(false));
  }, []);

  const peutModifier = (rep) => user?.role === 'admin' || rep.auteur?._id === user?._id;

  const estModifie = (rep) => new Date(rep.updatedAt) - new Date(rep.createdAt) > 1000;


  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce rapport ?')) return;
    try {
      await api.delete(`/reports/${id}`);
      setReports((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur suppression');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h2> Rapports d'avancement</h2>
        <button onClick={() => navigate('/reports/create')} className="btn btn-primary">
          + Nouveau rapport
        </button>
      </div>

      <AlertMessage type="error" message={error} />

      {reports.length === 0 ? (
        <div className="empty-state"><p>Aucun rapport disponible.</p></div>
      ) : (
        <div className="report-cards">
          {reports.map((rep) => (
            <div key={rep._id} className="report-card">
              <div className="report-card-header">
                <h3>{rep.titre}</h3>
                <div className="avancement-wrapper">
                  <div className="progress-bar-track">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${rep.avancement}%`, backgroundColor: rep.avancement >= 75 ? '#10b981' : rep.avancement >= 40 ? '#f59e0b' : '#3b82f6' }}
                    ></div>
                  </div>
                  <span className="avancement-label">{rep.avancement}%</span>
                </div>
              </div>
              <p className="report-content">{rep.contenu}</p>
              <div className="report-meta" style={{ color: '#2563eb' }}>
                <span><TbReportAnalytics /> {rep.projet?.name}</span>
                <span><MdOutlineCreate /> {rep.auteur?.name}</span>
                <span><SlCalender /> {new Date(rep.createdAt).toLocaleDateString('fr-FR')}</span>
                {estModifie(rep) && (
                  <span className="edited-tag">
                    modifié le {new Date(rep.updatedAt).toLocaleDateString('fr-FR')}
                  </span>  )}
              </div>
              
             {peutModifier(rep) && (
                <div className="report-actions">
                  <button
                    onClick={() => navigate(`/reports/${rep._id}/edit`)}
                    className="btn btn-outline btn-sm"
                  >
                     Modifier
                  </button>
                  <button onClick={() => handleDelete(rep._id)} className="btn btn-danger btn-sm">
                     Supprimer
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}