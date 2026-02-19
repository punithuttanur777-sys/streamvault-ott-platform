import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navLinkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors hidden sm:block ${
    isActive ? 'text-white' : 'text-gray-300 hover:text-white'
  }`;

export default function Navbar({ scrolled }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setShowMenu(false);
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-brand-black/95 backdrop-blur-md shadow-lg' : 'bg-transparent'
      }`}
    >
      <div className="flex items-center justify-between px-4 md:px-8 py-3">
        <div className="flex items-center gap-6">
          <Link to="/browse" className="text-xl md:text-2xl font-bold text-brand-red shrink-0">
            StreamVault
          </Link>
          <div className="flex items-center gap-5">
            <NavLink to="/browse" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/browse/new" className={navLinkClass}>
              New
            </NavLink>
            <NavLink to="/browse/popular" className={navLinkClass}>
              Popular
            </NavLink>
            <NavLink to="/browse/list" className={navLinkClass}>
              List
            </NavLink>
            <NavLink to="/browse/sports" className={navLinkClass}>
              Sports
            </NavLink>
            {user?.role === 'admin' && (
              <NavLink to="/admin/users" className={navLinkClass}>
                Admin
              </NavLink>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400 hidden md:block truncate max-w-[120px]">
            {user?.username}
          </span>
          <div className="relative">
            <button
              onClick={() => setShowMenu((v) => !v)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/10 transition-colors"
              aria-expanded={showMenu}
            >
              <div className="w-8 h-8 rounded-full bg-brand-red flex items-center justify-center text-sm font-semibold">
                {user?.username?.charAt(0).toUpperCase() || '?'}
              </div>
              <svg
                className={`w-4 h-4 transition-transform ${showMenu ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMenu(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 mt-1 w-48 py-2 rounded-lg glass shadow-xl z-50 animate-fade-in">
                  <div className="px-4 py-2 border-b border-white/10">
                    <p className="text-sm font-medium truncate">{user?.username}</p>
                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
