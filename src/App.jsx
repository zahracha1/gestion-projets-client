import { Routes, Route, Navigate } from 'react-router-dom';
import RootLayout from './components/layout/RootLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';

import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ProjectList from './pages/projects/ProjectList';
import ProjectDetail from './pages/projects/ProjectDetail';
import ProjectCreate from './pages/projects/ProjectCreate';
import ProjectEdit from './pages/projects/ProjectEdit';      
import TaskList from './pages/tasks/TaskList';
import TaskCreate from './pages/tasks/TaskCreate';
import ReportList from './pages/reports/ReportList';
import ReportCreate from './pages/reports/ReportCreate';
import ReportEdit from './pages/reports/ReportEdit';
import Profile from './pages/profile/Profile';
import AdminUsers from './pages/admin/AdminUsers';

export default function App() {
  return (
    <Routes>
      {/* Routes publiques */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Routes avec layout: Navbar + Footer */}
      <Route path="/" element={<RootLayout />}>
        <Route index element={<Home />} />

        {/* Routes protégées = connecté */}
        <Route path="projects" element={<ProtectedRoute><ProjectList /></ProtectedRoute>} />
        <Route path="projects/:id" element={<ProtectedRoute><ProjectDetail /></ProtectedRoute>} />
        <Route path="tasks" element={<ProtectedRoute><TaskList /></ProtectedRoute>} />
        <Route path="tasks/create" element={<ProtectedRoute><TaskCreate /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute><ReportList /></ProtectedRoute>} />
        <Route path="reports/create" element={<ProtectedRoute><ReportCreate /></ProtectedRoute>} />
        <Route path="reports/:id/edit" element={<ProtectedRoute><ReportEdit /></ProtectedRoute>} />
        <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        {/* Routes admin */}
        <Route path="projects/create" element={<AdminRoute><ProjectCreate /></AdminRoute>} />
        <Route path="projects/:id/edit" element={<AdminRoute><ProjectEdit /></AdminRoute>} /> 
        <Route path="admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />

        {/* Redirection pour routes inconnues */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}