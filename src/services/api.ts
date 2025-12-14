

import axios from 'axios';

const BASE_URL = 'http://127.0.0.1:8000/api/'; 

const api = axios.create({
  baseURL: BASE_URL,
  headers: {}, 
});

// Intercepteur pour ajouter le token d'authentification à chaque requête authentifiée.
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('authToken');
    if (token) {
      const parsedToken = JSON.parse(token);
      // Le token d'accès (access) est utilisé
      config.headers.Authorization = `Bearer ${parsedToken.access}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

export default api;