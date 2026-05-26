import { useEffect, useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function Leaderboard() {
  const navigate = useNavigate();
  const { token, logout } = useContext(AuthContext);
  
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState(10);

  useEffect(() => {
    // ✅ FIX: Vérifier que l'utilisateur est authentifié
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        
        // ✅ FIX: Récupérer le classement depuis l'API
        const data = await api.getLeaderboard(filter);
        
        if (data.leaderboard) {
          setLeaderboard(data.leaderboard);
        } else {
          setError("Leaderboard data not found");
        }
        
        setError("");
      } catch (err) {
        setError(err.message || "Error loading leaderboard");
        console.error("Error fetching leaderboard:", err);
        
        // ✅ FIX: Si erreur 401, rediriger vers login
        if (err.message.includes("401") || err.message.includes("Token")) {
          logout();
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [token, filter, navigate, logout]);

  const getMedalEmoji = (rank) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return "🎖️";
  };

  const getRankColor = (rank) => {
    if (rank === 1) return "#fbbf24"; // Gold
    if (rank === 2) return "#d1d5db"; // Silver
    if (rank === 3) return "#f97316"; // Bronze
    return "#64748b";
  };

  const getAvatarEmoji = (track) => {
    switch (track) {
      case "Developer":
        return "🧙";
      case "Data":
        return "📊";
      case "Cyber":
        return "🛡️";
      default:
        return "🚀";
    }
  };

  if (loading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh"
      }}>
        <p>Loading leaderboard...</p>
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
        <Link
          to="/dashboard"
          style={{
            background: "#3b82f6",
            color: "white",
            padding: "10px 20px",
            borderRadius: "8px",
            textDecoration: "none"
          }}
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "20px" }}>
      {/* Header */}
      <div style={{ marginBottom: "40px" }}>
        <h1 style={{ fontSize: "40px", marginBottom: "10px" }}>🏆 Leaderboard</h1>
        <p style={{ color: "#64748b", fontSize: "18px" }}>
          See who's leading the quest! Earn XP and level up to climb the rankings.
        </p>
      </div>

      {/* Filter Section */}
      <div style={{
        display: "flex",
        gap: "15px",
        marginBottom: "30px",
        flexWrap: "wrap"
      }}>
        {[10, 25, 50].map((limit) => (
          <button
            key={limit}
            onClick={() => setFilter(limit)}
            style={{
              padding: "10px 20px",
              background: filter === limit ? "#3b82f6" : "#e2e8f0",
              color: filter === limit ? "white" : "#475569",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: filter === limit ? "bold" : "normal",
              transition: "all 0.3s"
            }}
          >
            Top {limit}
          </button>
        ))}
      </div>

      {/* Top 3 Highlight Section */}
      {leaderboard.length > 0 && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "20px",
          marginBottom: "40px"
        }}>
          {leaderboard.slice(0, 3).map((user, idx) => (
            <div
              key={user.id}
              style={{
                background: getRankColor(user.rank) === "#fbbf24" 
                  ? "#fffbeb" 
                  : getRankColor(user.rank) === "#d1d5db"
                  ? "#f8fafc"
                  : getRankColor(user.rank) === "#f97316"
                  ? "#fff7ed"
                  : "#f1f5f9",
                border: `3px solid ${getRankColor(user.rank)}`,
                padding: "20px",
                borderRadius: "12px",
                textAlign: "center",
                transition: "transform 0.3s",
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
              onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
            >
              <div style={{ fontSize: "60px", marginBottom: "10px" }}>
                {getMedalEmoji(user.rank)}
              </div>
              <div style={{
                fontSize: "40px",
                fontWeight: "bold",
                color: getRankColor(user.rank),
                marginBottom: "10px"
              }}>
                #{user.rank}
              </div>
              <div style={{ fontSize: "32px", marginBottom: "10px" }}>
                {user.avatar || getAvatarEmoji(user.track)}
              </div>
              <h3 style={{ marginBottom: "5px" }}>{user.username}</h3>
              <p style={{ color: "#64748b", marginBottom: "15px" }}>{user.track}</p>
              <div style={{
                background: "rgba(255,255,255,0.6)",
                padding: "10px",
                borderRadius: "8px"
              }}>
                <p style={{ marginBottom: "5px" }}>
                  <strong style={{ fontSize: "24px" }}>Level {user.level}</strong>
                </p>
                <p style={{ color: "#64748b" }}>{user.xp} XP</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Leaderboard Table */}
      {leaderboard.length > 0 ? (
        <div style={{
          overflowX: "auto",
          background: "white",
          borderRadius: "12px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
        }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse"
          }}>
            <thead>
              <tr style={{ background: "#f1f5f9", borderBottom: "2px solid #e2e8f0" }}>
                <th style={{
                  padding: "15px",
                  textAlign: "left",
                  fontWeight: "bold",
                  color: "#475569"
                }}>
                  Rank
                </th>
                <th style={{
                  padding: "15px",
                  textAlign: "left",
                  fontWeight: "bold",
                  color: "#475569"
                }}>
                  Player
                </th>
                <th style={{
                  padding: "15px",
                  textAlign: "left",
                  fontWeight: "bold",
                  color: "#475569"
                }}>
                  Track
                </th>
                <th style={{
                  padding: "15px",
                  textAlign: "center",
                  fontWeight: "bold",
                  color: "#475569"
                }}>
                  Level
                </th>
                <th style={{
                  padding: "15px",
                  textAlign: "center",
                  fontWeight: "bold",
                  color: "#475569"
                }}>
                  XP
                </th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((user, idx) => (
                <tr
                  key={user.id}
                  style={{
                    borderBottom: "1px solid #e2e8f0",
                    background: idx % 2 === 0 ? "white" : "#f9fafb",
                    transition: "background 0.3s"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "#eff6ff"}
                  onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? "white" : "#f9fafb"}
                >
                  {/* Rank */}
                  <td style={{
                    padding: "15px",
                    fontWeight: "bold",
                    color: getRankColor(user.rank),
                    fontSize: "18px"
                  }}>
                    <span style={{ marginRight: "10px" }}>
                      {getMedalEmoji(user.rank)}
                    </span>
                    #{user.rank}
                  </td>

                  {/* Player Name */}
                  <td style={{
                    padding: "15px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px"
                  }}>
                    <span style={{ fontSize: "32px" }}>
                      {user.avatar || getAvatarEmoji(user.track)}
                    </span>
                    <span style={{ fontWeight: "600" }}>
                      {user.username}
                    </span>
                  </td>

                  {/* Track */}
                  <td style={{
                    padding: "15px",
                    color: "#64748b"
                  }}>
                    {user.track}
                  </td>

                  {/* Level */}
                  <td style={{
                    padding: "15px",
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: "18px",
                    color: "#3b82f6"
                  }}>
                    {user.level}
                  </td>

                  {/* XP */}
                  <td style={{
                    padding: "15px",
                    textAlign: "center",
                    color: "#10b981",
                    fontWeight: "600"
                  }}>
                    {user.xp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{
          textAlign: "center",
          padding: "40px",
          background: "#f1f5f9",
          borderRadius: "12px",
          color: "#64748b"
        }}>
          <p style={{ fontSize: "18px" }}>No players on the leaderboard yet.</p>
          <p>Complete quests to start climbing the rankings! 🚀</p>
        </div>
      )}

      {/* Footer with Navigation */}
      <div style={{
        textAlign: "center",
        marginTop: "40px",
        padding: "20px"
      }}>
        <p style={{ color: "#64748b", marginBottom: "20px" }}>
          Keep grinding to reach the top! 💪
        </p>
        <Link
          to="/dashboard"
          style={{
            display: "inline-block",
            background: "#3b82f6",
            color: "white",
            padding: "12px 24px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: "bold",
            transition: "background 0.3s"
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "#2563eb"}
          onMouseLeave={(e) => e.currentTarget.style.background = "#3b82f6"}
        >
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
