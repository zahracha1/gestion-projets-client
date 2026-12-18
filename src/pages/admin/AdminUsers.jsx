import { useState, useEffect } from 'react';
import api from '../../services/api';
import AlertMessage from '../../components/common/AlertMessage';
import Spinner from '../../components/common/Spinner';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/users')
      .then((res) => setUsers(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Erreur'))
      .finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    setMsg('');
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, role: newRole } : u));
      setMsg(` Rôle mis à jour`);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="page-container">
      <h2> Gestion des utilisateurs</h2>
      <AlertMessage type="error" message={error} />
      {msg && <p className="success-msg">{msg}</p>}

      <div className="task-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle actuel</th>
              <th>Changer le rôle</th>
              <th>Membre depuis</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td><strong>{u.name}</strong></td>
                <td>{u.email}</td>
                <td><span className={`role-badge role-${u.role}`}>{u.role}</span></td>
                <td>
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u._id, e.target.value)}
                    className="role-select"
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td>{new Date(u.createdAt).toLocaleDateString('fr-FR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}