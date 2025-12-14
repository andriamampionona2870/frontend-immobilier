// src/components/VideoUploadManager.tsx

import React, { useState } from 'react';
// Assurez-vous que le chemin d'accès à votre service API est correct
import api from '../services/api'; 

interface VideoUploadManagerProps {
    /** L'ID de la propriété à laquelle la vidéo doit être liée. */
    propertyId: number;
    /** Fonction de rappel à exécuter après un téléchargement réussi (par exemple, pour rafraîchir la liste). */
    onUploadSuccess: () => void; 
}

/**
 * Composant de gestion du téléchargement d'une vidéo.
 * Il est conçu pour être compact, idéal pour une utilisation dans une modale.
 */
const VideoUploadManager: React.FC<VideoUploadManagerProps> = ({ propertyId, onUploadSuccess }) => {
    
    // --- États du composant ---
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    // --- Handlers ---

    /** Gère la sélection d'un fichier par l'utilisateur. */
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setSelectedFile(e.target.files[0]);
            // Réinitialise les messages d'état au changement de fichier
            setError(null);
            setSuccess(null);
        }
    };

    /** Gère l'envoi du fichier vidéo à l'API. */
    const handleUpload = async () => {
        if (!selectedFile) return;

        setLoading(true);
        setError(null);
        setSuccess(null);

        const formData = new FormData();
        // Clé 'propriete' selon le backend Django/DRF
        formData.append('propriete', propertyId.toString());
        formData.append('fichier_video', selectedFile);
        formData.append('titre_video', selectedFile.name); // Utilisation du nom de fichier comme titre

        try {
            await api.post('/videos/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            setSuccess("Vidéo ajoutée avec succès !");
            // Délai d'une seconde pour que l'utilisateur voie le message de succès
            setTimeout(onUploadSuccess, 1000); 
        } catch (err) {
            // Gestion des erreurs de la requête API
            setError("Échec de l'envoi de la vidéo. Veuillez réessayer.");
            console.error("Erreur d'upload :", err);
        } finally {
            setLoading(false);
            // On pourrait laisser selectedFile non nul pour permettre un nouvel essai rapide,
            // mais souvent, on le remet à null : setSelectedFile(null);
        }
    };

    // --- Rendu (JSX) - Utilisation des classes compactes Tailwind ---
    return (
        // Conteneur compact et étroit (max-w-xs)
        <div className="p-2 border rounded-md bg-gray-50 max-w-xs mx-auto"> 
            
            {/* Titre compact */}
            <h3 className="text-sm font-semibold mb-1 text-center">Ajouter une Vidéo</h3>
            
            <input
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                // Styles de l'input compacts
                className="file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-medium file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 w-full mb-1 border-gray-300 rounded-md"
            />
            
            <button
                onClick={handleUpload}
                disabled={!selectedFile || loading}
                // Styles du bouton compacts
                className={`w-full py-1 rounded-md text-white text-sm font-semibold transition ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-orange-500 hover:bg-orange-600'}`}
            >
                {loading ? 'Envoi en cours...' : 'Envoyer la Vidéo'}
            </button>
            
            {/* Affichage des messages de statut (très compacts) */}
            {success && <div className="mt-1 p-1 text-xs bg-green-100 text-green-700 rounded-sm">{success}</div>}
            {error && <div className="mt-1 p-1 text-xs bg-red-100 text-red-700 rounded-sm">{error}</div>}
        </div>
    );
};

export default VideoUploadManager;