import { Link } from "react-router-dom";
import Header from "./Header";

export default function Home() {
  return (
    <div
      className="min-h-screen relative text-black"
      style={{
        backgroundImage: "url('/trano.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[3px]"></div>

      <div className="relative z-10">
        <Header />

        <main className="pt-28 px-6 max-w-6xl mx-auto text-center animate-fadeIn">

          <h1 className="text-3xl md:text-4xl font-extrabold text-[#D4AF37] drop-shadow-xl tracking-wide premium-glow">
            Des biens d’exception pour des clients d’exception.
          </h1>

          <p className="text-xl md:text-2xl mt-5 text-gray-100 opacity-95">
            Trouvez ou publiez facilement des propriétés luxueuses.
          </p>

          {/* Cards */}
          <div className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-12 animate-slideUp">

            {/* Card Propriétés */}
            <div className="group">
              <div className="relative overflow-hidden rounded-3xl shadow-[0_0_20px_rgba(212,175,55,0.4)] border border-[#D4AF37]/60 group-hover:scale-105 group-hover:shadow-[0_0_35px_rgba(212,175,55,0.9)] transition-transform duration-500">
                <img
                  src="/maison-vendre.png"
                  className="w-full max-w-xs md:max-w-sm object-cover opacity-90 group-hover:opacity-100 transition"
                  alt="Propriétés de luxe"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
              </div>
              <h3 className="mt-4 text-3xl font-bold text-[#D4AF37] uppercase tracking-wide group-hover:premium-glow transition">
                Propriétés de luxe
              </h3>
            </div>

            {/* Card Terrains */}
            <div className="group">
              <div className="relative overflow-hidden rounded-3xl shadow-[0_0_20px_rgba(212,175,55,0.4)] border border-[#D4AF37]/60 group-hover:scale-105 group-hover:shadow-[0_0_35px_rgba(212,175,55,0.9)] transition-transform duration-500">
                <img
                  src="/terrain-vendre.png"
                  className="w-full max-w-xs md:max-w-sm object-cover opacity-90 group-hover:opacity-100 transition"
                  alt="Terrains exclusifs"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
              </div>
              <h3 className="mt-4 text-3xl font-bold text-[#D4AF37] uppercase tracking-wide group-hover:premium-glow transition">
                Terrains exclusifs
              </h3>
            </div>

          </div>

          {/* CTA Button */}
          <Link
            to="/login"
            className="mt-16 inline-block px-10 py-5 font-extrabold rounded-3xl 
            bg-[#D4AF37] text-black shadow-[0_0_25px_rgba(212,175,55,0.8)]
            hover:shadow-[0_0_35px_rgba(212,175,55,1)]
            hover:scale-105 transition-all duration-300 tracking-wide"
          >
            Espace Membre
          </Link>

        </main>

        <footer className="mt-24 pb-10 text-center text-sm text-gray-200/90">
          © 2025 Immo-Plateforme — Luxe. Confiance. Excellence.
        </footer>

      </div>
    </div>
  );
}
