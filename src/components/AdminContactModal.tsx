import React, { useState } from 'react';
import { Mail, Send, CheckCircle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';

interface AdminContactModalProps {
  ad: {
    id?: number | null;
    client_name: string;
    client_email: string;
    type_bien: string;
    localisation: string;
  };
  onClose: () => void;
}

// Fonction toast stylisée
const showToast = (type: 'success' | 'error', message: string) => {
  toast.custom(
    (t) => (
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        className={`flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border text-base
        ${type === 'success'
          ? 'bg-green-600/95 border-green-400'
          : 'bg-red-600/95 border-red-400'
        }`}
        style={{ minWidth: '320px' }}
      >
        {type === 'success' ? (
          <CheckCircle className="text-white w-6 h-6" />
        ) : (
          <XCircle className="text-white w-6 h-6" />
        )}
        <span className="text-white font-medium">{message}</span>
      </motion.div>
    ),
    { duration: 4000 }
  );
};

const AdminContactModal: React.FC<AdminContactModalProps> = ({ ad, onClose }) => {
  const [subject, setSubject] = useState(`Réponse à votre annonce pour ${ad.type_bien} à ${ad.localisation}`);
  const [body, setBody] = useState(`Cher(ère) ${ad.client_name},

Suite à votre annonce de recherche pour un(e) ${ad.type_bien} dans la zone de ${ad.localisation}, je vous contacte pour vous proposer un bien qui pourrait correspondre à vos critères.

[Insérez les détails de la propriété ici, un lien, ou demandez un entretien téléphonique].

Cordialement,
[Votre Nom/Agence]`);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false); // gestion du message dépliable

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: any = { to_email: ad.client_email, subject, body };
      if (ad.id) payload.contact_id = ad.id;
      const res = await api.post('/contact/admin-to-client/', payload);
      showToast('success', res.data.detail || 'Message envoyé avec succès 🎉');
      onClose();
    } catch (error: any) {
      console.error('Erreur d’envoi :', error.response?.data || error);
      showToast('error', error.response?.data.detail || 'Échec de l’envoi du message ❌');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="bg-white/70 text-gray-900 rounded-2xl shadow-2xl p-4 w-full max-w-sm backdrop-blur-md border border-yellow-200"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
        >
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5 text-yellow-500" /> Contacter {ad.client_name}
          </h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block mb-1 text-sm text-gray-500">Sujet</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full p-2 bg-gray-100 rounded-lg border border-gray-300 focus:border-yellow-500 outline-none"
                placeholder="Ex: Votre demande d’annonce"
                required
              />
            </div>

            <div>
              <label className="block mb-1 text-sm text-gray-500">Message</label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className={`w-full p-2 bg-gray-100 rounded-lg border border-gray-300 focus:border-yellow-500 outline-none transition-all duration-300 ${
                  expanded ? 'h-64' : 'h-32'
                }`}
                rows={10}
                placeholder="Écris ton message ici..."
                required
              />
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="text-sm text-yellow-600 hover:text-yellow-700 font-medium flex items-center justify-center gap-1 mt-1"
              >
                {expanded ? (
                  <>
                    Réduire <ChevronUp className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Afficher plus <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-yellow-500 rounded-lg flex items-center gap-2 hover:bg-yellow-600 transition disabled:opacity-50"
              >
                <Send className="w-4 h-4" /> {loading ? 'Envoi...' : 'Envoyer'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AdminContactModal;
