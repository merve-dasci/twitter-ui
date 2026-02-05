import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../api/authService";

function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleRegister = () => {
    setError("");
    register(username, email, password)
      .then(() => navigate("/login"))
      .catch((err) => {
        setError(err?.response?.data?.message || "Register başarısız");
      });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white px-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-black p-6">
        <h1 className="mb-6 text-center text-2xl font-bold">Kayıt Ol</h1>

        {error && (
          <p className="mb-3 rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {error}
          </p>
        )}

        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Kullanıcı adı"
          className="mb-3 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none placeholder:text-white/40"
        />

        <input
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
          onClick={handleRegister}
          className="w-full rounded-full bg-blue-500 py-2 text-sm font-semibold hover:bg-blue-400 transition-colors"
        >
          Kayıt Ol
        </button>

        <button
          onClick={() => navigate("/login")}
          className="mt-3 w-full text-sm text-white/70 hover:text-white"
        >
          Zaten hesabın var mı? Giriş yap
        </button>
      </div>
    </div>
  );
}

export default RegisterPage;
