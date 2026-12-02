import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_LINKS = {
  admin: [
    { to: '/admin', label: 'Overview', end: true },
    { to: '/admin/students', label: 'Students' },
    { to: '/admin/teachers', label: 'Teachers' },
    { to: '/admin/classes', label: 'Classes' },
    { to: '/admin/activities', label: 'Activities' },
    { to: '/admin/announcements', label: 'Announcements' },
    { to: '/admin/chat', label: 'Class Chat' },
  ],
  teacher: [
    { to: '/teacher', label: 'Overview', end: true },
    { to: '/teacher/attendance', label: 'Attendance' },
    { to: '/teacher/sessions', label: 'Activity Sessions' },
    { to: '/teacher/observations', label: 'Observations' },
    { to: '/teacher/progress', label: 'Student Progress' },
    { to: '/teacher/parent-notes', label: 'Parent Notes' },
    { to: '/teacher/chat', label: 'Class Chat' },
    { to: '/teacher/announcements', label: 'Announcements' },
  ],
  parent: [
    { to: '/parent', label: 'Child Overview', end: true },
    { to: '/parent/progress', label: 'Development Progress' },
    { to: '/parent/attendance', label: 'Attendance' },
    { to: '/parent/activities', label: 'Activities & Feedback' },
    { to: '/parent/daily-feedback', label: 'Daily Feedback' },
    { to: '/parent/chat', label: 'Class Chat' },
    { to: '/parent/announcements', label: 'Announcements' },
  ],
};

function DashboardLayout({ title, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = ROLE_LINKS[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className={`app-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <h2>Bloomingಬಾಲ್ಯ</h2>
          <p>Every Child. Every Milestone. Every Bloom.</p>
        </div>

        <nav className="sidebar-nav" aria-label="Dashboard Navigation">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {sidebarOpen && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSidebarOpen(false)}
          >
            Close Menu
          </button>
        )}
      </aside>

      <header className="app-topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="btn btn-secondary menu-toggle"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Toggle Menu"
          >
            Menu
          </button>
          <strong>{title}</strong>
        </div>

        <div className="topbar-right">
          <span className="badge badge-info">{user?.role?.toUpperCase()}</span>
          <span>{user?.name}</span>
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </header>

      <main className="app-main">{children}</main>
    </div>
  );
}

export default DashboardLayout;
