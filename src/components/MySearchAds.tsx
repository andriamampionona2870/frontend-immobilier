// src/components/MySearchAds.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

interface SearchAd {
  id: number;
  type_bien: string;
  localisation: string;
  prix_min?: number;
  prix_max?: number;
  description: string;
  date_publication: string;
}

const formatPrice = (price: number | undefined | null): string => {
  if (price === undefined || price === null || isNaN(price)) return 'N/A';
  return Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'MGA',
    maximumFractionDigits: 0,
  }).format(price);
};

const MySearchAds: React.FC = () => {
  const [ads, setAds] = useState<SearchAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [typeBien, setTypeBien] = useState('');
  const [localisation, setLocalisation] = useState('');
  const [prixMin, setPrixMin] = useState('');
  const [prixMax, setPrixMax] = useState('');
  const [description, setDescription] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingAd, setEditingAd] = useState<SearchAd | null>(null);

  useEffect(() => {
    document.body.style.overflow = showModal ? 'hidden' : 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [showModal]);

  const resetForm = () => {
    setTypeBien('');
    setLocalisation('');
    setPrixMin('');
    setPrixMax('');
    setDescription('');
    setEditingAd(null);
  };

  const fetchAds = async () => {
    setLoading(true);
    try {
      const response = await api.get('/annonces-recherche/');
      // Tri par date décroissante
      setAds(response.data.sort((a: SearchAd, b: SearchAd) => new Date(b.date_publication).getTime() - new Date(a.date_publication).getTime()));
      setError(null);
    } catch {
      setError('Impossible de récupérer vos annonces.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAds();
  }, []);

  const handleCreateOrUpdateAd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const payload = {
        type_bien: typeBien,
        localisation,
        prix_min: prixMin ? Number(prixMin) : null,
        prix_max: prixMax ? Number(prixMax) : null,
        description,
      };

      if (editingAd) {
        await api.put(`/annonces-recherche/${editingAd.id}/`, payload);
      } else {
        await api.post('/annonces-recherche/', payload);
      }

      resetForm();
      setShowModal(false);
      fetchAds();
    } catch {
      alert('Erreur lors de la sauvegarde.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = (ad: SearchAd) => {
    setEditingAd(ad);
    setTypeBien(ad.type_bien);
    setLocalisation(ad.localisation);
    setPrixMin(ad.prix_min?.toString() || '');
    setPrixMax(ad.prix_max?.toString() || '');
    setDescription(ad.description);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Voulez-vous vraiment supprimer cette annonce ?')) return;
    try {
      await api.delete(`/annonces-recherche/${id}/`);
      setAds(ads.filter((ad) => ad.id !== id));
    } catch {
      alert('Erreur lors de la suppression.');
    }
  };

  if (loading)
    return <div className="text-center p-10 text-amber-500 text-lg font-semibold">Chargement de vos annonces...</div>;

  if (error)
    return <div className="text-center p-8 text-red-600 bg-amber-50 rounded-xl border border-amber-200">{error}</div>;

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 text-gray-800 p-6 md:p-10">
      {/* Header */}
      <motion.div
        className="flex flex-col md:flex-row justify-between items-center mb-10 bg-amber-50/90 border border-amber-200 rounded-xl shadow-md p-6"
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.2 } } }}
      >
        <motion.h1
          className="text-3xl md:text-4xl font-extrabold text-amber-700 tracking-tight drop-shadow-md"
          variants={{ hidden: { opacity: 0, x: -50 }, visible: { opacity: 1, x: 0 } }}
        >
          🏡 Mes Annonces de Recherche
        </motion.h1>

        <motion.button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="mt-5 md:mt-0 bg-amber-400 hover:bg-amber-500 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-md"
          variants={{ hidden: { opacity: 0, x: 50 }, visible: { opacity: 1, x: 0 } }}
        >
          + Nouvelle Demande
        </motion.button>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ y: -80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -80, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-amber-50/95 border border-amber-200 rounded-xl p-6 md:p-8 w-full max-w-lg shadow-2xl backdrop-blur-md relative text-gray-800"
            >
              <button
                onClick={() => { setShowModal(false); resetForm(); }}
                className="absolute top-3 right-4 text-gray-600 hover:text-gray-900 text-3xl transition"
              >
                &times;
              </button>

              <h2 className="text-2xl font-bold text-amber-700 mb-6 border-b border-amber-200 pb-2">
                {editingAd ? 'Modifier l’annonce' : 'Nouvelle annonce'}
              </h2>

              <form onSubmit={handleCreateOrUpdateAd} className="space-y-4">
                <input type="text" placeholder="Type de bien" value={typeBien} onChange={(e) => setTypeBien(e.target.value)} required className="w-full bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl focus:border-amber-400 outline-none" />
                <input type="text" placeholder="Localisation" value={localisation} onChange={(e) => setLocalisation(e.target.value)} required className="w-full bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl focus:border-amber-400 outline-none" />
                <div className="flex gap-3">
                  <input type="number" placeholder="Prix min" value={prixMin} onChange={(e) => setPrixMin(e.target.value)} className="w-full bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl focus:border-amber-400 outline-none" />
                  <input type="number" placeholder="Prix max" value={prixMax} onChange={(e) => setPrixMax(e.target.value)} className="w-full bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl focus:border-amber-400 outline-none" />
                </div>
                <textarea placeholder="Détails de votre recherche" value={description} onChange={(e) => setDescription(e.target.value)} required className="w-full bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl focus:border-amber-400 outline-none resize-none" rows={3} />
                <button type="submit" disabled={submitLoading} className={`w-full mt-4 px-4 py-3 rounded-xl font-semibold text-white ${submitLoading ? 'bg-amber-200' : 'bg-amber-400 hover:bg-amber-500'} transition-all shadow-md`}>
                  {submitLoading ? 'Enregistrement...' : editingAd ? 'Mettre à jour' : 'Créer'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Liste */}
      {ads.length === 0 ? (
        <div className="text-center mt-20 p-10 bg-amber-50/80 rounded-xl shadow-inner shadow-amber-200/50">
          Aucune annonce de recherche pour le moment.
        </div>
      ) : (
        <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}>
          <AnimatePresence>
            {ads.map((ad) => (
              <motion.div key={ad.id} variants={{ hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }} transition={{ duration: 0.5, ease: 'easeOut' }} whileHover={{ scale: 1.02, boxShadow: '0 8px 25px rgba(0,0,0,0.4)' }} className="p-5 bg-amber-50/80 rounded-xl border border-amber-200 flex flex-col justify-between transition duration-300 shadow-md backdrop-blur-md">
                <div>
                  <h3 className="text-xl font-semibold text-amber-700 mb-2 border-b border-amber-200 pb-1">{ad.type_bien}</h3>
                  <p className="text-gray-700 text-sm mb-3 line-clamp-3">{ad.description}</p>
                  <p className="text-gray-600 text-sm">📍 {ad.localisation}</p>
                  <p className="text-amber-700 text-sm font-semibold mt-2">💰 {formatPrice(ad.prix_min)} - {formatPrice(ad.prix_max)}</p>
                  <p className="text-xs text-gray-500 mt-3 border-t border-amber-200 pt-2">Publiée le : {new Date(ad.date_publication).toLocaleDateString('fr-FR')}</p>
                </div>

                <div className="flex gap-3 mt-4">
                  <button onClick={() => handleEdit(ad)} className="flex-1 bg-amber-400 hover:bg-amber-500 text-white px-3 py-2 rounded-lg font-semibold transition">Modifier</button>
                  <button onClick={() => handleDelete(ad.id)} className="flex-1 bg-red-600 hover:bg-red-500 text-white px-3 py-2 rounded-lg font-semibold transition">Supprimer</button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};

export default MySearchAds;
