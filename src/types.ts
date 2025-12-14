
export interface ImageItem {
    id: number;
    url: string;
}

export interface VideoItem {
    id: number;
    url: string;
}
// Définition de l'interface Property (essentielle pour l'affichage)
export interface Property {
    id: number;
    titre: string;
    description: string;
    prix: number;
    latitude: number;
    longitude: number;
    localisation: string;
    est_vendue: boolean;
    utilisateur: number; // ID de l'admin
    admin_name: string;
    username: string;
    image_principale_url: string | null; 
    video_url: string | null; 
    surface: number | null; 
    images_urls: ImageItem[];
    videos_urls: VideoItem[]; 
    // Ajoutez d'autres champs de votre modèle Django si nécessaire, ex:
    // image_url?: string;
}

// Interface pour les utilisateurs
export interface User {
    id: number;
    username: string;
    email: string;
    role: 'admin_proprietaire' | 'acheteur_touriste';
}

export type Image = {
    id: number;
    url_image: string;
    est_apercu: boolean;
    propriete: number; // ID de la propriété
}

// Interface pour les tokens d'authentification (pour une utilisation côté client)
export interface AuthToken {
    access: string;
    refresh: string;
}
