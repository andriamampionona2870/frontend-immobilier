import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

interface VideoItem {
  id: number;
  url: string;
  title?: string; // Optionnel, si tu veux un titre spécifique par vidéo
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  videos: VideoItem[];
  propertyTitle: string;
}

const VideoModal: React.FC<Props> = ({ isOpen, onClose, videos, propertyTitle }) => {
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  useEffect(() => {
    if (isOpen) setCurrentVideoIndex(0);
  }, [isOpen]);

  if (!videos || videos.length === 0) return null;

  const currentVideo = videos[currentVideoIndex];
  const totalVideos = videos.length;

  const nextVideo = () => {
    const newIndex = (currentVideoIndex + 1) % totalVideos;
    setCurrentVideoIndex(newIndex);
    toast(`Lecture vidéo ${newIndex + 1} / ${totalVideos}`, { icon: '🎬' });
  };

  const prevVideo = () => {
    const newIndex = (currentVideoIndex - 1 + totalVideos) % totalVideos;
    setCurrentVideoIndex(newIndex);
    toast(`Lecture vidéo ${newIndex + 1} / ${totalVideos}`, { icon: '🎬' });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Fond flou sombre */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="bg-gradient-to-br from-gray-900 via-gray-950 to-blue-950/90 border border-gray-700 rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-4xl relative flex flex-col items-center backdrop-blur-md">
              
              {/* Bouton fermer */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-200 text-3xl font-bold transition"
              >
                &times;
              </button>

              <h2 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-4 text-center">
                {propertyTitle}
              </h2>

              {/* Indicateur de position */}
              {totalVideos > 1 && (
                <div className="absolute top-8 left-8 bg-black bg-opacity-70 text-white text-sm font-bold px-4 py-1 rounded-full shadow-lg z-10">
                  Vidéo {currentVideoIndex + 1} / {totalVideos}
                </div>
              )}

              {/* Lecteur vidéo */}
              <div className="relative w-full flex justify-center items-center">
                <video
                  controls
                  autoPlay
                  src={currentVideo.url}
                  key={currentVideo.url}
                  className="w-full h-auto max-h-[70vh] rounded-xl shadow-lg mb-4"
                >
                  <source src={currentVideo.url} type="video/mp4" />
                  Votre navigateur ne supporte pas la vidéo.
                </video>

                {/* Navigation entre vidéos */}
                {totalVideos > 1 && (
                  <>
                    <button
                      onClick={prevVideo}
                      className="absolute left-0 top-1/2 transform -translate-y-1/2 p-3 bg-black bg-opacity-70 text-white rounded-r-lg hover:bg-opacity-90 transition z-10"
                      aria-label="Vidéo précédente"
                    >
                      <ChevronLeft className="w-8 h-8" />
                    </button>
                    <button
                      onClick={nextVideo}
                      className="absolute right-0 top-1/2 transform -translate-y-1/2 p-3 bg-black bg-opacity-70 text-white rounded-l-lg hover:bg-opacity-90 transition z-10"
                      aria-label="Vidéo suivante"
                    >
                      <ChevronRight className="w-8 h-8" />
                    </button>
                  </>
                )}
              </div>

              {/* Bouton Fermer */}
              <button
                onClick={onClose}
                className="mt-4 px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition text-lg"
              >
                Fermer
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default VideoModal;
