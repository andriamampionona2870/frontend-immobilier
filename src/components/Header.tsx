import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [showHeader, setShowHeader] = useState(false);

  // Animation d'apparition subtile
  useEffect(() => {
    const timer = setTimeout(() => setShowHeader(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <header className={`fixed top-0 left-0 w-full bg-[#1B1B1B]/95 backdrop-blur-md shadow-lg z-50 border-b border-[#D4AF37]/40 transition-all duration-700 ${showHeader ? 'translate-y-0 opacity-100' : '-translate-y-10 opacity-0'}`}>
      <div className="max-w-6xl mx-auto flex items-center justify-between py-3 px-6">

        {/* LOGO */}
        <Link to="/" className="flex items-center gap-2">
          <img src="/logo.png" className="h-14" alt="Logo" />
          <span className="text-[#D4AF37] text-xl font-semibold tracking-wide transition hover:drop-shadow-[0_0_10px_#D4AF37] hover:scale-105">
            IMMO-Plateforme
          </span>
        </Link>

        {/* NAV Desktop */}
        <nav className="hidden md:flex gap-8 text-[#D4AF37] font-medium">
          <Link className="hover:text-white transition hover:drop-shadow-[0_0_8px_#D4AF37] hover:scale-105" to="/">Accueil</Link>
        </nav>

        {/* Bouton Connexion (Desktop) */}
        <Link
          to="/login"
          className="hidden md:block bg-[#D4AF37] hover:bg-[#b9922f] text-black font-semibold px-5 py-2 rounded-lg transition hover:drop-shadow-[0_0_12px_#D4AF37] hover:scale-105"
        >
          Se connecter
        </Link>

        {/* Bouton Menu Mobile */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden text-[#D4AF37] text-3xl transition hover:drop-shadow-[0_0_10px_#D4AF37] hover:scale-105"
        >
          ☰
        </button>
      </div>

      {/* MENU MOBILE DÉROULANT */}
      {open && (
        <div className="md:hidden bg-[#1B1B1B] border-t border-[#D4AF37]/40 flex flex-col items-start px-6 py-4 space-y-3 text-[#D4AF37] font-medium animate-fadeDown">
          <Link onClick={() => setOpen(false)} to="/" className="transition hover:drop-shadow-[0_0_8px_#D4AF37] hover:scale-105">Accueil</Link>
          <Link onClick={() => setOpen(false)} to="/proprietes" className="transition hover:drop-shadow-[0_0_8px_#D4AF37] hover:scale-105">Propriétés</Link>
          <Link onClick={() => setOpen(false)} to="/contact" className="transition hover:drop-shadow-[0_0_8px_#D4AF37] hover:scale-105">Contact</Link>
          <Link
            onClick={() => setOpen(false)}
            to="/login"
            className="mt-2 bg-[#D4AF37] hover:bg-[#b9922f] text-black px-4 py-2 rounded-lg w-full text-center transition hover:drop-shadow-[0_0_12px_#D4AF37] hover:scale-105"
          >
            Se connecter
          </Link>
        </div>
      )}

     
    </header>
  );
}