import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Home, Building2, Phone, Menu, X, Search } from 'lucide-react';
import TouristPropertyList from './components/TouristPropertyList';
import { motion, AnimatePresence } from 'framer-motion';
import api from './services/api';

interface TouristDashboardProps {
  onLogout: () => void;
}

const TouristDashboard: React.FC<TouristDashboardProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [searchType, setSearchType] = useState<'nom' | 'prix' | 'localisation'>('nom');

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim() !== '') {
      navigate(`/tourist/properties?type=${searchType}&q=${encodeURIComponent(searchTerm)}`);
    }
  };

  const navLinks = [
    { to: '/tourist', label: 'Tableau de bord', icon: <Home className="w-4 h-4 text-yellow-400" /> },
    { to: '/tourist/properties', label: 'Liste des annonces', icon: <Building2 className="w-4 h-4 text-yellow-400" /> },
    { to: '/tourist/contact', label: 'Liste des contacts', icon: <Phone className="w-4 h-4 text-yellow-400" /> },
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-900 font-sans">

      {/* Header */}
      <header className="bg-gray-900 text-gray-100 p-4 shadow-md flex justify-between items-center border-b border-gray-800">
        <motion.h1
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-2xl md:text-3xl font-extrabold tracking-wide text-yellow-400"
        >
          🏠 IMMO-PLATEFORME
        </motion.h1>

        {/* Nav + Logout Desktop */}
        <div className="hidden md:flex items-center space-x-4">
          <nav className="flex items-center gap-2">
            {navLinks.map((link, index) => (
              <motion.div
                key={link.to}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={link.to}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-gray-100 transition-colors
                    ${location.pathname === link.to ? 'bg-gray-800 border-b-2 border-yellow-400' : 'hover:bg-gray-800'}`}
                >
                  {link.icon} {link.label}
                </Link>
              </motion.div>
            ))}
          </nav>

          <motion.button
            onClick={handleLogout}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition text-white"
          >
            <LogOut className="w-4 h-4" /> Déconnexion
          </motion.button>
        </div>

        {/* Mobile menu */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 rounded-lg hover:bg-gray-800 transition text-gray-100"
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute top-full left-0 w-full bg-gray-900/95 backdrop-blur-sm flex flex-col items-start p-4 space-y-3 md:hidden shadow-lg z-50 rounded-b-2xl border-t border-gray-800"
            >
              <form onSubmit={handleSearch} className="flex w-full items-center bg-gray-800/70 backdrop-blur-sm rounded-lg overflow-hidden mb-3">
                <select
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value as 'nom' | 'prix' | 'localisation')}
                  className="px-2 py-2 text-sm border-r border-gray-700 outline-none bg-gray-800/50 text-gray-100"
                >
                  <option value="nom">Nom</option>
                  <option value="prix">Prix</option>
                  <option value="localisation">Localisation</option>
                </select>
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="px-3 py-2 text-sm text-gray-100 outline-none flex-1 bg-gray-800/50"
                />
                <button type="submit" className="bg-yellow-500 text-black px-3 py-2 hover:bg-yellow-600 transition">
                  <Search className="w-4 h-4" />
                </button>
              </form>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ staggerChildren: 0.1 }}
                className="flex flex-col w-full gap-2"
              >
                {navLinks.map((link, index) => (
                  <motion.div key={link.to} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}>
                    <Link
                      to={link.to}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg text-gray-100 transition-colors
                        ${location.pathname === link.to ? 'bg-gray-800 border-b-2 border-yellow-400' : 'hover:bg-gray-800'}`}
                    >
                      {link.icon} {link.label}
                    </Link>
                  </motion.div>
                ))}

                <motion.button
                  onClick={handleLogout}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition text-white w-full justify-center"
                >
                  <LogOut className="w-4 h-4" /> Déconnexion
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-y-auto bg-gray-50 text-gray-900">
        {location.pathname === '/tourist/properties' ? <TouristPropertyList /> : <Outlet />}
      </main>

      {/* Footer */}
      <footer className="bg-yellow-700 text-gray-100 p-3 text-center border-t border-yellow-800">
        <p className="text-sm">🌍 Trouvez la propriété de vos rêves. 🔑</p>
      </footer>
    </div>
  );
};

export default TouristDashboard;
