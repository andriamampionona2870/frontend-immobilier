import React, { useState } from 'react';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast'; // ✅ import toast

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyId: number;
  propertyTitle: string;
}

const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose, propertyId, propertyTitle }) => {
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setNotification(null);

    try {
      await api.post('/contacts/', {
        propriete_id: propertyId,
        nom,
        email,
        telephone,
        message,
      });

      // ✅ Afficher toast succès
      toast.success('Message envoyé avec succès ! Le propriétaire sera notifié.');

      setNotification('Message envoyé avec succès !');
      setNom('');
      setEmail('');
      setTelephone('');
      setMessage('');

      setTimeout(onClose, 2000); // fermer modal après 2s
    } catch (err: any) {
      console.error(err.response?.data || err);
      setNotification('Erreur lors de l’envoi du message. Veuillez réessayer.');
      toast.error('Erreur lors de l’envoi du message !');
    } finally {
      setLoading(false);
    }
  };

  const inputClasses =
    'w-full bg-gray-800/70 text-gray-100 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 transition';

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
            <div className="bg-gradient-to-br from-gray-900 via-gray-950 to-blue-950/90 border border-gray-700 rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md relative backdrop-blur-md">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-200 text-3xl font-bold transition"
              >
                &times;
              </button>

              <h2 className="text-2xl font-bold text-yellow-400 mb-3">
                Contacter le propriétaire
              </h2>
              <p className="text-gray-300 mb-6 border-b border-gray-700 pb-2">
                Propriété: <span className="font-semibold text-white">{propertyTitle}</span>
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="Votre Nom Complet"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  required
                  className={inputClasses}
                />
                <input
                  type="email"
                  placeholder="Votre Adresse Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={inputClasses}
                />
                <input
                  type="tel"
                  placeholder="Votre Numéro de Téléphone (optionnel)"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  className={inputClasses}
                />
                <textarea
                  placeholder="Écrire votre message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  className={`${inputClasses} resize-none h-32`}
                />

                {notification && (
                  <div
                    className={`text-center text-sm font-semibold p-2 rounded-lg ${
                      notification.includes('succès')
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {notification}
                  </div>
                )}

                <div className="flex justify-end gap-3 mt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold transition"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50 transition"
                  >
                    {loading ? 'Envoi...' : 'Envoyer'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ContactModal;
