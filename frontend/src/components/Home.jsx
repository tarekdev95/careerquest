import { Link, useNavigate } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function Home() {
  const navigate = useNavigate();
  const { user, token } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalQuests: 0,
    topPlayer: null
  });

  // ✅ Charger les stats depuis l'API
  useEffect(() => {
    const loadStats = async () => {
      try {
        const leaderboardData = await api.getLeaderboard(1);
        const questsData = await api.getQuests();
        
        setStats({
          totalUsers: leaderboardData.leaderboard?.length || 0,
          totalQuests: questsData.steps?.length || 0,
          topPlayer: leaderboardData.leaderboard?.[0] || null
        });
      } catch (err) {
        console.error("Error loading stats:", err);
      }
    };
    loadStats();
  }, []);

  // ✅ Rediriger si déjà loggé
  useEffect(() => {
    if (user && token) {
      navigate(`/dashboard/${user.id}`);
    }
  }, [user, token, navigate]);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-left fade-up">
          <div className="badge">🚀 Gamified Career Platform</div>
          <h1>
            Level Up Your <span>Career</span>
          </h1>
          <p>
            Complete quests, earn XP, unlock levels, and become the ultimate tech hero.
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="btn-primary">
              Start Adventure
            </Link>
            <Link to="/login" className="btn-secondary">
              Sign In
            </Link>
          </div>
        </div>

        {/* Right Side - Top Player Card */}
        <div className="hero-right fade-up-delay">
          {stats.topPlayer ? (
            <div className="floating-card">
              <div className="avatar-big">{stats.topPlayer.avatar || "🧙"}</div>
              <h2>{stats.topPlayer.username}</h2>
              <p style={{ color: "#64748b" }}>{stats.topPlayer.track}</p>
              <div style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "10px" }}>
                Level {stats.topPlayer.level}
              </div>
              <div className="xp-bar">
                <div 
                  className="xp-fill" 
                  style={{ width: `${Math.min((stats.topPlayer.xp % 100) / 100 * 100, 100)}%` }}
                ></div>
              </div>
              <p style={{ textAlign: "center", color: "#64748b", marginTop: "10px" }}>
                {stats.topPlayer.xp} XP
              </p>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>#{stats.topPlayer.rank || 1}</h3>
                  <p>Rank</p>
                </div>
                <div className="stat-card">
                  <h3>{stats.totalUsers}</h3>
                  <p>Players</p>
                </div>
                <div className="stat-card">
                  <h3>{stats.totalQuests}</h3>
                  <p>Quests</p>
                </div>
                <div className="stat-card">
                  <h3>🏆</h3>
                  <p>Champion</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="floating-card">
              <p style={{ textAlign: "center", color: "#64748b" }}>
                Loading leaderboard...
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
