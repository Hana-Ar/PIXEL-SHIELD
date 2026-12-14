import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

// Routes publiques : on n'y envoie jamais de token (un ancien token expiré ne doit pas gêner la connexion).
const PUBLIC_ROUTES = ['/auth/login', '/auth/register'];
const isPublic = (url = '') => PUBLIC_ROUTES.some((route) => url.startsWith(route));

// Point unique où le JWT est ajouté aux requêtes.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && !isPublic(config.url)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Point unique de gestion des erreurs d'authentification.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.error;

    // 401 : session absente ou expirée -> on supprime le token et on renvoie vers le login.
    // (un 401 sur /auth/login = mauvais identifiants : on laisse la page Login afficher l'erreur)
    if (status === 401 && !isPublic(error.config?.url)) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    // 403 : droits insuffisants ou IP bloquée. La session reste valide, rien n'est supprimé.
    // Les pages peuvent afficher error.userMessage.
    if (status === 403) {
      error.userMessage =
        code === 'IP_BLOCKED'
          ? 'Votre adresse IP a été bloquée.'
          : "Vous n'avez pas les droits nécessaires pour cette action.";
    }

    return Promise.reject(error);
  }
);

export default api;