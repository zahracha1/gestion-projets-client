import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';
import AlertMessage from '../../components/common/AlertMessage';
import ProjectAssistant from './ProjectAssistant';
import { FaUnlockAlt } from "react-icons/fa";

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false); 
  const [error, setError] = useState('');
  const [newMemberId, setNewMemberId] = useState('');
  const [memberMsg, setMemberMsg] = useState('');

  // États IA (résumé Gemini)
  const [synthese, setSynthese] = useState(null);
  const [loadingAiId, setLoadingAiId] = useState(null);
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [projRes, taskRes, repRes] = await Promise.all([
          api.get(`/projects/${id}`),
          api.get(`/tasks/project/${id}`),
          api.get(`/reports/project/${id}`)
        ]);
        setProject(projRes.data);
        setTasks(taskRes.data.tasks);
        setReports(repRes.data.reports);
      } catch (err) {
        if (err.response?.status === 403) {
          setForbidden(true);
        } else {
          setError(err.response?.data?.message || 'Projet introuvable');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Supprimer ce projet définitivement (tâches et rapports inclus) ?')) return;
    try {
      await api.delete(`/projects/${id}`);
      navigate('/projects');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur suppression');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setMemberMsg('');
    try {
      const res = await api.post(`/projects/${id}/membres`, { userId: newMemberId });
      setProject(res.data.project);
      setNewMemberId('');
      setMemberMsg(' Membre ajouté avec succès');
    } catch (err) {
      setMemberMsg(err.response?.data?.message || 'Erreur');
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      const res = await api.delete(`/projects/${id}/membres/${userId}`);
      setProject(res.data.project);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    }
  };

  const handleResumerRapport = async (rep) => {
    setAiError('');
    setSynthese(null);
    setLoadingAiId(rep._id);
    try {
      const res = await api.post('/ai/summarize', {
        titre: rep.titre,
        contenu: rep.contenu
      });
      setSynthese({ ...res.data, rapportId: rep._id });
    } catch (err) {
      setAiError(err.response?.data?.message || 'Erreur Gemini');
    } finally {
      setLoadingAiId(null);
    }
  };

  if (loading) return <Spinner />;

  if (forbidden) {
    return (
      <div className="page-container">
        <div className="access-denied">
          <div className="access-denied-icon"><FaUnlockAlt /></div>
          <h2>Accès refusé</h2>
          <p>
            Ce projet est réservé à ses membres. Contactez son manager ou un
            administrateur pour être ajouté à l'équipe.
          </p>
          <Link to="/projects" className="btn btn-primary">← Retour aux projets</Link>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="page-container">
        <AlertMessage type="error" message={error} />
        <Link to="/projects" className="btn btn-outline btn-sm">← Retour aux projets</Link>
      </div>
    );
  }

  const isManagerOrAdmin = user?.role === 'admin' || project.manager?._id === user?._id;

  return (
    <div className="page-container">
      <button onClick={() => navigate('/projects')} className="btn btn-outline btn-sm back-btn">
        ← Retour aux projets
      </button>

      <AlertMessage type="error" message={error} />

      <div className="detail-header">
        <h2> {project.name}</h2>
        <span className={`status-badge status-${project.status}`}>
          {project.status.replace('_', ' ')}
        </span>

        {user?.role === 'admin' && (
          <Link
            to={`/projects/${id}/edit`}
            className="btn btn-primary btn-sm"
            style={{ marginLeft: 'auto' }}
          >
             Modifier le projet
          </Link>
        )}
      </div>

      <div className="detail-grid">
        {/* Informations générales */}
        <div className="detail-card">
          <h3>Informations</h3>
          <p><strong>Description :</strong> {project.description || '—'}</p>
          <p><strong>Manager :</strong> {project.manager?.name} ({project.manager?.email})</p>
          {project.dateDebut && (
            <p><strong>Début :</strong> {new Date(project.dateDebut).toLocaleDateString('fr-FR')}</p>
          )}
          {project.dateFin && (
            <p><strong>Fin prévue :</strong> {new Date(project.dateFin).toLocaleDateString('fr-FR')}</p>
          )}
        </div>

        {/* Membres (relation N:N) */}
        <div className="detail-card">
          <h3> Membres ({project.membres?.length})</h3>
          {project.membres?.length === 0 ? (
            <p className="text-muted">Aucun membre ajouté</p>
          ) : (
            <ul className="member-list">
              {project.membres.map((m) => (
                <li key={m._id} className="member-item">
                  <span>{m.name} — <small>{m.email}</small></span>
                  {isManagerOrAdmin && (
                    <button onClick={() => handleRemoveMember(m._id)} className="btn btn-danger btn-xs">
                      Retirer
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          {isManagerOrAdmin && (
            <form onSubmit={handleAddMember} className="add-member-form">
              <input
                type="text"
                value={newMemberId}
                onChange={(e) => setNewMemberId(e.target.value)}
                placeholder="ID de l'utilisateur"
                required
              />
              <button type="submit" className="btn btn-primary btn-sm">Ajouter</button>
            </form>
          )}
          {memberMsg && <p className="member-msg">{memberMsg}</p>}
        </div>
      </div>

      {/* assistant Gemini */}
      <ProjectAssistant key={id} projectId={id} />

      <div className="section-block"></div>

      {/* Tâches du projet */}
      <div className="section-block">
        <div className="section-header">
          <h3> Tâches ({tasks.length})</h3>
          <button onClick={() => navigate('/tasks/create')} className="btn btn-outline btn-sm">
            + Nouvelle tâche
          </button>
        </div>
        {tasks.length === 0 ? (
          <p className="text-muted">Aucune tâche pour ce projet</p>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <div key={task._id} className={`task-item priority-${task.priorite}`}>
                <div>
                  <strong>{task.title}</strong>
                  <span className={`task-status status-${task.status}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="task-meta">
                  <span>Assigné à : {task.assigneA?.name || '—'}</span>
                  <span className={`priority-badge priority-${task.priorite}`}>{task.priorite}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rapports du projet */}
      <div className="section-block">
        <div className="section-header">
          <h3> Rapports ({reports.length})</h3>
          <button onClick={() => navigate('/reports/create')} className="btn btn-outline btn-sm">
            + Nouveau rapport
          </button>
        </div>
        {reports.length === 0 ? (
          <p className="text-muted">Aucun rapport pour ce projet</p>
        ) : (
          <div className="report-list">
            {reports.map((rep) => (
              <div key={rep._id} className="report-item">
                <div className="report-header">
                  <strong>{rep.titre}</strong>
                  <div className="avancement-wrapper">
                    <div className="progress-bar-track">
                      <div className="progress-bar-fill" style={{ width: `${rep.avancement}%` }}></div>
                    </div>
                    <span className="avancement-label">{rep.avancement}%</span>
                  </div>
                </div>
                <p>{rep.contenu}</p>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '10px', marginTop: '8px' }}>
                <small>
                  Par {rep.auteur?.name} — {new Date(rep.createdAt).toLocaleDateString('fr-FR')}
                </small>
                <button
                  type="button"
                  onClick={() => handleResumerRapport(rep)}
                  disabled={loadingAiId !== null}
                  className="btn btn-ai btn-sm"
                  style={{ marginTop: '10px' }}
                >
                  {loadingAiId === rep._id ? '⏳ Analyse...' : '🤖 Résumer en 3 points clés'}
                </button>
                </div>
                {synthese && synthese.rapportId === rep._id && (
                  <div className="ai-synthese-panel">
                    <div className="ai-synthese-header">
                      <span>✨ Synthèse Express par Gemini</span>
                      <span className="temps-lecture">⏱ {synthese.tempsLecture} min de lecture</span>
                    </div>
                    <ul className="ai-points-list">
                      {synthese.points.map((pt, i) => (
                        <li key={i}>
                          <span className="ai-point-num">{i + 1}</span>
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <button
                      onClick={() => setSynthese(null)}
                      className="btn btn-xs btn-outline"
                      style={{ marginTop: '8px' }}
                    >
                      Fermer
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {aiError && <AlertMessage type="error" message={aiError} />}
      </div>

      {user?.role === 'admin' && (
        <div className="danger-zone">
          <h3> Zone admin</h3>
          <button onClick={handleDelete} className="btn btn-danger">
             Supprimer ce projet
          </button>
        </div>
      )}
    </div>
  );
}