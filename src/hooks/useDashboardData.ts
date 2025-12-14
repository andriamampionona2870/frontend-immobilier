// src/hooks/useDashboardData.ts
import { useState, useEffect } from 'react';
import api from '../services/api';
import { isAxiosError } from 'axios';

// --- Interfaces exportées ---
export interface Stat {
  title: string;
  value: number;
}

export interface RecentProperty {
  id: number;
  titre: string;
  est_vendue: boolean;
  date_publication: string;
  vues?: number;
}

export interface RecentContact {
  id: number;
  nom: string;
  email: string;
  message: string;
  date_envoi: string;
}

export interface StatusDistribution {
    total_count: number;
    active_count: number;
    sold_count: number;
    percent_active: number; 
    percent_sold: number;   
}
export interface DashboardData {
  user_full_name: string;
  stats: {
    total_properties: number;
    total_sold: number;
    recent_inquiries: number;
    total_users: number;
  };
  recent_properties: RecentProperty[];
  recent_contacts: RecentContact[];
  status_distribution: StatusDistribution;
}

// --- Type d’état interne ---
interface DashboardState {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
}

// --- Hook principal ---
export const useDashboardData = (apiEndpoint: string = '/api/dashboard-data/') => {
  const [state, setState] = useState<DashboardState>({
    data: null,
    loading: true,
    error: null,
  });

  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const refetch = () => setRefreshTrigger((prev) => prev + 1);

  useEffect(() => {
    const fetchData = async () => {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      try {
        const response = await api.get(apiEndpoint);
        const apiData = response.data;

        // --- Vérification et fallback si champs manquent ---
        const transformedData: DashboardData = {
          user_full_name: apiData.user_full_name ?? 'Admin',
          stats: {
            total_properties: apiData.stats?.total_properties ?? 0,
            total_sold: apiData.stats?.total_sold ?? 0,
            recent_inquiries: apiData.stats?.recent_inquiries ?? 0,
            total_users: apiData.stats?.total_users ?? 0,
          },
          recent_properties: apiData.recent_properties ?? [],
          recent_contacts: apiData.recent_contacts ?? [],
          status_distribution: apiData.status_distribution ?? [],
        };

        setState({ data: transformedData, loading: false, error: null });
      } catch (err) {
        let message = 'Erreur lors du chargement du tableau de bord.';
        if (isAxiosError(err) && err.response) {
          message = `Erreur API ${err.response.status} : ${err.response.statusText}`;
        } else if (err instanceof Error) {
          message = err.message;
        }

        console.error('Dashboard Fetch Error:', err);
        setState({ data: null, loading: false, error: message });
      }
    };

    fetchData();
  }, [apiEndpoint, refreshTrigger]);

  return { ...state, refetch };
};
