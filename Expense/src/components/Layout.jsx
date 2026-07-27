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
    <div className="flex w-full min-h-screen">
      <aside className="w-64 bg-sidebar-bg border-r border-border-main flex flex-col p-6 flex-shrink-0">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-gradient-to-br from-brand-primary to-brand-secondary w-10 h-10 rounded-xl flex items-center justify-center font-extrabold font-heading text-white text-xl shadow-[0_4px_12px_rgba(139,92,246,0.35)]">
            $
          </div>
          <div className="font-heading text-2xl font-bold bg-gradient-to-r from-white to-purple-400 bg-clip-text text-transparent">
            SpendWise
          </div>
        </div>

        <nav>
          <ul className="list-none flex flex-col gap-2">
            <li>
              <NavLink 
                to="/" 
                className={({ isActive }) => 
                  `flex items-center gap-4 py-3 px-4 rounded-xl font-medium transition-all duration-200 ${
                    isActive 
                      ? "text-white bg-gradient-to-r from-brand-primary/15 to-brand-primary/0 border-l-4 border-brand-primary pl-3" 
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`
                }
                end
              >
                <span className="text-lg">📊</span>
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/expenses" 
                className={({ isActive }) => 
                  `flex items-center gap-4 py-3 px-4 rounded-xl font-medium transition-all duration-200 ${
                    isActive 
                      ? "text-white bg-gradient-to-r from-brand-primary/15 to-brand-primary/0 border-l-4 border-brand-primary pl-3" 
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`
                }
              >
                <span className="text-lg">💸</span>
                <span>All Expenses</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        {currentUser && (
          <div className="mt-auto pt-6 border-t border-border-main flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-brand-primary text-white flex items-center justify-center font-semibold font-heading shrink-0">
                {getInitials(currentUser)}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-semibold truncate text-white">{currentUser.displayName || 'User'}</span>
                <span className="text-xs text-gray-400 truncate">{currentUser.email}</span>
              </div>
            </div>
            <button 
              className="bg-transparent border-none text-gray-400 cursor-pointer p-1 rounded-md transition-all duration-200 hover:text-brand-danger hover:bg-brand-danger/10 flex items-center shrink-0" 
              onClick={handleLogout} 
              title="Log Out"
            >
              🚪
            </button>
          </div>
        )}
      </aside>

      <main className="flex-1 p-8 overflow-y-auto h-screen">
        <Outlet />
      </main>
    </div>
  );
}
