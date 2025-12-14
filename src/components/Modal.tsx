import React from 'react';
import type { ReactNode } from 'react'; 

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Contrôle la taille du contenu de la modale. 'lg' est très large (par défaut), 'md' est moyen, 'sm' est petit. */
  size?: 'lg' | 'md' | 'sm'; 
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'lg' }) => {
  if (!isOpen) return null;

  // Détermination de la classe de largeur en fonction de la taille demandée
  let sizeClass = 'max-w-7xl'; // Taille par défaut (large)

  if (size === 'md') {
    sizeClass = 'max-w-2xl'; // Taille moyenne (pour la gestion des images)
  } else if (size === 'sm') {
    sizeClass = 'max-w-md'; // Petite taille (pour la confirmation de suppression)
  } 

  return (
    // ⚡ AJOUT DU FLOU : 'backdrop-blur-sm'
    <div 
        className="fixed inset-0 z-[1000] flex items-center justify-center  bg-opacity-50 backdrop-blur-sm" 
        onClick={onClose} 
    >
      {/* Conteneur du contenu de la modale */}
      <div 
        className={`bg-white rounded-xl shadow-2xl overflow-hidden w-full h-auto max-h-[90vh] ${sizeClass}`}
        onClick={(e) => e.stopPropagation()} 
      >
        {/* En-tête de la modale */}
        <div className="p-4 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="text-xl font-bold text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900 text-2xl font-semibold">
            &times;
          </button>
        </div>

        {/* Corps de la modale */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-65px)]">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;