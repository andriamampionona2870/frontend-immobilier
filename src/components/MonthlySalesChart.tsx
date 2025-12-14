// src/components/MonthlySalesChart.tsx

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, AlertTriangle } from 'lucide-react';
import type { MonthlySale } from '../hooks/useDashboardData'; // Assurez-vous que le chemin est correct

// La définition des types pour le graphique (Doit correspondre à la réponse API)
// Si vous utilisez la bibliothèque 'recharts' ou similaire, la structure est clé.
// Note: Le type MonthlySale est supposé avoir été importé correctement.

interface MonthlySalesChartProps {
    salesData: MonthlySale[];
}

const MonthlySalesChart: React.FC<MonthlySalesChartProps> = ({ salesData }) => {
    
    // 🎯 ÉTAPE CRUCIALE DE DÉBOGAGE
    console.log("Graphique reçu:", salesData);
    console.log("Longueur du tableau:", salesData?.length);

    // 1. CONDITION D'AFFICHAGE (Si le tableau est vide)
    if (!salesData || salesData.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-48 bg-gray-50 rounded-lg p-4">
                <AlertTriangle className="h-6 w-6 text-gray-400 mb-2" />
                <p className="text-gray-500 text-sm">Aucune donnée de vente pour l'instant.</p>
            </div>
        );
    }
    
    // Formatter le revenu pour l'affichage (optionnel, mais propre)
    const formatRevenue = (value: number) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'USD', // Ajustez la devise si nécessaire
            minimumFractionDigits: 0,
        }).format(value);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center mb-4 text-xl font-semibold text-gray-700">
                <TrendingUp className="h-5 w-5 mr-2 text-indigo-500" />
                Ventes Mensuelles
            </div>
            <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={salesData}
                        margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        
                        {/* 🎯 VÉRIFIEZ LE MAPPING DE LA CLÉ X-AXIS */}
                        <XAxis 
                            dataKey="month" // Doit correspondre à la clé 'month' du JSON
                            stroke="#555"
                            tick={{ fontSize: 12 }}
                        />
                        <YAxis 
                            stroke="#555"
                            tickFormatter={formatRevenue} 
                            tick={{ fontSize: 12 }}
                        />
                        <Tooltip formatter={formatRevenue} />
                        <Legend />
                        
                        {/* 🎯 VÉRIFIEZ LE MAPPING DE LA CLÉ DES DONNÉES */}
                        <Bar 
                            dataKey="revenue" // Doit correspondre à la clé 'revenue' du JSON
                            fill="#6366f1" 
                            name="Chiffre d'Affaires" 
                            radius={[4, 4, 0, 0]} 
                        />
                         <Bar 
                            dataKey="count" // Doit correspondre à la clé 'count' du JSON
                            fill="#a5b4fc" 
                            name="Unités Vendues" 
                            radius={[4, 4, 0, 0]} 
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default MonthlySalesChart;

