// src/AdminDashboard.tsx
import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Home, List, LogOut } from 'lucide-react';

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const location = useLocation();

  const navItems = [
    { name: 'Tableau de bord', path: '/admin', icon: LayoutDashboard },
    { name: 'Liste des annonces', path: '/admin/properties', icon: Home },
    { name: 'Liste de contacts', path: '/admin/contacts', icon: List },
  ];

  const NavLinkItem: React.FC<{ to: string; icon: React.ElementType; children: React.ReactNode }> = ({
    to,
    icon: Icon,
    children,
  }) => {
    const isActive = location.pathname === to || (to !== '/admin' && location.pathname.startsWith(to));
    const baseClasses =
      'flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 ease-in-out text-sm';
    const activeClasses = 'bg-gray-700 text-yellow-400 font-bold shadow-lg';
    const inactiveClasses = 'text-gray-300 font-medium hover:bg-gray-600 hover:text-yellow-300';
    return (
      <Link to={to} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
        <Icon className="w-5 h-5" />
        <span>{children}</span>
      </Link>
    );
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-900">
      {/* Barre de navigation horizontale (sombre) */}
      <header className="w-full bg-gray-800 shadow-md px-8 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-yellow-400 drop-shadow-md">
          IMMO-PLATEFORME
        </h1>

        {/* Navigation principale */}
        <nav className="flex items-center space-x-4">
          {navItems.map((item) => (
            <NavLinkItem key={item.path} to={item.path} icon={item.icon}>
              {item.name}
            </NavLinkItem>
          ))}
        </nav>

        {/* Bouton de déconnexion */}
        <button
          onClick={onLogout}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold shadow-md transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Déconnexion</span>
        </button>
      </header>

      {/* Contenu principal (clair) */}
      <main className="flex-1 p-8 md:p-10 overflow-y-auto bg-gray-50">
        <Outlet />
      </main>

      {/* Footer doré doux */}
      <footer className="w-full bg-yellow-500 text-gray-900 py-2 shadow-inner">
        <div className="overflow-hidden relative">
          <p className="font-semibold text-center whitespace-nowrap animate-marquee">
            © 2025 IMMO-PLATEFORME - Tous droits réservés
          </p>
        </div>
      </footer>
    </div>
  );
};

export default AdminDashboard;
