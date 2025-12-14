// src/context/AuthContext.tsx

import React, { useState, useEffect, createContext, useContext, useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; // Vérifiez le chemin

// Interfaces
interface AuthToken {
    access: string;
    refresh: string;
}

export interface User {
    id?: number;
    email?: string;
    firstName?: string;
    username: string;
    role: 'acheteur_touriste' | 'admin_proprietaire' | string; // 🔑 Ajout des rôles pour la clarté
}

// Contexte Type
interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    setUser: (user: User | null) => void;
    isLoading: boolean;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Hook pour utiliser le contexte
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth doit être utilisé dans un AuthProvider');
    }
    return context;
};

// Composant Provider
interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    const logout = useCallback(() => {
        localStorage.removeItem('authToken');
        setUser(null);
        setIsAuthenticated(false);
        navigate('/');
    }, [navigate]);

    useEffect(() => {
        const fetchCurrentUser = async () => {
            const tokenString = localStorage.getItem('authToken');
            if (tokenString) {
                try {
                    const authToken: AuthToken = JSON.parse(tokenString);
                    const userResponse = await api.get<User>('/utilisateurs/me/', {
                        headers: {
                            Authorization: `Bearer ${authToken.access}`,
                        },
                    });
                    
                    setUser(userResponse.data);
                    setIsAuthenticated(true);
                } catch (error) {
                    console.error("Token invalide ou expiré.", error);
                    logout();
                }
            }
            setIsLoading(false);
        };

        fetchCurrentUser();
    }, [logout]);

    const contextValue = useMemo(() => ({
        user,
        isAuthenticated,
        setUser,
        isLoading,
        logout
    }), [user, isAuthenticated, isLoading, logout]);

    if (isLoading) {
        return <div className="flex justify-center items-center h-screen text-2xl text-blue-600">Chargement de la session...</div>;
    }

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};