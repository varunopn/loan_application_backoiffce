import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Layout.css';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      await logout();
      navigate('/login');
    }
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/applications', label: 'Loan Applications', icon: '📄' },
    { path: '/users', label: 'User Profiles', icon: '👥' },
    { path: '/kyc', label: 'KYC Review', icon: '✅' },
    { path: '/audit', label: 'Audit Logs', icon: '📋' },
    { path: '/integration', label: 'Integration', icon: '🔗' },
    { path: '/reports', label: 'Reporting', icon: '📊' },
    { path: '/terms', label: 'Terms & Conditions', icon: '📜' },
    { path: '/admin', label: 'Admin', icon: '⚙️' },
  ];

  // Add Demo Controls only for Admin users
  if (user?.role === 'Admin') {
    navItems.push({ path: '/demo', label: 'Demo Controls', icon: '🎮' });
  }

  return (
    <div className="layout">
      <aside className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2>Back Office</h2>
          <button
            className="sidebar-toggle"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => 
                `nav-item ${isActive ? 'active' : ''}`
              }
              end={item.path === '/'}
            >
              <span className="nav-icon">{item.icon}</span>
              {isSidebarOpen && <span className="nav-label">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            {isSidebarOpen && (
              <>
                <div className="user-name">{user?.username}</div>
                <div className="user-role">{user?.role}</div>
              </>
            )}
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            {isSidebarOpen ? 'Logout' : '🚪'}
          </button>
        </div>
      </aside>

      <main className={`main-content ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        {children}
      </main>
    </div>
  );
};

export default Layout;

