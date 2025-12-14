// src/App.tsx
import React, { useState, useEffect, createContext, useContext, useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate, Outlet } from 'react-router-dom';
import api from './services/api.ts';
import './index.css';
import toast, { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { CheckCircle, LogOut } from 'lucide-react';

// COMPOSANTS
import RegistrationForm from './RegistrationForm.tsx';
import AdminDashboard from './AdminDashboard.tsx';
import TouristDashboard from './TouristDashboard.tsx';
import ListeContact from './components/ListeContact';
import Accueil from './components/Accueil';
import TouristPropertyList from './components/TouristPropertyList.tsx';
import TouristAccueil from './components/TouristAccueil.tsx';
import AdminPropertyNav from './components/AdminPropertyNav.tsx';
import TouristContactList from './components/TouristContactList.tsx';
import axios from 'axios';
import Home from './components/Home.tsx';
import "./styles/animations.css";
import Layout from "./components/Layout";

// -----------------------------------------------------------
// INTERFACES
// -----------------------------------------------------------
interface AuthToken {
  access: string;
  refresh: string;
}

interface User {
  id?: number;
  email?: string;
  firstName?: string;
  username: string;
  role: string;
}

// -----------------------------------------------------------
// CONTEXTE D'AUTHENTIFICATION
// -----------------------------------------------------------
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setIsAuthenticated: (isAuth: boolean) => void;
  isLoading: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans un AuthProvider');
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // ✅ Toast déconnexion
  const showLogoutToast = () => {
    toast.custom(
      (t) => (
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -40 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border border-red-500 bg-red-600/95 text-white min-w-[340px]"
        >
          <LogOut className="w-6 h-6 text-white" />
          <span className="text-base font-medium">Déconnexion réussie 👋</span>
        </motion.div>
      ),
      { duration: 3000 }
    );
  };

  const logout = useCallback(() => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
    showLogoutToast();
    navigate('/', { replace: true });
  }, [navigate]);

  useEffect(() => {
    const tokenString = localStorage.getItem('authToken');
    if (!tokenString) {
      setIsLoading(false);
      return;
    }

    const fetchCurrentUser = async () => {
      try {
        const userResponse = await api.get<User>('/utilisateurs/me/');
        const userData = userResponse.data;
        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem('user', JSON.stringify(userData));
      } catch (error) {
        console.error("Erreur de session persistante. Déconnexion.", error);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    fetchCurrentUser();
  }, [logout]);

  const contextValue = useMemo(
    () => ({ user, isAuthenticated, setUser, setIsAuthenticated, isLoading, logout }),
    [user, isAuthenticated, isLoading, logout]
  );

  if (isLoading)
    return <div className="flex justify-center items-center h-screen text-2xl text-blue-500">Chargement...</div>;

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

// -----------------------------------------------------------
// ROUTE PRIVÉE
// -----------------------------------------------------------
interface PrivateRouteProps {
  allowedRoles?: string[];
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ allowedRoles }) => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (allowedRoles && user && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;

  return <Outlet />;
};

// -----------------------------------------------------------
// PAGE DE CONNEXION
// -----------------------------------------------------------
const AuthComponent: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showRegistration, setShowRegistration] = useState(false);
  const { setUser, setIsAuthenticated } = useAuth();
  const navigate = useNavigate();

  // ✅ Toast connexion
  // const showWelcomeToast = (username: string) => {
  //   toast.custom(
  //     (t) => (
  //       <motion.div
  //         initial={{ opacity: 0, y: -60 }}
  //         animate={{ opacity: 1, y: 0 }}
  //         exit={{ opacity: 0, y: -60 }}
  //         transition={{ duration: 0.4, ease: 'easeOut' }}
  //         className="flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border border-green-500 bg-green-600/95 text-white min-w-[340px]"
  //       >
  //         <CheckCircle className="w-6 h-6 text-white" />
  //         <span className="text-base font-medium">
  //           Bienvenue, {username} 🎉
  //         </span>
  //       </motion.div>
  //     ),
  //     { duration: 3500 }
  //   );
  // };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setError(null);

  try {
    // 🔥 Étape 1 : vider tout cache avant d'ajouter le nouveau token
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');

    // Étape 2 : Obtenir les tokens
    const response = await api.post('/token/', { username, password });
    const tokenData: AuthToken = response.data;
    localStorage.setItem('authToken', JSON.stringify(tokenData));

    // Étape 3 : Charger l'utilisateur connecté (avec le NOUVEAU token)
    const userResponse = await axios.get('http://127.0.0.1:8000/api/utilisateurs/me/', {
      headers: { Authorization: `Bearer ${tokenData.access}` },
    });

    const userData = userResponse.data;
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('user', JSON.stringify(userData));
    console.log("Rôle de l'utilisateur après connexion :", userData.role);

    // Étape 4 : Redirection selon rôle
    if (userData.role === 'admin_proprietaire') navigate('/admin', { replace: true });
    else if (userData.role === 'acheteur_touriste') navigate('/tourist', { replace: true });
  } catch (err) {
    console.error('Erreur de connexion :', err);
    setError("Nom d'utilisateur ou mot de passe incorrect.");
  }
};

  const handleRegistrationSuccess = () => setShowRegistration(false);

  return (
    <div className="text-white space-y-6">
    {showRegistration ? (
      <RegistrationForm
        onSuccess={handleRegistrationSuccess}
        onLoginClick={() => setShowRegistration(false)}
      />
    ) : (
      <>
        <h2 className="text-3xl font-bold text-center mb-6 text-yellow-400">
          Connexion
        </h2>

        {error && (
          <div className="p-3 bg-red-800/50 text-red-300 border border-red-700 rounded-lg text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Nom d'utilisateur</label>
            <input
              type="text"
              className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-yellow-500"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Mot de passe</label>
            <input
              type="password"
              className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 focus:ring-2 focus:ring-yellow-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-2 rounded-lg transition"
          >
            Se connecter
          </button>
        </form>

        <div className="text-center text-gray-300 mt-4">
          Pas encore de compte ?{" "}
          <button
            onClick={() => setShowRegistration(true)}
            className="text-yellow-400 hover:text-yellow-300"
          >
            S'inscrire
          </button>
        </div>
      </>
    )}
  </div>
);
  
};

// -----------------------------------------------------------
// ROUTES
// -----------------------------------------------------------
const RouteWrapper: React.FC = () => {
  const { logout } = useAuth();

  return (
    <Routes>
    {/* 🏠 Page d'accueil */}
    <Route path="/" element={<Home />} />

    {/* 🔐 Page de connexion */}
    <Route path="/login" element={<AuthComponent />} />

    {/* --- Espace ADMIN --- */}
    <Route element={<PrivateRoute allowedRoles={["admin_proprietaire"]} />}>
      <Route path="/admin" element={<AdminDashboard onLogout={logout} />}>
        <Route index element={<Accueil />} />
        <Route path="properties" element={<AdminPropertyNav />} />
        <Route path="contacts" element={<ListeContact />} />
      </Route>
    </Route>

    {/* --- Espace TOURISTE --- */}
    <Route element={<PrivateRoute allowedRoles={["acheteur_touriste"]} />}>
      <Route path="/tourist" element={<TouristDashboard onLogout={logout} />}>
        <Route index element={<TouristAccueil />} />
        <Route path="properties" element={<TouristPropertyList />} />
        <Route path="contact" element={<TouristContactList />} />
      </Route>
    </Route>

    {/* Redirection si mauvaise URL */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
  );
};

// -----------------------------------------------------------
// 🧠 COMPOSANT PRINCIPAL
// -----------------------------------------------------------
function App() {
  return (
    // ✅ Le Router englobe le AuthProvider (important pour useNavigate dans AuthContext)
    <Router>
      <AuthProvider>
        <Layout>
          <RouteWrapper />
        </Layout>

        {/* 🔔 Toaster global */}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#111827",
              color: "#F9FAFB",
              borderRadius: "12px",
              padding: "14px 18px",
              boxShadow: "0 6px 30px rgba(0,0,0,0.45)",
              fontSize: "1.05rem",
            },
          }}
        />
      </AuthProvider>
    </Router>
  );
}

export default App;
