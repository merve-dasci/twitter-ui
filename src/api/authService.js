import api, { 
  setAccessToken, 
  clearAccessToken, 
  setCurrentUser, 
  clearCurrentUser,
  getCurrentUser 
} from "./apiClient";

// ============================================
// KULLANICI KAYIT
// ============================================
export const register = async (username, email, password) => {
  // Backend'deki endpoint'e göre düzenlendi
  const res = await api.post("/register", { username, email, password });
  return res.data;
};

// ============================================
// KULLANICI GİRİŞ
// ============================================
export const login = async (email, password) => {
  // Backend'deki endpoint'e göre düzenlendi
  const res = await api.post("/login", { email, password });

  // Kullanıcı bilgilerini sakla
  const user = {
    id: res.data.id ?? res.data.userId,
    email: email,
    username: res.data.username ?? "",
  };
  setCurrentUser(user);

  // JWT token'ı sakla (hem memory hem localStorage)
  if (res.data.accessToken) {
    setAccessToken(res.data.accessToken);
    localStorage.setItem("accessToken", res.data.accessToken);
  }

  // Kullanıcı bilgilerini localStorage'a da kaydet
  localStorage.setItem("userId", String(user.id));
  localStorage.setItem("username", user.username);

  return res.data;
};

// ============================================
// ÇIKIŞ YAP
// ============================================
export const logout = async () => {
  // Local state'i temizle
  clearAccessToken();
  clearCurrentUser();
  localStorage.removeItem("userId");
  localStorage.removeItem("username");
  localStorage.removeItem("accessToken");
  
  // Login sayfasına yönlendir
  window.location.href = "/login";
};

// ============================================
// OTURUM KONTROLÜ (Sayfa yenilendiğinde)
// ============================================
export const checkAuth = async () => {
  // localStorage'dan token ve user bilgisi kontrolü yap
  const accessToken = localStorage.getItem("accessToken");
  const userId = localStorage.getItem("userId");
  const username = localStorage.getItem("username");
  
  if (accessToken && userId) {
    // Token'ı memory'ye de yükle
    setAccessToken(accessToken);
    
    // Kullanıcıyı set et
    setCurrentUser({
      id: userId,
      username: username || "",
    });
    return true;
  }
  
  return false;
};

// ============================================
// MEVCUT KULLANICI BİLGİLERİ
// ============================================
export const getUser = () => getCurrentUser();

export const getUserId = () => {
  const user = getCurrentUser();
  return user?.id ?? localStorage.getItem("userId");
};

export const getUsername = () => {
  const user = getCurrentUser();
  return user?.username ?? localStorage.getItem("username") ?? "";
};

// ============================================
// OTURUM DURUMU KONTROLÜ
// ============================================
export const isAuthenticated = () => {
  const user = getCurrentUser();
  const userId = localStorage.getItem("userId");
  return !!user || !!userId;
};
