import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Mail, Phone, User, Home, Calendar, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { motion, AnimatePresence } from 'framer-motion';

const MySwal = withReactContent(Swal);

interface Propriete { id: number; titre: string; }
interface Contact {
  id: number;
  nom: string;
  email: string;
  telephone: string;
  message: string;
  date_envoi: string;
  propriete: Propriete | null; 
  acheteur: number | null; 
}

const ContactList: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [activeContactId, setActiveContactId] = useState<number | null>(null);

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch { return dateString; }
  };

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const response = await api.get<Contact[]>('/contacts/');
      setContacts(response.data);
      setError(null);
    } catch (err) {
      console.error(err);
      const status = (err as any).response?.status;
      let msg = "Impossible de charger les contacts.";
      if (status === 403) msg = "Accès refusé (403).";
      else if (status === 401) msg = "Non autorisé (401).";
      setError(msg);
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
    }
  };

  useEffect(() => { fetchContacts(); }, []);

  const handleReadAndDelete = async (contact: Contact) => {
    setActiveContactId(contact.id);
    const title = contact.propriete?.titre ? `Demande pour ${contact.propriete.titre}` : 'Demande de Contact';
    const result = await MySwal.fire({
      title: <span className="text-xl font-bold text-gray-900">{title}</span>,
      html: `
        <div class="text-left p-2">
          <p class="text-black mb-2"><strong>De:</strong> ${contact.nom} (${contact.email})</p>
          ${contact.telephone ? `<p class="text-black mb-2"><strong>Tél:</strong> ${contact.telephone}</p>` : ''}
          <hr class="my-2"/>
          <p class="font-bold text-black mb-1">Message:</p>
          <div class="p-3 bg-gray-100 border border-gray-300 rounded-lg text-black whitespace-pre-wrap">${contact.message}</div>
        </div>
      `,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#FACC15',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Oui, Traiter et Supprimer',
      cancelButtonText: 'Annuler'
    });

    if (!result.isConfirmed) {
      toast("Traitement annulé.");
      setActiveContactId(null);
      return;
    }

    try {
      await api.delete(`/contacts/${contact.id}/`);
      setContacts(prev => prev.filter(c => c.id !== contact.id));
      toast.success("Contact traité et supprimé !");
    } catch {
      toast.error("Échec de la suppression.");
    } finally { setActiveContactId(null); }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64 text-gray-200">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-400 mr-3"></div>
      Chargement des contacts...
    </div>
  );

  if (error) return <div className="text-red-500 text-center p-6 bg-red-100 rounded-xl">{error}</div>;

  return (
    <div className="bg-white rounded-3xl border-2 border-yellow-500/50 min-h-[70vh] p-6 shadow-2xl">
      <h1 className="text-3xl font-extrabold mb-6 border-b border-yellow-400 pb-3 text-yellow-400">
        Demandes de Contact ({contacts.length})
      </h1>

      {contacts.length === 0 ? (
        <p className="text-black text-center p-10">Aucune demande reçue.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-yellow-400">
            <thead className="bg-yellow-100/10 backdrop-blur-sm">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-black"><User className="w-4 h-4 inline mr-1" />Expéditeur</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-black"><Home className="w-4 h-4 inline mr-1" />Propriété</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-black">Message</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-black"><Calendar className="w-4 h-4 inline mr-1" />Date</th>
                <th className="px-6 py-3 text-center text-black">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-yellow-400">
              <AnimatePresence>
                {contacts.map((contact, index) => {
                  const isActive = activeContactId === contact.id;
                  return (
                    <motion.tr
                      key={contact.id}
                      initial={isInitialLoad ? { opacity: 0, y: 20 } : undefined}
                      animate={{ opacity: 1, y: 0, backgroundColor: isActive ? "rgba(250,204,21,0.2)" : "transparent" }}
                      whileHover={{ scale: 1.01, backgroundColor: "rgba(250,204,21,0.1)" }}
                      exit={{ opacity: 0, x: 50 }}
                      transition={{ duration: 0.3, delay: isInitialLoad ? index*0.05 : 0 }}
                      className="transition-all cursor-pointer"
                      onClick={() => setActiveContactId(contact.id)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-black">{contact.nom || `Utilisateur #${contact.acheteur}`}</div>
                        <div className="text-xs text-gray-700 flex items-center mt-1"><Mail className="w-3 h-3 mr-1" /> {contact.email}</div>
                        {contact.telephone && <div className="text-xs text-gray-700 flex items-center mt-1"><Phone className="w-3 h-3 mr-1" /> {contact.telephone}</div>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-yellow-600">{contact.propriete?.titre || <span className="text-gray-500 italic">Contact Général</span>}</td>
                      <td className="px-6 py-4 max-w-xs truncate text-sm text-black">{contact.message}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{formatDate(contact.date_envoi)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => handleReadAndDelete(contact)}
                          className="inline-flex items-center text-yellow-500 hover:text-yellow-400 transition px-3 py-2 rounded-lg border border-yellow-500 bg-yellow-100/20 shadow-md hover:bg-yellow-100/40"
                        >
                          <Trash2 className="w-4 h-4 mr-2" /> Traiter
                        </button>
                      </td>
                    </motion.tr>
                  )
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ContactList;
