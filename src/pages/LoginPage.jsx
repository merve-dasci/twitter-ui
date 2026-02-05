import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");

    if (!email || !password) {
      setError("Email ve şifre zorunludur");
      return;
    }

    setLoading(true);
    try {
      const data = await login(email, password);
      console.log("LOGIN RESPONSE:", data);

      const id = data?.userId ?? data?.id;
      const username = data?.username ?? "";

      if (!id) {
        setError("Login response id dönmüyor");
        return;
      }

      // localStorage'a kaydet (sayfa yenilendiğinde oturum korunması için)
      localStorage.setItem("userId", String(id));
      localStorage.setItem("username", username);
      
      navigate("/");
    } catch {
      setError("Email veya şifre hatalı");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-black p-6">
        <h1 className="mb-6 text-center text-2xl font-bold">Giriş Yap</h1>

        {error && (
          <p className="mb-3 rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {error}
          </p>
        )}

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="mb-3 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none placeholder:text-white/40"
        />

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Şifre"
          className="mb-4 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none placeholder:text-white/40"
        />

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full rounded-full bg-blue-500 py-2 text-sm font-semibold hover:bg-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
        </button>

        <p className="mt-4 text-center text-sm text-white/60">
          Hesabın yok mu?{" "}
          <Link to="/register" className="text-blue-400 hover:underline">
            Kayıt ol
          </Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
