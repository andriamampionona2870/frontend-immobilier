import React, { useState } from "react";
import PropertyList from "./PropertyList";
import ClientSearchAds from "./ClientSearchAds";
import PropertyForm from "./PropertyForm";
import { Home, Users, Settings, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Property } from "../types";

const AdminPropertyNav: React.FC = () => {
  const [view, setView] = useState<"myProperties" | "clientAds">("myProperties");
  const [modalOpen, setModalOpen] = useState(false);
  const [propertyToEdit, setPropertyToEdit] = useState<Property | undefined>();

  const navItems = [
    { key: "myProperties", label: "Mes Annonces", icon: Home },
    { key: "clientAds", label: "Demandes Clients", icon: Users },
  ] as const;

  const handleAddProperty = () => {
    setPropertyToEdit(undefined);
    setModalOpen(true);
  };

  const handleEditProperty = (property: Property) => {
    setPropertyToEdit(property);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
      {/* NAVBAR */}
   <motion.header
  initial={{ y: -40, opacity: 0 }}
  animate={{ y: 0, opacity: 1 }}
  transition={{ duration: 0.6 }}
  className="w-full px-8 py-5 flex items-center justify-between bg-gray-50 text-black shadow-lg border-b border-gray-200"
>
  {/* Logo */}
  <div className="flex items-center gap-8">
    <div className="p-2 rounded-lg bg-yellow-500/20 border border-yellow-400/40 text-yellow-400">
      🏠
    </div>

    {/* Navigation */}
    <nav className="flex gap-6">
      {navItems.map(({ key, label, icon: Icon }) => {
        const active = view === key;
        return (
          <motion.button
            key={key}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setView(key)}
            className={`relative px-5 py-2 text-sm font-semibold flex items-center gap-2 rounded-xl transition ${
              active
                ? "text-yellow-500"
                : "text-black hover:text-yellow-500"
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}

            {active && (
              <motion.div
                layoutId="activeNav"
                className="absolute inset-0 bg-yellow-500/10 border border-yellow-500/40 rounded-xl"
                transition={{ duration: 0.28 }}
              />
            )}
          </motion.button>
        );
      })}
    </nav>
  </div>

  <div className="flex items-center gap-6">
    <Settings className="w-5 h-5 text-gray-600 hover:text-yellow-500 cursor-pointer transition" />
    <div className="flex items-center gap-2 px-3 py-2 text-sm rounded-xl border border-gray-300 bg-gray-100 shadow">
      <User className="w-5 h-5 text-yellow-500" />
      <span className="font-semibold text-black">Admin</span>
    </div>
  </div>
</motion.header>


      {/* CONTENT */}
      <main className="flex-1 p-10 overflow-y-auto">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          {view === "myProperties" ? (
            <>
              <button
                onClick={handleAddProperty}
                className="mb-5 px-6 py-3 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-black font-bold shadow-md"
              >
                Publier Nouvelle Annonce
              </button>

              <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200">
                <PropertyList darkMode={false} onEdit={handleEditProperty} />
              </div>
            </>
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200">
              <ClientSearchAds darkMode={false} />
            </div>
          )}
        </motion.div>
      </main>

      {/* MODAL PROPERTY FORM */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl relative border border-gray-200">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 bg-gray-900 text-white w-8 h-8 rounded-full hover:bg-yellow-500 transition"
            >
              ✕
            </button>

            <PropertyForm
              propertyToEdit={propertyToEdit}
              onSuccess={() => setModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPropertyNav;
