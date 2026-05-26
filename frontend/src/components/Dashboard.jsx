import { useEffect, useState, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function Dashboard() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { token, logout } = useContext(AuthContext);
  
  const [user, setUser] = useState(null);
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // ✅ FIX: Vérifier que l'utilisateur est authentifié
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        
        // ✅ FIX: Récupérer les infos utilisateur
        const userData = await api.getUser(userId);
        setUser(userData.user);
        
        // ✅ FIX: Récupérer les quêtes depuis l'API
        const questsData = await api.getQuests();
        setSteps(questsData.steps);
        
        setError("");
      } catch (err) {
        setError(err.message || "Erreur lors du chargement des données");
        console.error("Error fetching dashboard data:", err);
        
        // ✅ FIX: Si erreur 401, rediriger vers login
        if (err.message.includes("401") || err.message.includes("Token")) {
          logout();
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, token, navigate, logout]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (loading) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        height: "100vh" 
      }}>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        height: "100vh",
        flexDirection: "column",
        gap: "20px"
      }}>
        <p style={{ color: "#dc2626" }}>{error}</p>
        <button 
          onClick={handleLogout}
          className="btn-primary"
        >
          Go to Login
        </button>
      </div>
    );
  }

  if (!user) {
    return <p>User data not found</p>;
  }

  // ✅ FIX: Calculer le pourcentage d'XP (100 pour un level)
  const xpPercentage = Math.min(user.xp, 100) / 100 * 100;

  return (
    <div className="dashboard-layout">
      {/* Header avec logout */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "30px",
        paddingBottom: "20px",
        borderBottom: "1px solid #e2e8f0"
      }}>
        <h1>Welcome, {user.username}! 🎮</h1>
        <button 
          onClick={handleLogout}
          style={{
            background: "#ef4444",
            color: "white",
            border: "none",
            padding: "8px 16px",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          Logout
        </button>
      </div>

      {/* Profile Card */}
      <div className="profile-card fade-up">
        <div className="avatar-container">
          {/* ✅ FIX: Avatar emoji au lieu de fichier image */}
          <div style={{
            fontSize: "80px",
            textAlign: "center",
            marginBottom: "20px"
          }}>
            {user.avatar}
          </div>
        </div>
        <h2>{user.username}</h2>
        <p style={{ color: "#64748b", marginBottom: "10px" }}>{user.track}</p>
        <p style={{ color: "#94a3b8", marginBottom: "20px" }}>{user.email}</p>
        
        <div className="level-box" style={{
          background: "#3b82f6",
          color: "white",
          padding: "15px",
          borderRadius: "8px",
          textAlign: "center",
          marginBottom: "20px",
          fontSize: "24px",
          fontWeight: "bold"
        }}>
          🏆 Level {user.level}
        </div>

        {/* XP Bar */}
        <div className="xp-wrapper">
          <div style={{ marginBottom: "10px" }}>
            <strong>XP Progress to Next Level</strong>
          </div>
          <div className="xp-bar" style={{
            background: "#e2e8f0",
            borderRadius: "8px",
            height: "20px",
            overflow: "hidden",
            marginBottom: "10px"
          }}>
            <div 
              className="xp-fill" 
              style={{ 
                width: `${xpPercentage}%`,
                background: "#10b981",
                height: "100%",
                transition: "width 0.3s ease"
              }}
            ></div>
          </div>
          <p style={{ textAlign: "center", color: "#64748b" }}>
            {user.xp} / 100 XP
          </p>
        </div>
      </div>

      {/* Quests Section */}
      <div className="quests-section fade-up-delay">
        <div className="section-header">
          <h1>Available Quests</h1>
          <p>Choose a challenge and gain XP. Complete all quests to level up! 🚀</p>
        </div>

        {/* ✅ FIX: Afficher les quêtes dynamiquement depuis l'API */}
        <div className="quest-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "20px"
        }}>
          {steps.length > 0 ? (
            steps.map((step) => (
              <div key={step.step_id} className="quest-card" style={{
                background: "#f1f5f9",
                padding: "20px",
                borderRadius: "12px",
                border: "1px solid #cbd5e1",
                transition: "transform 0.3s, box-shadow 0.3s"
              }}>
                <div className="quest-top" style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "15px"
                }}>
                  <span className="quest-icon" style={{ fontSize: "32px" }}>
                    {step.step_id === 1 ? "📚" : step.step_id === 2 ? "🔬" : "🎨"}
                  </span>
                  <span className="quest-badge" style={{
                    background: "#10b981",
                    color: "white",
                    padding: "5px 10px",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: "bold"
                  }}>
                    +{step.questions?.length * 20 || 200} XP
                  </span>
                </div>
                <h2 style={{ marginBottom: "10px" }}>
                  {step.step_title}
                </h2>
                <p style={{ color: "#64748b", marginBottom: "15px" }}>
                  {step.questions?.length || 10} questions - Complete to earn XP and level up.
                </p>
                <Link
                  to={`/quiz/${userId}/${step.step_id}`}
                  className="btn-primary"
                  style={{
                    display: "block",
                    textAlign: "center",
                    background: "#3b82f6",
                    color: "white",
                    padding: "10px 20px",
                    borderRadius: "8px",
                    textDecoration: "none",
                    fontWeight: "bold",
                    transition: "background 0.3s"
                  }}
                >
                  Start Quest →
                </Link>
              </div>
            ))
          ) : (
            <p style={{ gridColumn: "1 / -1", color: "#64748b" }}>
              No quests available
            </p>
          )}
        </div>
      </div>

      {/* Stats Section */}
      <div style={{
        marginTop: "40px",
        padding: "20px",
        background: "#f1f5f9",
        borderRadius: "12px",
        marginBottom: "40px"
      }}>
        <h2>📊 Your Statistics</h2>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "20px",
          marginTop: "20px"
        }}>
          <div style={{ textAlign: "center", padding: "15px" }}>
            <p style={{ color: "#64748b", marginBottom: "10px" }}>Level</p>
            <p style={{ fontSize: "32px", fontWeight: "bold" }}>{user.level}</p>
          </div>
          <div style={{ textAlign: "center", padding: "15px" }}>
            <p style={{ color: "#64748b", marginBottom: "10px" }}>Total XP</p>
            <p style={{ fontSize: "32px", fontWeight: "bold" }}>{user.xp}</p>
          </div>
          <div style={{ textAlign: "center", padding: "15px" }}>
            <p style={{ color: "#64748b", marginBottom: "10px" }}>Track</p>
            <p style={{ fontSize: "18px", fontWeight: "bold" }}>{user.track}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div style={{
        display: "flex",
        gap: "15px",
        justifyContent: "center",
        marginTop: "30px"
      }}>
        <Link 
          to="/leaderboard"
          style={{
            background: "#8b5cf6",
            color: "white",
            padding: "10px 20px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: "bold"
          }}
        >
          🏅 View Leaderboard
        </Link>
      </div>
    </div>
  );
}
