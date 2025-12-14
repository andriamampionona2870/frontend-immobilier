// src/components/ListeContacts.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  Mail,
  MailOpen,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
} from "lucide-react";
import api from "../services/api";
import toast from "react-hot-toast";

interface Contact {
  id: number;
  sujet: string;
  message: string;
  date_envoi: string;
  est_lu: boolean;
  admin_nom?: string;
  admin_email?: string;
}

const ListeContacts: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get("/api/tourist/contacts/");
      setContacts(
        response.data.sort(
          (a: Contact, b: Contact) =>
            new Date(b.date_envoi).getTime() - new Date(a.date_envoi).getTime()
        )
      );
    } catch {
      toast.error("Erreur lors du chargement des messages");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const selectedContact =
    selectedIndex !== null ? contacts[selectedIndex] : null;

  const handleDelete = async (id: number) => {
    if (!window.confirm("Supprimer ce message ?")) return;
    try {
      await api.delete(`/api/tourist/contacts/${id}/`);
      setContacts((prev) => prev.filter((c) => c.id !== id));
      toast.success("Message supprimé ✅");
      setSelectedIndex(null);
    } catch {
      toast.error("Erreur lors de la suppression du message");
    }
  };

  const toggleLu = async (contact: Contact) => {
    try {
      await api.patch(`/api/tourist/contacts/${contact.id}/`, {
        est_lu: !contact.est_lu,
      });
      setContacts((prev) =>
        prev.map((c) =>
          c.id === contact.id ? { ...c, est_lu: !contact.est_lu } : c
        )
      );
      toast.success(
        `Message marqué ${!contact.est_lu ? "lu" : "non lu"} ✅`
      );
    } catch {
      toast.error("Impossible de changer l'état du message");
    }
  };

  const nextMessage = () => {
    if (selectedIndex !== null && selectedIndex < contacts.length - 1)
      setSelectedIndex(selectedIndex + 1);
  };

  const prevMessage = () => {
    if (selectedIndex !== null && selectedIndex > 0)
      setSelectedIndex(selectedIndex - 1);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchContacts();
    setRefreshing(false);
    toast.success("Liste actualisée 🔄");
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  if (loading)
    return (
      <div className="flex justify-center items-center h-60 text-gray-700 text-lg font-semibold">
        <RotateCw className="w-6 h-6 animate-spin text-amber-400 mr-2" />
        Chargement des messages...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-10">
      <div className="grid grid-cols-3 gap-6 h-[80vh]">
        {/* Partie gauche : liste des messages */}
        <div className="col-span-1 bg-white rounded-2xl p-4 shadow-xl overflow-y-auto flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Mail className="w-5 h-5" /> Messages
            </h2>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="text-sm bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold px-3 py-1 rounded-full transition disabled:opacity-50"
            >
              {refreshing ? "..." : "↻"}
            </button>
          </div>

          {contacts.length === 0 ? (
            <div className="text-gray-500 text-center py-10 border-2 border-dashed border-gray-300 rounded-xl">
              Aucun message
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {contacts.map((contact, index) => (
                <button
                  key={contact.id}
                  onClick={() => setSelectedIndex(index)}
                  className={`w-full text-left p-4 rounded-2xl transition flex flex-col gap-1 relative shadow-md hover:shadow-lg ${
                    index === selectedIndex
                      ? "bg-yellow-500 text-gray-900 shadow-lg"
                      : contact.est_lu
                      ? "bg-white text-gray-900 hover:bg-gray-50"
                      : "bg-yellow-100 text-gray-900 border-l-4 border-yellow-400 hover:bg-yellow-200"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {contact.est_lu ? (
                      <MailOpen className="w-5 h-5 text-green-500" />
                    ) : (
                      <Mail className="w-5 h-5 text-yellow-500" />
                    )}
                    <span className="truncate font-semibold">{contact.sujet}</span>
                  </div>
                  <span className="text-sm truncate text-gray-700">
                    {contact.admin_nom || "Admin"} —{" "}
                    {contact.admin_email || "Email non disponible"}
                  </span>
                  {!contact.est_lu && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 text-xs font-bold text-gray-900 bg-yellow-400 rounded-full shadow">
                      Non lu
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Partie droite : Détails du message */}
        <div className="col-span-2 bg-white rounded-2xl shadow-lg p-6 flex flex-col justify-between h-full text-gray-900">
          {selectedContact ? (
            <>
              <div className="mb-6">
                {/* Info expéditeur */}
                <div className="mb-4 border-b border-gray-300 pb-3 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-semibold">Expéditeur :</p>
                    <p className="text-gray-800 text-sm">{selectedContact.admin_nom || "Non disponible"}</p>
                    <p className="text-sm font-semibold mt-1">Email :</p>
                    <a
                      href={`mailto:${selectedContact.admin_email}`}
                      className="text-gray-800 hover:underline"
                    >
                      {selectedContact.admin_email || "Non disponible"}
                    </a>
                  </div>
                  <button
                    onClick={() => toggleLu(selectedContact)}
                    className={`px-3 py-1 text-sm rounded-full font-semibold transition
                      ${selectedContact.est_lu 
                        ? "bg-gray-200 text-gray-800 hover:bg-gray-300" 
                        : "bg-yellow-500 text-gray-900 hover:bg-yellow-600"}`}
                  >
                    {selectedContact.est_lu ? "Marquer non lu" : "Marquer lu"}
                  </button>
                </div>

                {/* Sujet et message */}
                <h3 className="text-2xl font-bold mb-2">{selectedContact.sujet}</h3>
                <p className="whitespace-pre-line mb-4">{selectedContact.message}</p>
                <span className="text-sm text-gray-500 italic">
                  Envoyé le {formatDate(selectedContact.date_envoi)}
                </span>
              </div>

              {/* Boutons actions */}
              <div className="flex justify-between items-center mt-auto">
                <button
                  onClick={prevMessage}
                  disabled={selectedIndex === 0}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-800 rounded-xl hover:bg-gray-300 disabled:opacity-50 transition"
                >
                  <ChevronLeft className="w-4 h-4" /> Précédent
                </button>

                <button
                  onClick={() => handleDelete(selectedContact.id)}
                  className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition"
                >
                  <Trash2 className="w-4 h-4" /> Supprimer
                </button>

                <button
                  onClick={nextMessage}
                  disabled={selectedIndex === contacts.length - 1}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-200 text-gray-800 rounded-xl hover:bg-gray-300 disabled:opacity-50 transition"
                >
                  Suivant <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500 text-lg font-semibold">
              Sélectionnez un message à afficher 📩
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ListeContacts;
