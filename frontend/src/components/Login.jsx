import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(""); // Effacer l'erreur quand l'utilisateur tape
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      // ✅ FIX: Utiliser les données retournées correctement
      const res = await api.login(form.email, form.password);
      
      // ✅ FIX: Vérifier que le token existe
      if (res.token && res.user) {
        // ✅ FIX: Passer le token ET l'user au contexte
        login(res.user, res.token);
        navigate(`/dashboard/${res.user.id}`);
      } else {
        setError(res.message || "Login failed");
      }
    } catch (err) {
      // ✅ FIX: Afficher l'erreur de manière lisible
      setError(err.message || "Une erreur s'est produite lors de la connexion");
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card fade-up">
        <h1>Welcome Back</h1>
        <p>Continue your quest.</p>

        {/* ✅ FIX: Afficher les erreurs */}
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            disabled={loading}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            disabled={loading}
          />
          <button 
            type="submit" 
            className="btn-primary full-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* ✅ FIX: Lien vers l'inscription */}
        <p style={{ marginTop: "1rem", textAlign: "center", color: "#666" }}>
          Don't have an account? <a href="/register">Register here</a>
        </p>
      </div>
    </div>
  );
}
