import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import { useSettings } from '../hooks/useSettings';
import { useExpenses } from '../hooks/useExpenses';
import ExpenseForm from './ExpenseForm';

export default function Layout() {
  const { currentUser, logout } = useAuth();
  const { notifications, unreadCount, markAllAsRead, markAsRead } = useNotifications();
  const { settings } = useSettings();
  const { addExpense } = useExpenses();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    if (settings?.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings?.theme]);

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
    const activeName = settings?.name || user.displayName;
    if (activeName) {
      return activeName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    }
    if (user.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  const displayName = settings?.name || currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User';

  return (
    <div className="flex w-full min-h-screen bg-bg-app">
      {/* SIDEBAR NAVIGATION (Desktop only) */}
      <aside className="hidden md:flex flex-col h-screen w-[280px] fixed left-0 top-0 bg-surface border-r border-outline-variant py-8 z-40">
        <div className="px-8 mb-10">
          <h1 className="text-xl font-extrabold text-primary tracking-tight font-heading">SpendWise</h1>
          <p className="text-xs text-on-surface-variant opacity-70 font-sans">Personal Finance</p>
        </div>

        <nav className="flex-1 space-y-1">
          <NavLink 
            to="/" 
            className={({ isActive }) => 
              `px-8 py-3 flex items-center gap-3 transition-all duration-200 ${
                isActive 
                  ? "bg-secondary-fixed text-on-secondary-fixed border-l-4 border-primary font-bold" 
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`
            }
            end
          >
            <span className="material-symbols-outlined">dashboard</span>
            <span className="text-sm font-medium">Dashboard</span>
          </NavLink>

          <NavLink 
            to="/expenses" 
            className={({ isActive }) => 
              `px-8 py-3 flex items-center gap-3 transition-all duration-200 ${
                isActive 
                  ? "bg-secondary-fixed text-on-secondary-fixed border-l-4 border-primary font-bold" 
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`
            }
          >
            <span className="material-symbols-outlined">receipt_long</span>
            <span className="text-sm font-medium">Transactions</span>
          </NavLink>

          <NavLink 
            to="/budgets" 
            className={({ isActive }) => 
              `px-8 py-3 flex items-center gap-3 transition-all duration-200 ${
                isActive 
                  ? "bg-secondary-fixed text-on-secondary-fixed border-l-4 border-primary font-bold" 
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`
            }
          >
            <span className="material-symbols-outlined">account_balance_wallet</span>
            <span className="text-sm font-medium">Budgets</span>
          </NavLink>

          <NavLink 
            to="/goals" 
            className={({ isActive }) => 
              `px-8 py-3 flex items-center gap-3 transition-all duration-200 ${
                isActive 
                  ? "bg-secondary-fixed text-on-secondary-fixed border-l-4 border-primary font-bold" 
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`
            }
          >
            <span className="material-symbols-outlined">ads_click</span>
            <span className="text-sm font-medium">Goals</span>
          </NavLink>

          <NavLink 
            to="/settings" 
            className={({ isActive }) => 
              `px-8 py-3 flex items-center gap-3 transition-all duration-200 ${
                isActive 
                  ? "bg-secondary-fixed text-on-secondary-fixed border-l-4 border-primary font-bold" 
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`
            }
          >
            <span className="material-symbols-outlined">settings</span>
            <span className="text-sm font-medium">Settings</span>
          </NavLink>
        </nav>

        {currentUser && (
          <div className="px-8 mt-auto">
            <div className="p-4 rounded-xl bg-surface-container-high flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 overflow-hidden">
                {currentUser.photoURL ? (
                  <img 
                    className="w-10 h-10 rounded-full object-cover shadow-sm shrink-0" 
                    alt={displayName}
                    src={currentUser.photoURL}
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-brand-teal text-white flex items-center justify-center font-bold text-sm shrink-0 font-heading">
                    {getInitials(currentUser)}
                  </div>
                )}
                <div className="overflow-hidden">
                  <p className="text-sm font-bold text-on-surface truncate">{displayName}</p>
                  <p className="text-[10px] text-on-surface-variant uppercase tracking-wider font-bold truncate">Premium Plan</p>
                </div>
              </div>
              <button 
                className="text-on-surface-variant hover:text-brand-coral cursor-pointer p-1.5 rounded-md hover:bg-white/5 flex items-center shrink-0" 
                onClick={handleLogout} 
                title="Log Out"
              >
                <span className="material-symbols-outlined text-lg">logout</span>
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* MOBILE BOTTOM NAVIGATION (Mobile only) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-45 flex justify-around items-center px-4 pb-3 pt-2 bg-white/90 backdrop-blur-lg border-t border-outline-variant shadow-[0px_-4px_20px_rgba(15,23,42,0.05)]">
        <NavLink 
          to="/" 
          className={({ isActive }) => 
            `flex flex-col items-center justify-center py-1 px-3 ${
              isActive ? "text-brand-teal font-bold" : "text-on-surface-variant opacity-70"
            }`
          }
          end
        >
          <span className="material-symbols-outlined">home</span>
          <span className="text-[10px] font-semibold mt-0.5">Home</span>
        </NavLink>

        <NavLink 
          to="/expenses" 
          className={({ isActive }) => 
            `flex flex-col items-center justify-center py-1 px-3 ${
              isActive ? "text-brand-teal font-bold" : "text-on-surface-variant opacity-70"
            }`
          }
        >
          <span className="material-symbols-outlined">list_alt</span>
          <span className="text-[10px] font-semibold mt-0.5">Activity</span>
        </NavLink>

        <button 
          onClick={() => setShowAddModal(true)}
          className="flex flex-col items-center justify-center py-1 px-3 text-brand-teal cursor-pointer"
        >
          <span className="material-symbols-outlined text-[28px]">add_circle</span>
          <span className="text-[10px] font-semibold mt-0.5">Add</span>
        </button>

        <NavLink 
          to="/budgets" 
          className={({ isActive }) => 
            `flex flex-col items-center justify-center py-1 px-3 ${
              isActive ? "text-brand-teal font-bold" : "text-on-surface-variant opacity-70"
            }`
          }
        >
          <span className="material-symbols-outlined">account_balance_wallet</span>
          <span className="text-[10px] font-semibold mt-0.5">Budgets</span>
        </NavLink>

        <button 
          onClick={() => setShowMenu(true)}
          className="flex flex-col items-center justify-center py-1 px-3 text-on-surface-variant hover:text-brand-teal cursor-pointer"
        >
          <span className="material-symbols-outlined">menu</span>
          <span className="text-[10px] font-semibold mt-0.5">Menu</span>
        </button>
      </nav>

      {/* MOBILE EXPLORE DRAWER */}
      {showMenu && (
        <>
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-fade-in" onClick={() => setShowMenu(false)}></div>
          <div className="fixed bottom-0 left-0 w-full bg-white rounded-t-[28px] shadow-2xl z-50 p-6 space-y-6 animate-slide-up select-none">
            <div className="flex justify-between items-center border-b border-outline-variant/20 pb-3">
              <h3 className="font-heading font-extrabold text-lg text-on-surface">Explore SpendWise</h3>
              <button 
                onClick={() => setShowMenu(false)}
                className="text-on-surface-variant hover:text-brand-coral cursor-pointer p-1 rounded-md hover:bg-black/5 flex items-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <NavLink 
                to="/" 
                onClick={() => setShowMenu(false)}
                className={({ isActive }) => 
                  `p-4 rounded-2xl flex flex-col items-center justify-center gap-2 border transition-all ${
                    isActive 
                      ? "bg-secondary-fixed border-brand-teal text-brand-teal font-bold" 
                      : "bg-surface-container-low border-transparent text-on-surface-variant hover:bg-surface-container-high"
                  }`
                }
                end
              >
                <span className="material-symbols-outlined text-2xl">dashboard</span>
                <span className="text-sm font-semibold">Dashboard</span>
              </NavLink>

              <NavLink 
                to="/expenses" 
                onClick={() => setShowMenu(false)}
                className={({ isActive }) => 
                  `p-4 rounded-2xl flex flex-col items-center justify-center gap-2 border transition-all ${
                    isActive 
                      ? "bg-secondary-fixed border-brand-teal text-brand-teal font-bold" 
                      : "bg-surface-container-low border-transparent text-on-surface-variant hover:bg-surface-container-high"
                  }`
                }
              >
                <span className="material-symbols-outlined text-2xl">receipt_long</span>
                <span className="text-sm font-semibold">Transactions</span>
              </NavLink>

              <NavLink 
                to="/budgets" 
                onClick={() => setShowMenu(false)}
                className={({ isActive }) => 
                  `p-4 rounded-2xl flex flex-col items-center justify-center gap-2 border transition-all ${
                    isActive 
                      ? "bg-secondary-fixed border-brand-teal text-brand-teal font-bold" 
                      : "bg-surface-container-low border-transparent text-on-surface-variant hover:bg-surface-container-high"
                  }`
                }
              >
                <span className="material-symbols-outlined text-2xl">account_balance_wallet</span>
                <span className="text-sm font-semibold">Budgets</span>
              </NavLink>

              <NavLink 
                to="/goals" 
                onClick={() => setShowMenu(false)}
                className={({ isActive }) => 
                  `p-4 rounded-2xl flex flex-col items-center justify-center gap-2 border transition-all ${
                    isActive 
                      ? "bg-secondary-fixed border-brand-teal text-brand-teal font-bold" 
                      : "bg-surface-container-low border-transparent text-on-surface-variant hover:bg-surface-container-high"
                  }`
                }
              >
                <span className="material-symbols-outlined text-2xl">ads_click</span>
                <span className="text-sm font-semibold">Goals</span>
              </NavLink>

              <NavLink 
                to="/settings" 
                onClick={() => setShowMenu(false)}
                className={({ isActive }) => 
                  `p-4 rounded-2xl flex flex-col items-center justify-center gap-2 border transition-all ${
                    isActive 
                      ? "bg-secondary-fixed border-brand-teal text-brand-teal font-bold" 
                      : "bg-surface-container-low border-transparent text-on-surface-variant hover:bg-surface-container-high"
                  }`
                }
              >
                <span className="material-symbols-outlined text-2xl">settings</span>
                <span className="text-sm font-semibold">Settings</span>
              </NavLink>

              <button
                onClick={() => {
                  setShowMenu(false);
                  handleLogout();
                }}
                className="p-4 rounded-2xl flex flex-col items-center justify-center gap-2 border border-transparent bg-brand-coral/10 text-brand-coral hover:bg-brand-coral/20 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-2xl">logout</span>
                <span className="text-sm font-semibold">Log Out</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* MOBILE ADD EXPENSE POPUP MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 z-50 animate-fade-in">
          <div className="w-full max-w-[420px] relative animate-scale-up">
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-on-surface-variant hover:text-brand-coral cursor-pointer p-1 rounded-md hover:bg-black/5 flex items-center z-10"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <ExpenseForm 
              onAddExpense={async (data) => {
                await addExpense(data);
                setShowAddModal(false);
              }} 
            />
          </div>
        </div>
      )}

      {/* MAIN LAYOUT WRAPPER */}
      <div className="flex-1 md:ml-[280px] flex flex-col min-h-screen">
        {/* TOP NAVBAR */}
        <header className="flex justify-between items-center px-6 md:px-8 py-4 md:py-6 sticky top-0 bg-surface/80 backdrop-blur-md z-30 border-b border-outline-variant/30">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-primary font-heading">SpendWise</h2>
          </div>
          <div className="flex items-center gap-4 md:gap-6">
            <button 
              onClick={() => setShowAddModal(true)}
              className="hidden sm:flex bg-primary text-on-primary px-6 py-2.5 rounded-full font-bold text-sm shadow-md hover:opacity-90 transition-all items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Add New Expense
            </button>
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (!showNotifications && unreadCount > 0) {
                    markAllAsRead();
                  }
                }}
                className="relative cursor-pointer hover:opacity-80 p-1 flex items-center bg-transparent border-0 focus:outline-none"
              >
                <span className="material-symbols-outlined text-on-surface-variant text-[24px]">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-brand-coral text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-sm">
                    {unreadCount}
                  </span>
                )}
              </button>
              
              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                  <div className="absolute right-0 mt-3 w-[290px] sm:w-[320px] bg-white border border-outline-variant/60 rounded-2xl shadow-xl z-50 py-3 overflow-hidden animate-scale-up">
                    <div className="flex justify-between items-center px-4 pb-2 border-b border-outline-variant/20">
                      <span className="text-xs font-bold text-on-surface uppercase tracking-wider">Notifications</span>
                      {unreadCount > 0 && (
                        <button 
                          onClick={markAllAsRead}
                          className="text-[10px] font-extrabold text-brand-teal uppercase tracking-wider hover:opacity-80 cursor-pointer"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                    
                    <div className="max-h-[260px] overflow-y-auto pt-1 select-none">
                      {notifications.length === 0 ? (
                        <div className="text-center py-8 text-on-surface-variant text-xs italic">
                          No recent notifications
                        </div>
                      ) : (
                        notifications.map(n => {
                          let icon = 'notifications';
                          let iconColor = 'text-brand-purple bg-brand-purple/10';
                          if (n.type === 'budget_warning') {
                            icon = 'warning';
                            iconColor = 'text-brand-coral bg-brand-coral/10';
                          } else if (n.type === 'goal_completed') {
                            icon = 'emoji_events';
                            iconColor = 'text-amber-500 bg-amber-500/10';
                          } else if (n.type === 'expense_added') {
                            icon = 'payments';
                            iconColor = 'text-brand-teal bg-brand-teal/10';
                          }
                          
                          return (
                            <div 
                              key={n.id}
                              onClick={() => {
                                markAsRead(n.id);
                                setShowNotifications(false);
                              }}
                              className={`flex items-start gap-3 px-4 py-2.5 hover:bg-[#f8fafc] cursor-pointer transition-colors duration-150 border-b border-[#f1f5f9] last:border-0 ${!n.read ? 'bg-[#f1f5f9]/40' : ''}`}
                            >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${iconColor}`}>
                                <span className="material-symbols-outlined text-[16px]">{icon}</span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`text-xs text-on-surface leading-normal text-left ${!n.read ? 'font-bold' : 'font-medium'}`}>
                                  {n.message}
                                </p>
                                <p className="text-[9px] text-on-surface-variant/60 font-semibold mt-1 text-left">
                                  {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 px-4 md:px-8 pb-24 md:pb-12 pt-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
