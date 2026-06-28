import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-slate-900">
              Mój Blog
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-gray-500 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-medium">
              Blog
            </Link>
            
            {isAuthenticated ? (
              <>
                {user?.role === 'Admin' && (
                  <Link to="/admin" className="text-gray-500 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-medium">
                    Admin
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="bg-slate-900 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-800"
                >
                  Wyloguj
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-500 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-medium">
                  Zaloguj
                </Link>
                <Link to="/register" className="bg-slate-900 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-800">
                  Zarejestruj się
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
