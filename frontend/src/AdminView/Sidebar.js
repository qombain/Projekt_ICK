import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  const linkClasses = "px-4 py-2 rounded-md text-sm font-medium transition-colors";
  const activeLinkClasses = "bg-slate-900 text-white";
  const inactiveLinkClasses = "text-gray-500 hover:bg-gray-200 hover:text-slate-900";

  return (
    <aside className="bg-white p-4 rounded-2xl shadow-lg w-full mb-8">
      <nav className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h3 className="text-lg font-bold text-gray-800 mr-4">Panel Administratora</h3>
          <NavLink
            to="/admin/posts"
            className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses}`}
          >
            📄 Posty
          </NavLink>
          <NavLink
            to="/admin/create"
            className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses}`}
          >
            ➕ Dodaj post
          </NavLink>
          <NavLink
            to="/admin/comments"
            className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses}`}
          >
            💬 Komentarze
          </NavLink>
        </div>
      </nav>
    </aside>
  );
}