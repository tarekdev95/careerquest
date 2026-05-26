const API_URL = "http://localhost:9000";

const api = {
  // ✅ Helper pour les requêtes avec gestion d'erreur
  request: async (endpoint, options = {}) => {
    const url = `${API_URL}${endpoint}`;
    
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };
    
    // ✅ FIX: Ajouter le token JWT si disponible
    const token = localStorage.getItem("token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    
    const config = {
      ...options,
      headers,
    };
    
    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      // ✅ FIX: Vérifier que la réponse est OK
      if (!response.ok) {
        throw new Error(data.message || "Erreur serveur");
      }
      
      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  },

  // ✅ FIX: Endpoints d'authentification corrects
  register: async (username, email, password, track) => {
    return api.request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password, track }),
    });
  },

  login: async (email, password) => {
    return api.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  // ✅ FIX: Endpoints utilisateur corrects
  getUser: async (userId) => {
    return api.request(`/api/users/${userId}`);
  },

  getUserStats: async (userId) => {
    return api.request(`/api/users/${userId}/stats`);
  },

  // ✅ FIX: Endpoints quêtes corrects
  getQuests: async () => {
    return api.request("/api/quests");
  },

  getQuest: async (stepId) => {
    return api.request(`/api/quests/${stepId}`);
  },

  // ✅ FIX: Endpoints quiz corrects
  getQuiz: async (stepId) => {
    return api.request(`/api/quiz/${stepId}`);
  },

  submitQuiz: async (userId, stepId, answers) => {
    return api.request(`/api/quiz/${userId}/${stepId}/submit`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    });
  },

  // ✅ FIX: Endpoint classement correct
  getLeaderboard: async (limit = 10) => {
    return api.request(`/api/leaderboard?limit=${limit}`);
  },
};

export default api;
