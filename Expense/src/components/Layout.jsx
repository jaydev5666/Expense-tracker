import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Layout() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  const getInitials = (user) => {
    if (!user) return '?';
    if (user.displayName) {
      return user.displayName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    }
    if (user.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo-container">
          <div className="logo-icon">$</div>
          <div className="logo-text">SpendWise</div>
        </div>

        <nav>
          <ul className="nav-links">
            <li>
              <NavLink 
                to="/" 
                className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
                end
              >
                <span className="nav-icon">📊</span>
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/expenses" 
                className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
              >
                <span className="nav-icon">💸</span>
                <span>All Expenses</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        {currentUser && (
          <div className="user-profile-section">
            <div className="user-info">
              <div className="user-avatar">
                {getInitials(currentUser)}
              </div>
              <div className="user-details">
                <span className="user-name">{currentUser.displayName || 'User'}</span>
                <span className="user-email">{currentUser.email}</span>
              </div>
            </div>
            <button className="btn-logout" onClick={handleLogout} title="Log Out">
              🚪
            </button>
          </div>
        )}
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
