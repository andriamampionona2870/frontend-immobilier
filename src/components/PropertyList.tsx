import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Edit, Trash2, Camera, Video as VideoIcon,
  MapPin, Maximize, FileText, DollarSign
} from 'lucide-react';
import api from '../services/api';
import Modal from './Modal';
import PropertyForm from './PropertyForm';
import ImageUploadManager from './ImageUploadManager';
import VideoUploadManager from './VideoUploadManager';

interface ImageItem { id: number; url: string; }
interface Property {
  id: number;
  titre: string;
  description?: string;
  localisation?: string;
  prix?: number;
  surface?: number | null;
  images_urls?: ImageItem[];
  image?: string | null;
  est_vendue?: boolean;
}

const PropertyList: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const [isImageManagerOpen, setIsImageManagerOpen] = useState(false);
  const [imageManagerPropertyId, setImageManagerPropertyId] = useState<number | null>(null);

  const [isVideoManagerOpen, setIsVideoManagerOpen] = useState(false);
  const [videoManagerPropertyId, setVideoManagerPropertyId] = useState<number | null>(null);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const res = await api.get('/proprietes');
      setProperties(res.data);
      setError(null);
    } catch {
      setError('Impossible de récupérer les propriétés.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { fetchProperties(); }, []);

  const formatSurface = (surface?: number | null) =>
    !surface || surface <= 0 ? '—' : surface >= 10000 ? `${(surface / 10000).toFixed(2)} ha` : `${surface} m²`;

  const formatPrix = (prix?: number) =>
    prix == null ? '—' : Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MGA', maximumFractionDigits: 0 }).format(prix);

  const openEdit = (p: Property) => { setEditingProperty(p); setIsFormOpen(true); };
  const openImageManager = (id: number) => { setImageManagerPropertyId(id); setIsImageManagerOpen(true); };
  const openVideoManager = (id: number) => { setVideoManagerPropertyId(id); setIsVideoManagerOpen(true); };
  const handleFormSuccess = () => { setIsFormOpen(false); fetchProperties(); };

  if (loading)
    return <div className="text-center p-6 text-gray-400">Chargement des propriétés...</div>;
  if (error)
    return <div className="text-center p-6 text-red-500">{error}</div>;

  return (
    <div className="px-4 pb-8 bg-gray-50 rounded-2xl min-h-screen">

      {/* Grille */}
      <AnimatePresence>
        <motion.div
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {properties.map((p, i) => {
            const mainImg = p.image || p.images_urls?.[0]?.url || '/placeholder.jpg';
            return (
              <motion.article
                key={p.id}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ scale: 1.03, boxShadow: '0 10px 20px rgba(254, 202, 21, 0.2)' }}
                transition={{ delay: i * 0.04, duration: 0.35 }}
                className={`bg-white border rounded-xl overflow-hidden shadow-sm flex flex-col transition h-full ${
                  p.est_vendue ? 'border-red-400' : 'border-green-400'
                }`}
              >
                {/* Image */}
                <div className="relative h-44 overflow-hidden group">
                  <img
                    src={mainImg}
                    alt={p.titre}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <span
                    className={`absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded-full ${
                      p.est_vendue ? 'bg-red-600' : 'bg-emerald-600'
                    } text-white shadow`}
                  >
                    {p.est_vendue ? 'Vendue' : 'Disponible'}
                  </span>

                  {/* Actions */}
                  <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition">
                    <button onClick={() => openImageManager(p.id)} className="bg-purple-600 hover:bg-purple-700 p-1.5 rounded-md">
                      <Camera className="w-3.5 h-3.5 text-white" />
                    </button>
                    <button onClick={() => openVideoManager(p.id)} className="bg-green-600 hover:bg-green-700 p-1.5 rounded-md">
                      <VideoIcon className="w-3.5 h-3.5 text-white" />
                    </button>
                    <button onClick={() => openEdit(p)} className="bg-blue-600 hover:bg-blue-700 p-1.5 rounded-md">
                      <Edit className="w-3.5 h-3.5 text-white" />
                    </button>
                    <button onClick={() => setConfirmDelete(p.id)} className="bg-red-600 hover:bg-red-700 p-1.5 rounded-md">
                      <Trash2 className="w-3.5 h-3.5 text-white" />
                    </button>
                  </div>
                </div>

                {/* Infos */}
                <div className="p-4 flex flex-col text-sm flex-grow">
                  <h3 className="text-lg font-semibold text-yellow-500 mb-1 truncate">{p.titre}</h3>
                  <div className="flex items-center text-gray-500 gap-1 mb-1">
                    <MapPin className="w-4 h-4 text-yellow-500" /> {p.localisation || '—'}
                  </div>
                  <div className="flex items-center text-gray-500 gap-1 mb-1">
                    <Maximize className="w-4 h-4 text-yellow-500" /> {formatSurface(p.surface)}
                  </div>
                  <div className="flex items-center text-gray-700 font-medium gap-1">
                    <DollarSign className="w-4 h-4 text-yellow-500" /> {formatPrix(p.prix)}
                  </div>
                  <p className="text-gray-600 mt-2 line-clamp-2 flex gap-1">
                    <FileText className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                    {p.description || 'Aucune description'}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Modals */}
      <Modal isOpen={!!isFormOpen} onClose={() => setIsFormOpen(false)} title={editingProperty ? 'Modifier' : 'Ajouter'} size="lg">
        <PropertyForm propertyToEdit={editingProperty || undefined} onSuccess={handleFormSuccess} onCancel={() => setIsFormOpen(false)} />
      </Modal>

      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Confirmer la suppression" size="sm">
        <div className="text-gray-900 p-4">
          <p className="mb-4 text-center">Supprimer cette annonce ?</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={async () => {
                if (!confirmDelete) return;
                await api.delete(`/proprietes/${confirmDelete}/`);
                setProperties(prev => prev.filter(p => p.id !== confirmDelete));
                setConfirmDelete(null);
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold"
            >
              Oui
            </button>
            <button
              onClick={() => setConfirmDelete(null)}
              className="bg-gray-300 hover:bg-gray-400 text-black px-4 py-2 rounded-lg font-semibold"
            >
              Non
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isImageManagerOpen} onClose={() => setIsImageManagerOpen(false)} title="Images" size="lg">
        {imageManagerPropertyId && <ImageUploadManager propertyId={imageManagerPropertyId} onUploadSuccess={fetchProperties} />}
      </Modal>

      <Modal isOpen={isVideoManagerOpen} onClose={() => setIsVideoManagerOpen(false)} title="Vidéos" size="lg">
        {videoManagerPropertyId && <VideoUploadManager propertyId={videoManagerPropertyId} onUploadSuccess={fetchProperties} />}
      </Modal>
    </div>
  );
};

export default PropertyList;
