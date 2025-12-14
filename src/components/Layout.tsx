// src/components/Layout.tsx
import { useLocation } from "react-router-dom";
import Header from "./Header";
import Home from "./Home";

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const path = location.pathname;

  // ✅ Détecter les pages où on NE veut PAS afficher le header
  const hideHeader = path.startsWith("/admin") || path.startsWith("/tourist");

  // ✅ Détecter si on est sur la page login
  const isLogin = path === "/login";

  return (
    <div className="relative min-h-screen">

      {/* ✅ Fond : Home flouté uniquement sur /login */}
      <div className={`transition-all duration-300 ${isLogin ? "blur-lg brightness-50" : ""}`}>
        
        {/* ✅ Afficher le header seulement si pas admin/touriste */}
        {!hideHeader && <Header />}

        <main className={`${!hideHeader ? "pt-20" : ""}`}>
          {isLogin ? <Home /> : children}
        </main>
      </div>

      {/* ✅ Fenêtre de connexion par-dessus */}
      {isLogin && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900/90 backdrop-blur-xl border border-yellow-500/60 shadow-2xl rounded-xl p-8 w-full max-w-lg text-white">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
