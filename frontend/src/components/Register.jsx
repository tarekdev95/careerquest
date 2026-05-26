import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function Register() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    track: "Developer",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(true);
  
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setError(""); // Effacer l'erreur quand l'utilisateur tape
    
    // ✅ FIX: Vérifier que les mots de passe correspondent
    if (name === "confirmPassword" || name === "password") {
      setPasswordMatch(form.password === (name === "confirmPassword" ? value : form.confirmPassword));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    // ✅ FIX: Validation côté client
    if (!form.username || !form.email || !form.password) {
      setError("Tous les champs sont requis");
      setLoading(false);
      return;
    }
    
    if (form.password.length < 6) {
      setError("Le mot de passe doit avoir au moins 6 caractères");
      setLoading(false);
      return;
    }
    
    if (!passwordMatch) {
      setError("Les mots de passe ne correspondent pas");
      setLoading(false);
      return;
    }
    
    try {
      // ✅ FIX: Utiliser les données retournées correctement
      const res = await api.register(
        form.username,
        form.email,
        form.password,
        form.track
      );
      
      // ✅ FIX: Vérifier que le token existe
      if (res.token && res.user) {
        // ✅ FIX: Passer le token ET l'user au contexte
        login(res.user, res.token);
        navigate(`/dashboard/${res.user.id}`);
      } else {
        setError(res.message || "Registration failed");
      }
    } catch (err) {
      // ✅ FIX: Afficher l'erreur de manière lisible
      setError(err.message || "Une erreur s'est produite lors de l'inscription");
      console.error("Register error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Create Account</h1>
        <p className="subtitle">Start your SkillQuest adventure 🚀</p>

        {/* ✅ FIX: Afficher les erreurs */}
        {error && <div className="error-message" style={{ 
          background: "#fee2e2", 
          color: "#991b1b", 
          padding: "10px 15px", 
          borderRadius: "8px", 
          marginBottom: "20px",
          border: "1px solid #fecaca"
        }}>
          {error}
        </div>}

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
            disabled={loading}
          />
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
            placeholder="Password (min 6 characters)"
            value={form.password}
            onChange={handleChange}
            required
            disabled={loading}
          />
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
            disabled={loading}
            // ✅ FIX: Indiquer visuellement si les mots de passe correspondent
            style={form.confirmPassword && !passwordMatch ? { 
              borderColor: "#dc2626" 
            } : {}}
          />
          <select
            name="track"
            value={form.track}
            onChange={handleChange}
            required
            disabled={loading}
          >
            <option value="">Choose your path</option>
            <option value="Developer">💻 Developer</option>
            <option value="Data">📊 Data</option>
            <option value="Cyber">🛡️ Cybersecurity</option>
          </select>
          <button 
            type="submit" 
            className="btn-primary"
            disabled={loading || !passwordMatch}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <a href="/login">Login</a>
        </p>
      </div>
    </div>
  );
}
