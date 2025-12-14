import React, { useState, useEffect } from "react";
import api from "../services/api";
import { Search, MapPin, DollarSign, User, Mail, Send } from "lucide-react";
import AdminContactModal from "./AdminContactModal";
import { motion, AnimatePresence, type Variants } from "framer-motion";

interface SearchAdAdmin {
  id: number;
  type_bien: string;
  localisation: string;
  prix_min?: number;
  prix_max?: number;
  description: string;
  date_publication: string;
  client_id: number;
  client_name: string;
  client_email: string;
}

const formatPrice = (price?: number | null) => {
  if (price === undefined || price === null) return "N/A";
  return Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "MGA",
    maximumFractionDigits: 0,
  }).format(price);
};

const ClientSearchAds: React.FC = () => {
  const [clientAds, setClientAds] = useState<SearchAdAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [selectedAd, setSelectedAd] = useState<SearchAdAdmin | null>(null);
  const [activeAdId, setActiveAdId] = useState<number | null>(null);

  const [searchLocation, setSearchLocation] = useState("");
  const [searchType, setSearchType] = useState("");
  const [searchPriceMin, setSearchPriceMin] = useState<number | "">("");
  const [searchPriceMax, setSearchPriceMax] = useState<number | "">("");

  const fetchAllClientAds = async () => {
    setLoading(true);
    try {
      const res = await api.get("/annonces-recherche/");
      setClientAds(res.data);
      setError(null);
    } catch {
      setError("Impossible de récupérer les annonces de recherche clients.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAllClientAds(); }, []);
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(null), 5000);
    return () => clearTimeout(timer);
  }, [notification]);

  const handleContact = (ad: SearchAdAdmin) => {
    if (ad.client_email) {
      setSelectedAd(ad);
      setActiveAdId(ad.id);
    } else {
      setNotification({ message: `Email du client ${ad.client_name} non disponible.`, type: "error" });
    }
  };

  const handleModalSuccess = (msg: string) => {
    setNotification({ message: msg, type: "success" });
    setSelectedAd(null);
    setActiveAdId(null);
  };

  const handleModalError = (msg: string) => {
    setNotification({ message: msg, type: "error" });
    setSelectedAd(null);
    setActiveAdId(null);
  };

  const handleSearch = () => fetchAllClientAds();

  const filteredAds = clientAds.filter(
    (ad) =>
      (!searchLocation || ad.localisation.toLowerCase().includes(searchLocation.toLowerCase())) &&
      (!searchType || ad.type_bien.toLowerCase().includes(searchType.toLowerCase())) &&
      (!searchPriceMin || (ad.prix_min && ad.prix_min >= Number(searchPriceMin))) &&
      (!searchPriceMax || (ad.prix_max && ad.prix_max <= Number(searchPriceMax)))
  );

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: (i: number) => ({ opacity: 1, y: 0, scale: 1, transition: { delay: i * 0.08, duration: 0.4 } }),
    exit: { opacity: 0, y: 30, scale: 0.95, transition: { duration: 0.3 } },
  };

  if (loading)
    return <div className="text-center p-8 text-xl font-semibold text-yellow-500">Chargement des recherches clients...</div>;
  if (error)
    return <div className="text-center p-8 text-red-500">{error}</div>;

  return (
    <div className="min-h-[calc(100vh-6rem)] px-4 pt-6 pb-10 relative">

      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`p-3 mb-6 rounded-xl text-center font-semibold shadow-md ${
              notification.type === "success" ? "bg-emerald-500" : "bg-red-500"
            } text-white`}
          >
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fond principal */}
      <div className="bg-gray-50 rounded-3xl p-6 md:p-10 shadow-2xl border border-yellow-200/40">

        {/* Filtres */}
        <div className="flex flex-wrap gap-3 mb-6 p-4 rounded-2xl shadow-inner border border-yellow-200/40 bg-white">
          <input
            type="text"
            placeholder="Localisation"
            className="flex-1 p-2 rounded-xl border border-yellow-300 bg-white text-gray-900 focus:ring-2 focus:ring-yellow-400 outline-none"
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
          />
          <input
            type="text"
            placeholder="Type de bien"
            className="flex-1 p-2 rounded-xl border border-yellow-300 bg-white text-gray-900 focus:ring-2 focus:ring-yellow-400 outline-none"
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
          />
          <input
            type="number"
            placeholder="Budget min"
            className="w-32 p-2 rounded-xl border border-yellow-300 bg-white text-gray-900 focus:ring-2 focus:ring-yellow-400 outline-none"
            value={searchPriceMin}
            onChange={(e) => setSearchPriceMin(e.target.value === "" ? "" : Number(e.target.value))}
          />
          <input
            type="number"
            placeholder="Budget max"
            className="w-32 p-2 rounded-xl border border-yellow-300 bg-white text-gray-900 focus:ring-2 focus:ring-yellow-400 outline-none"
            value={searchPriceMax}
            onChange={(e) => setSearchPriceMax(e.target.value === "" ? "" : Number(e.target.value))}
          />
          <button
            onClick={handleSearch}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold rounded-xl shadow transition-all"
          >
            <Search className="w-5 h-5" /> Rechercher
          </button>
        </div>

        {filteredAds.length === 0 ? (
          <div className="text-center mt-10 p-10 bg-white rounded-2xl shadow-inner border border-yellow-200/40">
            <p className="text-gray-900 text-lg">
              Aucune demande correspondant aux critères. 🕵️
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredAds.map((ad, i) => (
                <motion.div
                  key={ad.id}
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  custom={i}
                  whileHover={{
                    scale: 1.03,
                    y: -5,
                    boxShadow: "0 10px 20px rgba(254,202,21,0.25)"
                  }}
                  onClick={() => setActiveAdId(ad.id)}
                  className={`group relative bg-white rounded-2xl border border-yellow-200/20 p-6 flex flex-col justify-between shadow-sm transition-all duration-300 ${
                    activeAdId === ad.id ? "ring-1 ring-yellow-400" : ""
                  }`}
                >
                  <div className="space-y-2">
                    <h4 className="text-xl font-bold text-yellow-500 border-b border-yellow-300 pb-1">
                      {ad.type_bien}
                    </h4>
                    <p className="text-gray-700 text-sm flex items-center">
                      <User className="w-4 h-4 mr-2 text-yellow-400" /> {ad.client_name}
                    </p>
                    <p className="text-gray-500 text-sm flex items-center truncate">
                      <Mail className="w-4 h-4 mr-2 text-yellow-400" /> {ad.client_email || "Non fourni"}
                    </p>
                    <p className="text-gray-700 text-sm flex items-center mt-2">
                      <MapPin className="w-4 h-4 mr-2 text-yellow-400" /> {ad.localisation}
                    </p>
                    <p className="text-green-600 font-semibold mt-2 flex items-center">
                      <DollarSign className="w-5 h-5 mr-2" /> {formatPrice(ad.prix_min)} - {formatPrice(ad.prix_max)}
                    </p>
                    <p className="text-gray-600 text-sm mt-2 line-clamp-3">{ad.description}</p>
                    <p className="text-gray-400 text-xs mt-1">
                      Publié le: {new Date(ad.date_publication).toLocaleDateString("fr-FR")}
                    </p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-yellow-300">
                    <button
                      onClick={() => handleContact(ad)}
                      className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-bold transition text-base shadow-lg ${
                        ad.client_email
                          ? "font-bold text-yellow-900 hover:bg-yellow-500 hover:text-black shadow-yellow-500/50"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
                      }`}
                      disabled={!ad.client_email}
                    >
                      <Send className="w-5 h-5" /> Contacter
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {selectedAd && (
          <AdminContactModal
            ad={selectedAd}
            onClose={() => setSelectedAd(null)}
            onSuccess={handleModalSuccess}
            onError={handleModalError}
          />
        )}
      </div>
    </div>
  );
};

export default ClientSearchAds;
