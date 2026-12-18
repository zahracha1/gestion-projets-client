import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';
import AlertMessage from '../../components/common/AlertMessage';

export default function TaskList() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); 

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const url = filter === 'mine' ? '/tasks/my-tasks' : '/tasks';
        const res = await api.get(url);
        setTasks(res.data.tasks);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur chargement');
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [filter]);

  const handleStatusUpdate = async (taskId, newStatus) => {
    try {
      const res = await api.put(`/tasks/${taskId}`, { status: newStatus });
      setTasks((prev) => prev.map((t) => t._id === taskId ? res.data.task : t));
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur mise à jour');
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Supprimer cette tâche ?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur suppression');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h2> Tâches</h2>
        <div className="header-actions">
          <div className="filter-tabs">
            <button className={filter === 'all' ? 'tab-btn active' : 'tab-btn'} onClick={() => setFilter('all')}>
                {user?.role === 'admin' ? 'Toutes' : 'Toues les tâches'}
  
            </button>
            <button className={filter === 'mine' ? 'tab-btn active' : 'tab-btn'} onClick={() => setFilter('mine')}>
              Mes tâches
            </button>
          </div>
          <button onClick={() => navigate('/tasks/create')} className="btn btn-primary">
            + Nouvelle tâche
          </button>
        </div>
      </div>

      <AlertMessage type="error" message={error} />

      {tasks.length === 0 ? (
        <div className="empty-state"><p>Aucune tâche trouvée.</p></div>
      ) : (
        <div className="task-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Titre</th>
                <th>Projet</th>
                <th>Assigné à</th>
                <th>Priorité</th>
                <th>Statut</th>
                <th>Échéance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id}>
                  <td><strong>{task.title}</strong></td>
                  <td>{task.projet?.name || '—'}</td>
                  <td>{task.assigneA?.name || '—'}</td>
                  <td><span className={`priority-badge priority-${task.priorite}`}>{task.priorite}</span></td>
                  <td>
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusUpdate(task._id, e.target.value)}
                      className={`status-select status-${task.status}`}
                    >
                      <option value="a_faire">À faire</option>
                      <option value="en_cours">En cours</option>
                      <option value="terminee">Terminée</option>
                    </select>
                  </td>
                  <td>{task.dateEcheance ? new Date(task.dateEcheance).toLocaleDateString('fr-FR') : '—'}</td>
                  <td>
                    {user?.role === 'admin' && (
                      <button onClick={() => handleDelete(task._id)} className="btn btn-danger btn-xs">Supprimer</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}