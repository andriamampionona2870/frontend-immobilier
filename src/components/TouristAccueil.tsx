import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, MessageSquare, History, Loader2, Search } from 'lucide-react';
import api from '../services/api';

interface TouristData {
    firstName: string;
    activePropertiesCount: number;
    receivedContactsCount: number;
    latestContactSubject: string;
    latestProperties: {
        id: number;
        type_bien: string;
        localisation: string;
        prix_min: number | null;
        prix_max: number | null;
        description: string;
        date_publication: string;
    }[];
}

const initialData: TouristData = {
    firstName: 'Voyageur',
    activePropertiesCount: 0,
    receivedContactsCount: 0,
    latestContactSubject: 'Aucune récente',
    latestProperties: [],
};

const TouristAccueil: React.FC = () => {
    const [userData, setUserData] = useState<TouristData>(initialData);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTouristData = async () => {
            try {
                const response = await api.get<TouristData>('/tourist-dashboard/');
                setUserData(response.data);
            } catch (err: any) {
                setError('Session expirée. Veuillez vous reconnecter.');
            } finally {
                setLoading(false);
            }
        };
        fetchTouristData();
    }, []);

    if (loading)
        return (
            <div className="min-h-[85vh] flex flex-col items-center justify-center bg-gradient-to-b from-yellow-50 to-white animate-fadeIn">
                <Loader2 className="w-12 h-12 text-yellow-500 animate-spin mb-4" />
                <p className="text-gray-700 text-lg font-semibold">Chargement...</p>
            </div>
        );

    if (error)
        return (
            <div className="min-h-[85vh] flex items-center justify-center bg-red-50">
                <p className="text-red-700 text-lg bg-red-100 p-4 rounded-2xl shadow-lg font-semibold">{error}</p>
            </div>
        );

    return (
        <div className="min-h-[85vh] bg-gradient-to-b from-white to-yellow-50 py-12 px-6 fade-in">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <div className="text-center mb-12 animate-slideDown">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight premium-glow">
                        Bienvenue <span className="text-yellow-500">{userData.firstName}</span> 👋
                    </h1>
                    <p className="text-gray-600 mt-3 text-lg md:text-xl">
                        Explorez, recherchez et enregistrez les biens qui vous intéressent.
                    </p>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
                    <Link to="/tourist/properties" className="group">
                        <div className="bg-white p-6 rounded-3xl shadow-xl border border-yellow-200 transition transform group-hover:scale-105 group-hover:shadow-yellow-400/50 animate-slideUp hover:translate-y-[-5px] hover:shadow-2xl hover:ring-2 hover:ring-yellow-300 hover:ring-opacity-50"> 
                            <Briefcase className="w-8 h-8 text-yellow-500 mb-3 transition-all duration-300 group-hover:scale-110 group-hover:text-yellow-600" />
                            <p className="text-gray-600 text-sm font-medium">Recherches actives</p>
                            <h3 className="text-3xl font-bold text-gray-900">{userData.activePropertiesCount}</h3>
                        </div>
                    </Link>

                    <Link to="/tourist/contact" className="group">
                        <div className="bg-white p-6 rounded-3xl shadow-xl border border-green-200 transition transform group-hover:scale-105 group-hover:shadow-green-400/50 animate-slideUp hover:translate-y-[-5px] hover:shadow-2xl hover:ring-2 hover:ring-green-300 hover:ring-opacity-50">
                            <MessageSquare className="w-8 h-8 text-green-500 mb-3 transition-all duration-300 group-hover:scale-110 group-hover:text-green-600" />
                            <p className="text-gray-600 text-sm font-medium">Messages reçus</p>
                            <h3 className="text-3xl font-bold text-gray-900">{userData.receivedContactsCount}</h3>
                        </div>
                    </Link>

                    <Link to="/tourist/history" className="group">
                        <div className="bg-white p-6 rounded-3xl shadow-xl border border-yellow-200 transition transform group-hover:scale-105 group-hover:shadow-yellow-400/50 animate-slideUp hover:translate-y-[-5px] hover:shadow-2xl hover:ring-2 hover:ring-yellow-300 hover:ring-opacity-50">
                            <History className="w-8 h-8 text-yellow-500 mb-3 transition-all duration-300 group-hover:scale-110 group-hover:text-yellow-600" />
                            <p className="text-gray-600 text-sm font-medium">Historique</p>
                            <h3 className="text-3xl font-bold text-gray-900">Voir</h3>
                        </div>
                    </Link>
                </div>

                {/* Latest Properties */}
                {userData.latestProperties.length > 0 && (
                    <div className="mb-14">
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 premium-glow">Dernières annonces</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {userData.latestProperties.map((prop) => (
                                <div key={prop.id} className="bg-white rounded-3xl p-5 shadow-lg border border-yellow-200 transition transform hover:shadow-yellow-400/50 hover:scale-105 hover:translate-y-[-5px] hover:ring-2 hover:ring-yellow-300 hover:ring-opacity-40 animate-slideUp">
                                    <div className="h-40 bg-gray-200 rounded-2xl mb-4 transition transform hover:scale-105 hover:shadow-xl hover:shadow-yellow-300/40"></div>
                                    <h3 className="font-bold text-gray-900 text-lg md:text-xl premium-glow-hover transition-all duration-300">{prop.type_bien}</h3>
                                    <p className="text-gray-600 text-sm md:text-base">{prop.localisation}</p>
                                    <p className="text-gray-900 font-semibold mt-2 text-sm md:text-base">
                                        {prop.prix_min ?? '—'} - {prop.prix_max ?? '—'} Ar
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* CTA */}
                <div className="text-center">
                    <Link
                        to="/tourist/properties"
                        className="px-8 py-4 rounded-2xl bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-bold shadow-xl hover:shadow-yellow-500/50 hover:scale-105 hover:translate-y-[-3px] transition inline-flex items-center animate-slideUp"
                    >
                        <Search className="w-5 h-5 mr-2" /> Rechercher des biens
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default TouristAccueil;