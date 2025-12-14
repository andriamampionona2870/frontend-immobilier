// src/RegistrationForm.tsx
import React, { useState } from 'react';
import api from './services/api.ts'; // Assurez-vous que 'api' est votre instance Axios

interface RegistrationFormProps {
    onSuccess: () => void;
    onLoginClick: () => void;
}

const RegistrationForm: React.FC<RegistrationFormProps> = ({ onSuccess, onLoginClick }) => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('acheteur_touriste');
    const [error, setError] = useState<string | null>(null);

    const handleRegistration = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null); // Réinitialiser l'erreur

        try {
            // 💡 Données envoyées au backend
            const userData = {
                username,
                email,
                password,
                role,
            };
            
            console.log("Tentative d'inscription avec les données:", userData);
            
            const response = await api.post('/register/', userData);
            
            // Si le statut est 201 (Created), l'inscription a réussi
            onSuccess(); 
        
        } catch (err: any) {
            console.error('Erreur d\'inscription complète (objet Axios):', err);
            
            let errorMessage = 'Échec de l\'inscription. Veuillez vérifier vos informations.';
            
            // 💡 GESTION ET AFFICHAGE DES ERREURS DÉTAILLÉES DE DJANGO (400 Bad Request)
            if (err.response && err.response.data) {
                const data = err.response.data;
                console.error("Détails de l'erreur de validation (Server data):", data);

                // Priorisation de l'affichage de l'erreur la plus probable dans l'UI
                if (data.email) {
                    errorMessage = `Erreur Email: ${data.email[0]} (Ex: déjà utilisé)`;
                } else if (data.username) {
                    errorMessage = `Erreur Nom d'utilisateur: ${data.username[0]} (Ex: déjà utilisé)`;
                } else if (data.password) {
                     errorMessage = `Erreur Mot de passe: ${data.password[0]} (Ex: mot de passe trop court)`;
                } else if (data.role) {
                     errorMessage = `Erreur Rôle: ${data.role[0]} (Ex: rôle invalide)`;
                } else if (typeof data.detail === 'string') {
                    // Pour les erreurs génériques
                    errorMessage = data.detail;
                } else if (data && Object.keys(data).length > 0) {
                     // Cas où il y a des erreurs sur des champs moins courants
                     errorMessage = "Erreurs multiples de validation. Veuillez consulter la console.";
                }
            } else {
                // Pour les erreurs réseau ou 500
                errorMessage = `Erreur réseau ou serveur. Statut: ${err.response?.status || 'N/A'}`;
            }
            
            setError(errorMessage);
        }
    };

    return (
        <form onSubmit={handleRegistration} className="space-y-4">
            <h2 className="text-3xl font-bold text-center mb-8 text-yellow-400">
                Créer un Compte
            </h2>
            
            {/* 🚨 Affichage de l'erreur */}
            {error && <div className="p-3 bg-red-800/50 text-red-300 border border-red-700 rounded-lg text-sm mb-4">{error}</div>}
            
            {/* Champ Nom d'utilisateur */}
            <div className="form-control">
                <label className="label">
                    <span className="label-text text-gray-300 font-medium">Nom d'utilisateur</span>
                </label>
                <input
                    type="text"
                    placeholder="Ex: JohnDoe"
                    className="input input-bordered w-full bg-gray-700 text-white border-gray-600 focus:border-yellow-500"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
            </div>
            
            {/* Champ Email */}
            <div className="form-control">
                <label className="label">
                    <span className="label-text text-gray-300 font-medium">Email</span>
                </label>
                <input
                    type="email"
                    placeholder="Ex: john.doe@mail.com"
                    className="input input-bordered w-full bg-gray-700 text-white border-gray-600 focus:border-yellow-500"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
            </div>
            
            {/* Champ Mot de passe */}
            <div className="form-control">
                <label className="label">
                    <span className="label-text text-gray-300 font-medium">Mot de passe</span>
                </label>
                <input
                    type="password"
                    placeholder="••••••••"
                    className="input input-bordered w-full bg-gray-700 text-white border-gray-600 focus:border-yellow-500"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
            </div>
            
            {/* Champ Rôle */}
            <div className="form-control">
                <label className="label">
                    <span className="label-text text-gray-300 font-medium">Rôle</span>
                </label>
                <select
                    className="select select-bordered w-full bg-gray-700 text-white border-gray-600 focus:border-yellow-500"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                >
                    <option value="acheteur_touriste">Acheteur/Touriste</option>
                    <option value="admin_proprietaire">Admin/Propriétaire</option>
                </select>
            </div>
            
            {/* Bouton S'inscrire */}
            <div className="form-control pt-4">
                <button 
                    type="submit" 
                    className="btn w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold border-none transition duration-200"
                >
                    S'inscrire
                </button>
            </div>
            
            {/* Bouton Se connecter */}
            <div className="divider text-sm text-gray-500 my-6">DÉJÀ UN COMPTE ?</div>
            <button
                type="button" // Important pour ne pas soumettre le formulaire
                className="btn w-full bg-gray-700 hover:bg-gray-600 text-blue-400 font-bold border-none transition duration-200"
                onClick={onLoginClick}
            >
                Se connecter
            </button>
        </form>
    );
};

export default RegistrationForm;