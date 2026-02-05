import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

// ============================================
// PROTECTED ROUTE COMPONENT
// ============================================
// Bu component, kimlik doğrulaması gerektiren sayfaları korur
// Kullanıcı giriş yapmamışsa login sayfasına yönlendirir

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Auth kontrolü yapılırken loading göster
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Kullanıcı giriş yapmamışsa login'e yönlendir
  // "from" state'i ile nereden geldiğini hatırla
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export default ProtectedRoute;

