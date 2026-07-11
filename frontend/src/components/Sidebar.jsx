import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Home, 
  Terminal, 
  FileText, 
  Route, 
  LogOut, 
  Menu, 
  X,
  Sparkles
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Mock Interview', path: '/interview', icon: Terminal },
    { name: 'Resume Analyzer', path: '/resume', icon: FileText },
    { name: 'Roadmap Generator', path: '/roadmap', icon: Route },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 hover:text-brand-400 focus:outline-none"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Backdrop for Mobile */}
      {isOpen && (
        <div 
          onClick={toggleSidebar}
          className="lg:hidden fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm"
        />
      )}

      {/* Sidebar Panel */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-40 w-64 glass-panel border-r border-slate-800/80
        flex flex-col justify-between p-6 transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:h-screen
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div>
          {/* Brand Logo */}
          <div className="flex items-center gap-3 px-2 py-4 mb-8">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 shadow-glow">
              <Sparkles className="text-white" size={20} />
            </div>
            <div>
              <h1 className="font-extrabold text-lg text-white leading-tight">Career Copilot</h1>
              <span className="text-[10px] text-brand-400 font-bold uppercase tracking-wider">AI Platform</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200
                    ${isActive 
                      ? 'bg-gradient-to-r from-brand-600/20 to-indigo-600/10 border-l-4 border-brand-500 text-brand-400 shadow-glow' 
                      : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-100 border-l-4 border-transparent'
                    }
                  `}
                >
                  <Icon size={18} />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer Panel */}
        <div className="border-t border-slate-800/80 pt-4 mt-auto">
          {/* User Widget */}
          {user && (
            <div className="flex items-center gap-3 px-2 py-2 mb-4">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-inner uppercase">
                {(user.username || 'U').charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-white truncate">{user.username || 'User'}</p>
                <p className="text-[10px] text-slate-500 truncate">{user.email || ''}</p>
              </div>
            </div>
          )}

          {/* Log Out Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 font-medium text-sm transition-all duration-200"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
