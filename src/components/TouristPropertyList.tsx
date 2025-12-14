// src/components/TouristPropertyList.tsx
import React, { useState, useEffect } from 'react';
import { Search, VideoIcon, Tag, FileText, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import Modal from 'react-modal';

import ImageCarousel from './ImageCarousel';
import VideoModal from './VideoModal';
import ContactModal from './ContactModal';
import MySearchAds from './MySearchAds';

import type { Property, VideoItem } from '../types';

Modal.setAppElement('#root');

const formatPrice = (price: number) =>
  Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MGA', maximumFractionDigits: 0 }).format(price);

const containerVariants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const cardVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.995 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: 'easeOut' } },
  hover: { scale: 1.02, transition: { duration: 0.18 } }
};

const TouristPropertyListContent: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<{ id: number; titre: string } | null>(null);

  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [selectedVideosData, setSelectedVideosData] = useState<{ titre: string; videos: VideoItem[] } | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState<'nom' | 'prix' | 'localisation'>('nom');

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const response = await api.get('/proprietes/');
      setProperties(response.data.filter((p: Property) => !p.est_vendue));
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Échec de la récupération des propriétés.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProperties(); }, []);

  const openContactModal = (property: Property) => {
    setSelectedProperty({ id: property.id, titre: property.titre });
    setContactModalOpen(true);
  };

  const openVideoModal = (property: Property) => {
    if (!property.videos_urls || property.videos_urls.length === 0) return;
    setSelectedVideosData({ titre: property.titre, videos: property.videos_urls });
    setVideoModalOpen(true);
  };

  // Tri par date (les plus récentes d'abord) + filtrage
  const filteredProperties = properties
    .sort((a, b) => new Date(b.date_publication).getTime() - new Date(a.date_publication).getTime())
    .filter((prop) => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      switch (searchType) {
        case 'nom': return prop.titre.toLowerCase().includes(term);
        case 'prix': return prop.prix.toString().includes(term);
        case 'localisation': return prop.localisation.toLowerCase().includes(term);
        default: return true;
      }
    });

  if (loading) return <div className="text-center p-6 text-xl font-semibold text-amber-500">Chargement des propriétés...</div>;
  if (error) return <div className="text-center p-6 text-red-600 bg-amber-50 rounded-lg mx-auto max-w-lg">Erreur: {error}</div>;

  return (
    <>
      {/* Recherche & entête */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 p-4 bg-amber-50/90 rounded-xl shadow-md border border-amber-200">
        <h2 className="text-2xl font-extrabold text-amber-700 border-l-4 border-amber-400 pl-3 py-1 mb-4 md:mb-0">Propriétés Touristiques</h2>
        <div className="flex items-center bg-amber-50 rounded-lg overflow-hidden shadow-md">
          <select value={searchType} onChange={(e) => setSearchType(e.target.value as 'nom' | 'prix' | 'localisation')} className="px-3 py-2 text-sm border-r border-amber-200 outline-none bg-amber-50 text-gray-700 font-semibold appearance-none">
            <option value="nom">Titre</option>
            <option value="prix">Prix</option>
            <option value="localisation">Loc.</option>
          </select>
          <input type="text" placeholder="Rechercher..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="px-4 py-2 text-sm text-gray-700 outline-none w-56 bg-amber-50 focus:ring-2 focus:ring-amber-400 transition-colors" />
          <button className="bg-amber-400 text-white px-3 py-2 hover:bg-amber-500 transition" aria-label="Lancer la recherche"><Search className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Grille */}
      {filteredProperties.length > 0 ? (
        <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredProperties.map((property: Property) => (
              <motion.article key={property.id} variants={cardVariants} initial="hidden" animate="show" whileHover="hover" className="bg-amber-50/80 backdrop-blur-md text-gray-800 rounded-xl overflow-hidden flex flex-col border border-amber-200 shadow-md hover:shadow-amber-300/40 transition-transform transform hover:-translate-y-1">
                <div className="relative w-full h-44">
                  <ImageCarousel images={property.images_urls || []} title={property.titre} />
                  <span className="absolute top-3 left-3 bg-amber-400 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm z-20">{property.localisation}</span>
                </div>
                <div className="p-4 flex flex-col flex-grow">
                  <h3 className="text-xl font-extrabold mb-1 truncate">{property.titre}</h3>
                  <div className="flex items-center gap-2"><Tag className="w-4 h-4 text-amber-600" /><p className="font-black text-2xl text-amber-700">{formatPrice(property.prix)}</p></div>
                  <div className="mt-2 flex items-start gap-2"><FileText className="w-4 h-4 text-gray-600 mt-1" /><p className="text-gray-700 text-sm line-clamp-2">{property.description}</p></div>
                  <div className="mt-3 flex items-center gap-2 text-xs text-gray-600"><UserIcon className="w-4 h-4 text-amber-600" /><span>Publié par : <strong className="text-amber-700 ml-1">{property.admin_name}</strong></span></div>
                  <div className="flex space-x-3 mt-4 pt-4 border-t border-amber-200">
                    <button onClick={() => openVideoModal(property)} className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg font-bold text-xs transition-all shadow-md ${property.videos_urls && property.videos_urls.length > 0 ? 'bg-amber-400 hover:bg-amber-500 text-white' : 'bg-amber-50/50 text-gray-400 cursor-not-allowed opacity-70'}`} disabled={!property.videos_urls || property.videos_urls.length === 0}><VideoIcon className="w-4 h-4 mr-2" /> Vidéo ({property.videos_urls?.length || 0})</button>
                    <button onClick={() => openContactModal(property)} className="flex-1 flex items-center justify-center bg-amber-300 hover:bg-amber-400 text-gray-900 px-3 py-2 rounded-lg font-bold transition-all text-xs shadow-md">Contacter</button>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="text-center mt-20 p-10 bg-amber-50/80 text-gray-700 rounded-xl shadow-inner shadow-amber-200/50">
          <p className="text-gray-600 text-lg font-semibold">Aucune propriété ne correspond à votre recherche.</p>
        </div>
      )}

      {selectedProperty && <ContactModal isOpen={contactModalOpen} onClose={() => setContactModalOpen(false)} propertyId={selectedProperty.id} propertyTitle={selectedProperty.titre} />}
      {selectedVideosData && <VideoModal isOpen={videoModalOpen} onClose={() => setVideoModalOpen(false)} videos={selectedVideosData.videos} propertyTitle={selectedVideosData.titre} />}
    </>
  );
};

const TouristPropertyList: React.FC = () => {
  const [view, setView] = useState<'properties' | 'myAds'>('properties');

  return (
    <div className="p-4 md:p-8 bg-gradient-to-b from-amber-50 to-amber-100 min-h-screen">
      <div className="flex space-x-4 mb-8">
        <button onClick={() => setView('properties')} className={`px-5 py-2 rounded-full font-bold transition duration-300 shadow-md ${view === 'properties' ? 'bg-amber-400 text-white shadow-amber-300/40' : 'bg-amber-50/80 text-gray-800 hover:bg-amber-100'}`}>Annonces disponibles</button>
        <button onClick={() => setView('myAds')} className={`px-5 py-2 rounded-full font-bold transition duration-300 shadow-md ${view === 'myAds' ? 'bg-amber-400 text-white shadow-amber-300/40' : 'bg-amber-50/80 text-gray-800 hover:bg-amber-100'}`}>Mes annonces</button>
      </div>
      {view === 'properties' ? <TouristPropertyListContent /> : <MySearchAds />}
    </div>
  );
};

export default TouristPropertyList;
