import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../../services/api';
import AlertMessage from '../../components/common/AlertMessage';
import Spinner from '../../components/common/Spinner';

export default function Profile() {
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ bio: '', poste: '', telephone: '', avatar: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [hasProfile, setHasProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');

  useEffect(() => {
    api.get('/profiles/me')
      .then((res) => {
        setProfile(res.data);
        setForm({ bio: res.data.bio || '', poste: res.data.poste || '', telephone: res.data.telephone || '', avatar: res.data.avatar || '' });
        setHasProfile(true);
      })
      .catch(() => setHasProfile(false))
      .finally(() => setLoading(false));
  }, []);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      if (hasProfile) {
        await api.put('/profiles/me', form);
        setSuccess('Profil mis à jour avec succès !');
      } else {
        const res = await api.post('/profiles', form);
        setProfile(res.data);
        setHasProfile(true);
        setSuccess('Profil créé avec succès !');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwMsg('');
    try {
      await api.put('/users/update-password', pwForm);
      setPwMsg(' Mot de passe modifié avec succès');
      setPwForm({ oldPassword: '', newPassword: '' });
    } catch (err) {
      setPwMsg(' ' + (err.response?.data?.message || 'Erreur'));
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="page-container">
      <h2> Mon Profil</h2>

      {/* Infos compte */}
      <div className="profile-header-card">
        <div className="profile-avatar-placeholder">{user?.name?.charAt(0).toUpperCase()}</div>
        <div>
          <h3>{user?.name}</h3>
          <p>{user?.email}</p>
          {profile?.poste && <p className="profile-poste">{profile.poste}</p>}
          <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
        </div>
      </div>

      <AlertMessage type="error" message={error} />
      <AlertMessage type="success" message={success} />

      {/* Formulaire profil */}
      <div className="profile-grid">
        <div className="form-card">
          <h3>{hasProfile ? 'Modifier mon profil' : 'Créer mon profil'}</h3>
          <form onSubmit={handleProfileSubmit}>
            <div className="form-group">
              <label>Poste</label>
              <input type="text" value={form.poste} onChange={(e) => setForm({ ...form, poste: e.target.value })} placeholder="Ex: Chef de projet" />
            </div>
            <div className="form-group">
              <label>Bio</label>
              <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} placeholder="Quelques mots sur vous..." />
            </div>
            <div className="form-group">
              <label>Téléphone (8 chiffres)</label>
              <input type="text" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} placeholder="22334455" />
            </div>
            <button type="submit" className="btn btn-primary"  style={{ marginTop: '16px' }}>
              {hasProfile ? 'Mettre à jour' : 'Créer le profil'}
            </button>
          </form>
        </div>

        {/* Changement mot de passe */}
        <div className="form-card">
          <h3> Changer le mot de passe</h3>
          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label>Ancien mot de passe</label>
              <input type="password" value={pwForm.oldPassword} onChange={(e) => setPwForm({ ...pwForm, oldPassword: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Nouveau mot de passe</label>
              <input type="password" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} required minLength={6} />
            </div>
            {pwMsg && <p className="pw-msg">{pwMsg}</p>}
            <button type="submit" className="btn btn-primary"  style={{ marginTop: '16px' }}>Modifier</button>
          </form>
        </div>
      </div>
    </div>
  );
}