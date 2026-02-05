import axios from "axios";

// ============================================
// API YAPILANDIRMASI
// ============================================
// Production'da environment variable kullan
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // Cookie'lerin gönderilmesi için gerekli (Refresh Token için)
});

// ============================================
// TOKEN YÖNETİMİ (Memory'de - Daha Güvenli)
// ============================================
// Access token'ı memory'de tutuyoruz (localStorage'dan daha güvenli)
// XSS saldırılarına karşı koruma sağlar
// Sayfa yenilenince kaybolur, bu yüzden refresh token kullanacağız

let accessToken = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

export const clearAccessToken = () => {
  accessToken = null;
};

// Kullanıcı bilgilerini memory'de saklayalım
let currentUser = null;

export const setCurrentUser = (user) => {
  currentUser = user;
  // Sadece user ID'yi localStorage'da tutabiliriz (hassas değil)
  if (user?.id) {
    localStorage.setItem("userId", String(user.id));
  }
};

export const getCurrentUser = () => currentUser;

export const clearCurrentUser = () => {
  currentUser = null;
  localStorage.removeItem("userId");
};

// ============================================
// REQUEST INTERCEPTOR
// ============================================
// Her istekten önce çalışır, token'ı header'a ekler

api.interceptors.request.use(
  (config) => {
    // Login ve register için token gerekmiyor
    const publicEndpoints = ["/login", "/register"];
    const isPublicEndpoint = publicEndpoints.some((endpoint) =>
      config.url?.includes(endpoint)
    );

    if (!isPublicEndpoint && accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ============================================
// RESPONSE INTERCEPTOR
// ============================================
// 401 hatası alınca login sayfasına yönlendir (basit versiyon)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // 401 Unauthorized hatası alındığında
    if (error.response?.status === 401) {
      // Login veya register endpointlerinde 401 alırsak yönlendirme yapma
      const isAuthEndpoint = 
        error.config?.url?.includes("/login") || 
        error.config?.url?.includes("/register");
      
      if (!isAuthEndpoint) {
        // Oturumu temizle
        clearAccessToken();
        clearCurrentUser();
        localStorage.removeItem("userId");
        localStorage.removeItem("username");
        
        // Login sayfasına yönlendir
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
