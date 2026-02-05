import { createContext, useState, useEffect } from "react";
import { 
  login as apiLogin, 
  logout as apiLogout, 
  register as apiRegister,
  checkAuth,
  getUser,
} from "../api/authService";

// ============================================
// AUTH CONTEXT OLUŞTURMA
// ============================================
const AuthContext = createContext(null);

// ============================================
// AUTH PROVIDER COMPONENT
// ============================================
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ============================================
  // SAYFA YÜKLENDİĞİNDE OTURUM KONTROLÜ
  // ============================================
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // localStorage'dan oturum kontrolü yap
        const isValid = await checkAuth();
        if (isValid) {
          setUser(getUser());
        }
      } catch (err) {
        console.error("Auth initialization failed:", err);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // ============================================
  // GİRİŞ FONKSIYONU
  // ============================================
  const login = async (email, password) => {
    setError(null);
    setLoading(true);
    
    try {
      const data = await apiLogin(email, password);
      setUser(getUser());
      return data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Giriş başarısız";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // KAYIT FONKSIYONU
  // ============================================
  const register = async (username, email, password) => {
    setError(null);
    setLoading(true);
    
    try {
      const data = await apiRegister(username, email, password);
      return data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Kayıt başarısız";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // ÇIKIŞ FONKSIYONU
  // ============================================
  const logout = async () => {
    setLoading(true);
    try {
      await apiLogout();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // CONTEXT DEĞERİ
  // ============================================
  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user || !!localStorage.getItem("userId"),
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
