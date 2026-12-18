import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/authSlice';

export default function Navbar() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <NavLink to="/" className="brand-link">
           GestionProjets
        </NavLink>
      </div>

      <nav className="navbar-links">
        {user && (
          <>
            <NavLink to="/projects" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Projets
            </NavLink>
            <NavLink to="/tasks" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Mes Tâches
            </NavLink>
            <NavLink to="/reports" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Rapports
            </NavLink>
            {user.role === 'admin' && (
              <>
                <NavLink to="/projects/create" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                  + Projet
                </NavLink>
                <NavLink to="/admin/users" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                  Utilisateurs
                </NavLink>
              </>
            )}
            <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Mon Profil
            </NavLink>
          </>
        )}
      </nav>

      <div className="navbar-auth">
        {user ? (
          <div className="user-info">
            <span className="user-name"> {user.name}</span>
            <span className={`role-badge role-${user.role}`}>{user.role}</span>
            <button onClick={handleLogout} className="btn btn-logout">
              Déconnexion
            </button>
          </div>
        ) : (
          <div className="auth-links" style={{ display: 'flex', gap: '10px' }}>
            <NavLink to="/login" className="btn btn-outline">Connexion</NavLink>
            <NavLink to="/register" className="btn btn-primary">Inscription</NavLink>
          </div>
        )}
      </div>
    </header>
  );
}