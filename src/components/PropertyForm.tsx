import React, { useState, useEffect } from 'react';
import api from '../services/api'; // Assurez-vous que le chemin d'accès à l'API est correct
import type { Property } from '../types'; // Assurez-vous que le chemin d'accès au type Property est correct
import { MapContainer, TileLayer, Marker, Polygon, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import * as turf from '@turf/turf'; // 💡 IMPORT ESSENTIEL POUR LE CALCUL DE SURFACE

// === Fix icônes Leaflet pour Vite (nécessaire dans les environnements de build modernes) ===
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl,
    iconRetinaUrl,
    shadowUrl,
});

// --- Interfaces et Types ---

interface PropertyFormProps {
    onSuccess: (action: 'ajout' | 'modification') => void;
    propertyToEdit?: Property;
}

// Liste des Régions de Madagascar (Utilisez votre liste complète)
const MadagascarRegions = [

    { name: "Toute l'île de Madagascar", center: { lat: -18.8792, lng: 47.5079 }, bounds: [[-26.5, 42.0], [-10.0, 52.5]], zoom: 6 },

    { name: "Analamanga", center: { lat: -18.86, lng: 47.56 }, bounds: [[-19.5, 47.0], [-18.0, 48.5]], zoom: 9 },

    { name: "Vakinankaratra", center: { lat: -19.67, lng: 46.99 }, bounds: [[-21.0, 45.5], [-18.5, 48.0]], zoom: 8 },

    { name: "Itasy", center: { lat: -19.03, lng: 46.77 }, bounds: [[-19.5, 46.0], [-18.5, 47.5]], zoom: 9 },

    { name: "Bongolava", center: { lat: -18.77, lng: 46.00 }, bounds: [[-19.5, 45.0], [-18.0, 47.0]], zoom: 8 },

    { name: "Alaotra Mangoro", center: { lat: -17.86, lng: 48.45 }, bounds: [[-18.5, 47.5], [-16.5, 49.5]], zoom: 8 },

    { name: "Atsinanana", center: { lat: -18.50, lng: 49.00 }, bounds: [[-19.5, 48.0], [-17.0, 50.0]], zoom: 8 },

    { name: "Analanjirofo", center: { lat: -16.50, lng: 49.50 }, bounds: [[-17.5, 48.5], [-15.0, 50.5]], zoom: 8 },

    { name: "Sava", center: { lat: -14.42, lng: 49.99 }, bounds: [[-15.5, 49.0], [-13.0, 51.0]], zoom: 9 }, 

    { name: "Diana", center: { lat: -12.78, lng: 49.06 }, bounds: [[-14.0, 48.0], [-11.5, 50.0]], zoom: 9 }, 

    { name: "Sofia", center: { lat: -15.50, lng: 48.00 }, bounds: [[-16.5, 47.0], [-14.0, 49.0]], zoom: 8 },

    { name: "Boeny", center: { lat: -16.00, lng: 45.50 }, bounds: [[-17.5, 44.0], [-15.0, 47.0]], zoom: 8 },

    { name: "Melaky", center: { lat: -18.00, lng: 44.50 }, bounds: [[-19.5, 43.0], [-16.5, 46.0]], zoom: 8 },

    { name: "Betsiboka", center: { lat: -16.90, lng: 46.80 }, bounds: [[-18.5, 45.5], [-15.5, 48.0]], zoom: 8 },

    { name: "Menabe", center: { lat: -20.00, lng: 44.00 }, bounds: [[-21.5, 43.0], [-18.5, 45.5]], zoom: 8 },

    { name: "Atsimo-Andrefana", center: { lat: -23.00, lng: 45.00 }, bounds: [[-25.5, 43.0], [-21.0, 46.5]], zoom: 7 },

    { name: "Androy", center: { lat: -24.80, lng: 45.00 }, bounds: [[-26.0, 44.0], [-23.5, 46.5]], zoom: 9 }, 

    { name: "Anosy", center: { lat: -24.00, lng: 47.00 }, bounds: [[-25.5, 46.0], [-22.5, 48.5]], zoom: 8 },

    { name: "Haute Matsiatra", center: { lat: -21.45, lng: 47.10 }, bounds: [[-22.5, 46.0], [-20.5, 48.0]], zoom: 8 },

    { name: "Amoron'i Mania", center: { lat: -20.60, lng: 46.60 }, bounds: [[-21.5, 45.5], [-19.5, 47.5]], zoom: 8 },

    { name: "Ihorombe", center: { lat: -22.50, lng: 46.20 }, bounds: [[-23.5, 45.0], [-21.5, 47.5]], zoom: 8 },

    { name: "Vatovavy", center: { lat: -20.00, lng: 47.80 }, bounds: [[-21.5, 47.0], [-18.5, 49.0]], zoom: 8 },

    { name: "Fitovinany", center: { lat: -21.50, lng: 47.50 }, bounds: [[-23.0, 46.5], [-20.0, 48.5]], zoom: 8 },

];

const MadagascarCenter = MadagascarRegions[0].center;
const MadagascarBounds: L.LatLngBoundsLiteral = MadagascarRegions[0].bounds as L.LatLngBoundsLiteral; 

// --- Contrôleurs de Carte (Composants React-Leaflet) ---

interface RegionControllerProps { selectedRegionName: string; }

// Centre la carte sur la région sélectionnée
const RegionMapController: React.FC<RegionControllerProps> = ({ selectedRegionName }) => {
    const map = useMap();
    useEffect(() => {
        const region = MadagascarRegions.find(r => r.name === selectedRegionName);
        if (region && region.bounds) {
            map.fitBounds(region.bounds as L.LatLngBoundsLiteral, { 
                padding: [20, 20],
                maxZoom: region.zoom
            });
        }
    }, [selectedRegionName, map]);
    return null;
}

// Affiche un masque pour mettre en évidence la région sélectionnée
const RegionMask: React.FC<RegionControllerProps> = ({ selectedRegionName }) => {
    const region = MadagascarRegions.find(r => r.name === selectedRegionName);
    if (!region || !region.bounds || selectedRegionName === "Toute l'île de Madagascar") return null;
    const worldBounds: L.LatLngLiteral[] = [[90, 180], [90, -180], [-90, -180], [-90, 180]];
    const regionHole = [
        [region.bounds[0][0], region.bounds[0][1]], [region.bounds[0][0], region.bounds[1][1]],
        [region.bounds[1][0], region.bounds[1][1]], [region.bounds[1][0], region.bounds[0][1]]
    ];
    const inversePolygon: L.LatLngLiteral[][] = [worldBounds, regionHole as L.LatLngLiteral[]];
    return (
        <Polygon 
            positions={inversePolygon as any} 
            pathOptions={{ color: 'transparent', fillColor: '#000000', fillOpacity: 0.35, interactive: false }} 
        />
    );
};

interface MapEditControllerProps {
    propertyToEdit: Property | undefined;
    polygonCoords: [number, number][];
}

// Centre la carte sur la propriété en cours d'édition
const MapEditController: React.FC<MapEditControllerProps> = ({ propertyToEdit, polygonCoords }) => {
    const map = useMap();
    useEffect(() => {
        if (propertyToEdit) {
            if (polygonCoords.length > 0) {
                const bounds = L.polygon(polygonCoords).getBounds();
                map.fitBounds(bounds, { padding: [50, 50] }); 
            } else if (propertyToEdit.latitude && propertyToEdit.longitude) {
                const lat = parseFloat(propertyToEdit.latitude.toString());
                const lng = parseFloat(propertyToEdit.longitude.toString());
                if (!isNaN(lat) && !isNaN(lng)) {
                    map.setView([lat, lng], 16); 
                }
            }
        }
    }, [propertyToEdit, polygonCoords, map]);
    return null;
};

// Corrige les problèmes de redimensionnement de la carte Leaflet
const MapSizeFixer: React.FC = () => {
    const map = useMap();
    useEffect(() => {
        const timer = setTimeout(() => {
            map.invalidateSize();
        }, 100); 
        return () => clearTimeout(timer); 
    }, [map]); 
    return null;
}

// --- Composant Principal PropertyForm ---

const PropertyForm: React.FC<PropertyFormProps> = ({ onSuccess, propertyToEdit }) => {
    const [formData, setFormData] = useState({
        titre: '',
        description: '',
        prix: '',
        localisation: '',
        latitude: '',
        longitude: '',
        surface: '', // 💡 État pour la superficie (m²) - envoyée à l'API
        estVendue: false,
    });
    
    const [selectedRegion, setSelectedRegion] = useState(MadagascarRegions[0].name); 
    const [polygonCoords, setPolygonCoords] = useState<[number, number][]>([]);
    const [isDrawingModeActive, setIsDrawingModeActive] = useState(false);
    const [terrainSurface, setTerrainSurface] = useState<number | null>(null); // État pour l'affichage formaté
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Charger données si modification
    useEffect(() => {
        if (propertyToEdit) {
            setFormData({
                titre: propertyToEdit.titre,
                description: propertyToEdit.description,
                prix: propertyToEdit.prix.toString(),
                localisation: propertyToEdit.localisation,
                latitude: propertyToEdit.latitude.toString(),
                longitude: propertyToEdit.longitude.toString(),
                surface: propertyToEdit.surface ? propertyToEdit.surface.toString() : '', // Charger surface
                estVendue: propertyToEdit.est_vendue,
            });
            setSelectedRegion(
                MadagascarRegions.find(r => r.name === propertyToEdit.localisation_region)?.name || MadagascarRegions[0].name
            );
            
            if (propertyToEdit.polygone && propertyToEdit.polygone.length > 0) {
                const coords = propertyToEdit.polygone as [number, number][];
                setPolygonCoords(coords);
                
                // Calculer la surface initiale pour l'affichage en mode édition
                if (propertyToEdit.surface) {
                    setTerrainSurface(propertyToEdit.surface);
                } else if (coords.length >= 3) {
                    try {
                        const turfPolygon = turf.polygon([[
                            ...coords.map(c => [c[1], c[0]]), 
                            [coords[0][1], coords[0][0]]
                        ]]);
                        setTerrainSurface(turf.area(turfPolygon));
                    } catch (e) {
                        setTerrainSurface(null);
                    }
                } else {
                    setTerrainSurface(null);
                }
            } else {
                setPolygonCoords([]); 
                setTerrainSurface(null);
            }
        }
    }, [propertyToEdit]);

    // Géolocalisation initiale
    useEffect(() => {
        if ("geolocation" in navigator && !propertyToEdit) { 
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
                    setFormData(prev => ({
                        ...prev,
                        latitude: coords[0].toString(),
                        longitude: coords[1].toString(),
                    }));
                },
                (err) => {
                    console.error("Erreur géolocalisation:", err);
                },
                { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
            );
        }
    }, [propertyToEdit]); 

    // Gère les changements des champs de formulaire
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
        }));
    };

    // Gérer le changement de région
    const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedRegion(e.target.value);
        handleResetPolygon(); 
        setIsDrawingModeActive(false); 
    };

    // Réinitialiser le polygone, les coordonnées ET la surface
    const handleResetPolygon = () => {
        setPolygonCoords([]);
        setTerrainSurface(null); 
        setFormData(prev => ({
            ...prev,
            latitude: '',
            longitude: '',
            surface: '' // Réinitialisation de la surface du formulaire
        }));
        setIsDrawingModeActive(false);
    };
    
    // Activer/Désactiver le mode dessin
    const handleToggleDrawing = () => {
        if (isDrawingModeActive) { 
            handleResetPolygon(); 
        }
        setIsDrawingModeActive(!isDrawingModeActive);
    };

    // Marqueur de localisation et Logique de calcul de surface
    const LocationMarker = () => {
        useMapEvents({
            click(e) {
                if (isDrawingModeActive) { 
                    const { lat, lng } = e.latlng;
                    
                    // Mettre à jour les coordonnées du dernier point cliqué pour le marqueur
                    setFormData(prev => ({
                        ...prev,
                        latitude: lat.toString(),
                        longitude: lng.toString()
                    }));
                    
                    setPolygonCoords(prev => {
                        const newCoords = [...prev, [lat, lng]] as [number, number][];

                        if (newCoords.length >= 3) {
                            // 1. Calculer la surface avec Turf.js
                            // Turf exige des coordonnées dans l'ordre [longitude, latitude]
                            const turfPolygon = turf.polygon([[
                                ...newCoords.map(c => [c[1], c[0]]), 
                                [newCoords[0][1], newCoords[0][0]] // Fermer le polygone
                            ]]);
                            
                            const calculatedAreaMeters = turf.area(turfPolygon); 
                            
                            // 2. Mettre à jour l'état d'affichage ET l'état du formulaire
                            setTerrainSurface(calculatedAreaMeters);
                            setFormData(prev => ({
                                ...prev,
                                // Enregistrer la surface formatée (2 décimales) comme chaîne
                                surface: calculatedAreaMeters.toFixed(2) 
                            }));

                        } else {
                            // Moins de 3 points = pas de polygone/surface
                            setTerrainSurface(null);
                            setFormData(prev => ({
                                ...prev,
                                surface: '' 
                            }));
                        }

                        return newCoords;
                    });
                }
            }
        });

        return (
            <>
                {/* Affiche le dernier marqueur de la propriété */}
                {formData.latitude && formData.longitude && (
                    <Marker position={[parseFloat(formData.latitude), parseFloat(formData.longitude)]} />
                )}
                {/* Affiche le polygone en cours de traçage */}
                {polygonCoords.length >= 3 && (
                    <Polygon positions={polygonCoords} pathOptions={{ color: 'blue' }} />
                )}
            </>
        );
    };
    
    // Soumission du formulaire
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const dataToSend = {
            ...formData,
            prix: parseFloat(formData.prix),
            latitude: parseFloat(formData.latitude),
            longitude: parseFloat(formData.longitude),
            est_vendue: formData.estVendue,
            polygone: polygonCoords,
            localisation_region: selectedRegion, 
            // 💡 CONVERSION de la surface en nombre ou NULL pour l'API
            surface: formData.surface ? parseFloat(formData.surface) : null,
        };

        // Validation minimale
        if (!dataToSend.latitude || !dataToSend.longitude) {
            setError("Veuillez cliquer sur la carte pour définir les coordonnées de la propriété.");
            setLoading(false);
            return;
        }

        try {
            if (propertyToEdit) {
                await api.patch(`/proprietes/${propertyToEdit.id}/`, dataToSend);
                onSuccess('modification');
            } else {
                await api.post('/proprietes/', dataToSend);
                onSuccess('ajout');
            }
            // Réinitialisation après succès
            handleResetPolygon();
            setFormData({
                titre: '', description: '', prix: '', localisation: '',
                latitude: '', longitude: '', estVendue: false, surface: '',
            });
        } catch (err) {
            console.error(err);
            setError("Échec de l'opération. Vérifiez les champs et la connexion au serveur.");
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="flex w-full h-[80vh] border border-gray-700 rounded-xl overflow-hidden shadow-2xl"> 
            
            {/* Carte à gauche : 2/3 de la largeur */}
            <div className="w-2/3 h-full bg-gray-900 relative"> 
                
                {/* CONTRÔLES DE CARTE : Positionnés en haut à droite */}
                <div className="absolute top-4 right-4 z-[1000] flex flex-col space-y-2">
                    <button
                        type="button"
                        onClick={handleToggleDrawing}
                        className={`btn text-sm font-bold transition duration-200 shadow-xl ${isDrawingModeActive ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}`}
                    >
                        {isDrawingModeActive ? "Désactiver Traçage 🛑" : "Activer Traçage ✏️"}
                    </button>
                    <button
                        type="button"
                        onClick={handleResetPolygon}
                        className="btn bg-gray-600 hover:bg-gray-700 text-gray-300 border-gray-700 text-sm font-bold shadow-xl"
                    >
                        Réinitialiser polygone
                    </button>
                </div>

                <MapContainer 
                    center={propertyToEdit ? [parseFloat(formData.latitude || '0'), parseFloat(formData.longitude || '0')] : [MadagascarCenter.lat, MadagascarCenter.lng]} 
                    zoom={propertyToEdit ? 14 : MadagascarRegions[0].zoom} 
                    maxBounds={MadagascarBounds} 
                    minZoom={5} 
                    className="w-full h-full"
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    
                    <RegionMapController selectedRegionName={selectedRegion} />
                    <RegionMask selectedRegionName={selectedRegion} />
                    <MapEditController propertyToEdit={propertyToEdit} polygonCoords={polygonCoords} />
                    <MapSizeFixer /> 
                    <LocationMarker />
                    
                    {/* Indicateur de Mode Dessin */}
                    {isDrawingModeActive && (
                        <div className="absolute top-28 left-1/2 transform -translate-x-1/2 bg-red-600 text-white p-2 rounded-lg shadow-xl z-[1000] font-bold text-sm animate-pulse border-2 border-white">
                            🛑 Mode Traçage ACTIF. Cliquez sur la carte.
                        </div>
                    )}

                </MapContainer>
            </div>

            {/* Formulaire à droite : 1/3 de la largeur */}
            <div className="w-1/3 h-full overflow-y-auto p-6 bg-gray-800 text-gray-200">
                <form onSubmit={handleSubmit} className="space-y-4">
                   
                    {error && <p className="text-red-400 p-2 bg-red-900/50 rounded-lg border border-red-700 text-sm mb-4">{error}</p>}

                    {/* SÉLECTEUR DE RÉGION */}
                    <div className="form-control">
                        <label className="label">
                            <span className="label-text text-gray-400 font-medium">Région :</span>
                        </label>
                        <select 
                            name="region" 
                            value={selectedRegion} 
                            onChange={handleRegionChange} 
                            className="select select-bordered w-full bg-gray-700 text-white border-gray-600 focus:border-blue-400"
                        >
                            {MadagascarRegions.map((region) => (
                                <option key={region.name} value={region.name}>{region.name}</option>
                            ))}
                        </select>
                    </div>
                    
                    {/* Champ Titre */}
                    <input 
                        type="text" 
                        name="titre" 
                        placeholder="Titre de l'annonce (Ex: Villa 3 chambres)" 
                        value={formData.titre} 
                        onChange={handleChange} 
                        className="input input-bordered w-full bg-gray-700 text-white border-gray-600 focus:border-blue-400" 
                        required 
                    />
                    
                    {/* Champ Prix */}
                    <input 
                        type="number" 
                        name="prix" 
                        placeholder="Prix (en Ar)" 
                        value={formData.prix} 
                        onChange={handleChange} 
                        className="input input-bordered w-full bg-gray-700 text-white border-gray-600 focus:border-blue-400" 
                        required 
                    />
                    
                    {/* Champ Localisation */}
                    <input 
                        type="text" 
                        name="localisation" 
                        placeholder="Localisation précise (Ville/Quartier)" 
                        value={formData.localisation} 
                        onChange={handleChange} 
                        className="input input-bordered w-full bg-gray-700 text-white border-gray-600 focus:border-blue-400" 
                        required 
                    />
                    
                    {/* Champ Description */}
                    <textarea 
                        name="description" 
                        placeholder="Description détaillée de la propriété..." 
                        value={formData.description} 
                        onChange={handleChange} 
                        className="textarea textarea-bordered w-full h-24 bg-gray-700 text-white border-gray-600 focus:border-blue-400" 
                        required 
                    />

                    <hr className="border-gray-700 my-4"/>

                    <div className="text-gray-400 text-sm font-semibold mb-2">Coordonnées Géographiques (Cliquées sur la carte)</div>
                    {/* Champs Latitude et Longitude */}
                    <div className="flex space-x-4">
                        <input 
                            type="number" 
                            name="latitude" 
                            placeholder="Latitude" 
                            value={formData.latitude} 
                            onChange={handleChange} 
                            // Rendre non modifiable si le mode tracé est actif pour forcer l'utilisation de la carte
                            readOnly={isDrawingModeActive} 
                            className={`input input-bordered w-1/2 bg-gray-700 text-white border-gray-600 focus:border-blue-400 ${isDrawingModeActive ? 'opacity-70' : ''}`} 
                            required 
                        />
                        <input 
                            type="number" 
                            name="longitude" 
                            placeholder="Longitude" 
                            value={formData.longitude} 
                            onChange={handleChange} 
                            readOnly={isDrawingModeActive}
                            className={`input input-bordered w-1/2 bg-gray-700 text-white border-gray-600 focus:border-blue-400 ${isDrawingModeActive ? 'opacity-70' : ''}`} 
                            required 
                        />
                    </div>

                    {/* Champ de Surface (Caché - Transmet la valeur calculée) */}
                    <input 
                        type="hidden" 
                        name="surface" 
                        value={formData.surface} 
                        readOnly 
                    />

                    {/* AFFICHAGE DE LA SURFACE CALCULÉE */}
                    {terrainSurface !== null && terrainSurface > 0 && (
                        <div className="p-3 bg-green-900/50 rounded-lg border border-green-700 mt-4">
                            <h4 className="text-lg font-bold text-green-400 mb-1">
                                Superficie du Terrain
                            </h4>
                            <p className="text-white font-mono">
                                {/* Affichage des m² */}
                                {Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(terrainSurface)} m² 
                            </p>
                            {terrainSurface >= 10000 && ( // Afficher en hectares si > 1 hectare
                                <p className="text-sm text-green-300 mt-1">
                                    Soit environ **{Intl.NumberFormat('fr-FR', { maximumFractionDigits: 4 }).format(terrainSurface / 10000)} ha**
                                </p>
                            )}
                           
                        </div>
                    )}

                    {/* Checkbox Est Vendue */}
                    <label className="flex items-center space-x-3 cursor-pointer p-2 bg-gray-700 rounded-lg border border-gray-600">
                        <input 
                            type="checkbox" 
                            name="estVendue" 
                            checked={formData.estVendue} 
                            onChange={handleChange} 
                            className="checkbox checkbox-primary checked:bg-yellow-500 checked:border-yellow-500" 
                        />
                        <span className="text-gray-300 font-medium">Propriété vendue / Hors marché</span>
                    </label>

                    <hr className="border-gray-700 my-4"/>
                    
                    <p className="text-center text-gray-500 text-xs mt-2 italic">
                        Utilisez le mode traçage pour les terrains, ou cliquez une seule fois pour les maisons.
                    </p>
                    
                    <div className="pt-4">
                        {/* Bouton d'action principal */}
                        <button 
                            type="submit" 
                            className="btn w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold border-none transition duration-200 shadow-lg" 
                            disabled={loading}
                        >
                            {loading ? "Sauvegarde..." : propertyToEdit ? "Modifier l'Annonce" : "Créer l'Annonce"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default PropertyForm;