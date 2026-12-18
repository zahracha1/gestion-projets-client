import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';
import AlertMessage from '../../components/common/AlertMessage';

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        setProjects(res.data.projects);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const statusColors = {
    en_attente: '#f59e0b',
    en_cours: '#3b82f6',
    termine: '#10b981',
    annule: '#ef4444'
  };

  if (loading) return <Spinner />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h2> Projets</h2>
        {user?.role === 'admin' && (
          <Link to="/projects/create" className="btn btn-primary">+ Nouveau projet</Link>
        )}
      </div>

      <AlertMessage type="error" message={error} />

      {projects.length === 0 ? (
        <div className="empty-state">
          <p>Aucun projet disponible pour le moment.</p>
        </div>
      ) : (
        <div className="cards-grid">
          {projects.map((project) => (
            <div key={project._id} className="project-card">
              <div className="project-card-header">
                <h3>{project.name}</h3>
                <span
                  className="status-badge"
                  style={{ backgroundColor: statusColors[project.status] }}
                >
                  {project.status.replace('_', ' ')}
                </span>
              </div>
              <p className="project-desc">{project.description || 'Aucune description'}</p>
              <div className="project-meta">
                <span> Manager : {project.manager?.name}</span>
                <span> {project.membres?.length} membre(s)</span>
              </div>
              {project.dateDebut && (
                <div className="project-dates">
                  <span> {new Date(project.dateDebut).toLocaleDateString('fr-FR')}</span>
                  {project.dateFin && (
                    <span> → {new Date(project.dateFin).toLocaleDateString('fr-FR')}</span>
                  )}
                </div>
              )}
              <Link to={`/projects/${project._id}`} className="btn btn-outline btn-sm">
                Voir le détail →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}