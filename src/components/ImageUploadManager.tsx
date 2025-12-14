import React, { useState, useEffect } from 'react';
import type { ChangeEvent } from 'react';
import api from '../services/api';
import { isAxiosError } from 'axios'; 
import { UploadCloud, Image as ImageIcon, X } from 'lucide-react'; 

interface ImageUploadManagerProps {
    propertyId: number;
    /** Fonction pour rafraîchir la liste des propriétés et fermer la modale après un succès. */
    onUploadSuccess: () => void; 
}

const ImageUploadManager: React.FC<ImageUploadManagerProps> = ({ propertyId, onUploadSuccess }) => {
    // Stocke un tableau de fichiers pour le téléchargement multiple
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]); 
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Effet pour effacer l'erreur si l'utilisateur ajoute de nouveaux fichiers
    useEffect(() => {
        if (selectedFiles.length > 0) {
            setError(null);
        }
    }, [selectedFiles]);

    /**
     * Gère la sélection de fichiers multiples par l'utilisateur.
     * 🎯 Correction : Ajoute les nouveaux fichiers à la liste existante.
     */
    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            const filesArray = Array.from(event.target.files);
            const imageFiles = filesArray.filter(file => file.type.startsWith('image/'));
            
            // 🎯 CONSERVER les fichiers précédents et ajouter les nouveaux
            setSelectedFiles(prevFiles => [...prevFiles, ...imageFiles]);

            if (imageFiles.length !== filesArray.length) {
                setError("Seuls les fichiers image (JPEG, PNG, etc.) sont acceptés. Certains fichiers ont été ignorés lors de cette sélection.");
            }
            
            setSuccess(null);
            
            // Réinitialiser l'input pour pouvoir sélectionner à nouveau des fichiers
            event.target.value = ''; 
        }
    };
    
    /**
     * Supprime une image de la liste de sélection avant le téléchargement.
     */
    const removeFile = (fileToRemove: File) => {
        setSelectedFiles(selectedFiles.filter(file => file !== fileToRemove));
    };

    /**
     * Envoie chaque fichier sélectionné au backend. 
     * Le premier fichier est marqué comme l'aperçu (`est_apercu: true`).
     */
    const handleUpload = async () => {
        if (selectedFiles.length === 0) {
            setError("Veuillez sélectionner au moins un fichier image.");
            return;
        }

        setLoading(true);
        setError(null);
        setSuccess(null);

        // Création d'une promesse d'upload pour chaque fichier
        const uploadPromises = selectedFiles.map(async (file, index) => {
            const formData = new FormData();
            formData.append('propriete', propertyId.toString());
            formData.append('fichier_image', file);
            
            // Logique de l'aperçu : Seul le premier fichier est marqué true
            const estApercu = index === 0;

            formData.append('est_apercu', estApercu ? 'true' : 'false');

            try {
                await api.post('/images/', formData);
            } catch (err) {
                if (isAxiosError(err) && err.response && err.response.data) {
                    console.error(`Erreur d'upload pour ${file.name}:`, err.response.data);
                    throw new Error(`Échec d'upload de ${file.name}. Détails: ${JSON.stringify(err.response.data)}`);
                }
                throw new Error(`Erreur réseau lors de l'upload de ${file.name}.`);
            }
        });

        try {
            // Attendre que tous les téléchargements soient terminés
            await Promise.all(uploadPromises);
            
            const apercuMessage = selectedFiles.length > 1 
                ? `(La première image, "${selectedFiles[0].name}", est définie comme aperçu.)`
                : "";

            setSuccess(`Succès: ${selectedFiles.length} image(s) téléchargée(s) ! ${apercuMessage}`);
            
            setSelectedFiles([]); // Vider la liste
            
            setTimeout(onUploadSuccess, 2000);

        } catch (err) {
            const message = err instanceof Error ? err.message : "Erreur inconnue lors du téléchargement.";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 p-6 bg-white rounded-xl shadow-2xl border border-gray-100">
            <h3 className="text-2xl font-bold text-gray-800 border-b pb-3 mb-4">
                Gestion des Médias pour la Propriété #{propertyId}
            </h3>
            
            {/* Messages de statut */}
            {success && <div className="p-3 bg-green-100 text-green-700 rounded-lg font-medium">{success}</div>}
            {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg font-medium">{error}</div>}

            {/* Zone de sélection de fichier stylisée */}
            <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-blue-400 bg-blue-50/50 rounded-lg cursor-pointer hover:bg-blue-50 transition duration-200">
                <UploadCloud className="w-8 h-8 text-blue-500 mb-2" />
                <p className="text-lg font-semibold text-gray-700">Cliquez ou glissez-déposez des images</p>
                <p className="text-sm text-gray-500">Formats supportés: JPEG, PNG, WEBP</p>
                
                {/* Champ de fichier caché */}
                <input 
                    type="file" 
                    accept="image/*"
                    multiple // Permet la sélection multiple dans l'explorateur
                    onChange={handleFileChange} 
                    className="hidden"
                    disabled={loading}
                />
            </label>
            
            {/* Aperçu et liste des fichiers sélectionnés */}
            {selectedFiles.length > 0 && (
                <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50 max-h-64 overflow-y-auto">
                    <p className="font-bold text-gray-700 mb-3">
                        {selectedFiles.length} Fichier(s) prêt(s) à être téléchargé(s) :
                    </p>
                    <div className="space-y-2">
                        {selectedFiles.map((file, index) => (
                            <div 
                                key={file.name + file.size} // Clé plus robuste
                                className={`flex items-center justify-between p-3 rounded-md border text-sm transition 
                                    ${index === 0 ? 'bg-yellow-100 border-yellow-400 font-semibold' : 'bg-white border-gray-300'}`}
                            >
                                <div className="flex items-center truncate">
                                    <ImageIcon className="w-4 h-4 mr-2 text-gray-500" />
                                    {file.name} 
                                    {index === 0 && <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-yellow-500 text-black">Aperçu</span>}
                                </div>
                                <button
                                    onClick={() => removeFile(file)}
                                    className="p-1 text-gray-500 hover:text-red-600 transition"
                                    aria-label={`Retirer ${file.name}`}
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Bouton de téléchargement principal */}
            <button
                onClick={handleUpload}
                disabled={selectedFiles.length === 0 || loading}
                className={`flex items-center justify-center w-full py-3 rounded-lg font-semibold text-lg transition duration-300
                    ${selectedFiles.length === 0 || loading 
                        ? 'bg-gray-400 text-gray-600 cursor-not-allowed' 
                        : 'bg-green-600 text-white hover:bg-green-700 shadow-md hover:shadow-lg'
                    }`}
            >
                {loading 
                    ? `Téléchargement en cours (${selectedFiles.length} fichiers)...` 
                    : `Télécharger ${selectedFiles.length > 0 ? selectedFiles.length : ''} image(s) et définir la première comme Aperçu`}
            </button>
        </div>
    );
};

export default ImageUploadManager;