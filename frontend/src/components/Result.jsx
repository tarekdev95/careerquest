import { useLocation, useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function Result() {
  const { userId, stepId } = useParams();
  const navigate = useNavigate();
  const { token, logout } = useContext(AuthContext);
  const { state } = useLocation();

  const [updatedUser, setUpdatedUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // ✅ FIX: Récupérer les données du quiz depuis state
  if (!state || !state.score !== undefined) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        flexDirection: "column",
        gap: "20px"
      }}>
        <p style={{ color: "#dc2626", fontSize: "18px" }}>
          No result data available
        </p>
        <Link
          to={`/dashboard/${userId}`}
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

  const { score, total, gained_xp, reviews, user } = state;

  useEffect(() => {
    // ✅ FIX: Vérifier que l'utilisateur est authentifié
    if (!token) {
      navigate("/login");
      return;
    }

    // ✅ FIX: Récupérer les infos utilisateur mises à jour
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const userData = await api.getUser(userId);
        setUpdatedUser(userData.user);
      } catch (err) {
        console.error("Error fetching user data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [userId, token, navigate]);

  const shareLinkedIn = () => {
    const text = `🎮 I just completed a quest on SkillQuest and earned ${gained_xp} XP! 🚀 Level: ${user?.level || "?"}`;
    navigator.clipboard.writeText(text);
    window.open(
      "https://www.linkedin.com/sharing/share-offsite/?url=" +
      encodeURIComponent(window.location.origin),
      "_blank"
    );
    alert("LinkedIn opened 🚀\nAchievement text copied to clipboard!");
  };

  const shareTwitter = () => {
    const text = `🎮 Just completed a quest on SkillQuest and earned ${gained_xp} XP! Level up! 📈 #SkillQuest #Learning`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
      "_blank"
    );
  };

  const percentage = Math.round((score / total) * 100);
  const isPerfectScore = score === total;
  const isGoodScore = percentage >= 70;
  const isPassingScore = percentage >= 50;

  return (
    <div className="results-page" style={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
      {/* 🎉 Celebration Animation */}
      <div className="fade-up" style={{ marginBottom: "40px" }}>
        {/* Score Circle */}
        <div style={{
          display: "flex",
          justifyContent: "center",
          marginBottom: "30px"
        }}>
          <div className="score-orb" style={{
            width: "150px",
            height: "150px",
            borderRadius: "50%",
            background: isPerfectScore ? "#10b981" : isGoodScore ? "#3b82f6" : isPassingScore ? "#f59e0b" : "#ef4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            color: "white",
            fontSize: "48px",
            fontWeight: "bold",
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
          }}>
            <div>{score}/{total}</div>
            <div style={{ fontSize: "24px", marginTop: "10px" }}>{percentage}%</div>
          </div>
        </div>

        {/* Title and Message */}
        <h1 style={{
          textAlign: "center",
          fontSize: "50px",
          marginBottom: "15px",
          color: isPerfectScore ? "#10b981" : isGoodScore ? "#3b82f6" : "#f59e0b"
        }}>
          {isPerfectScore ? "🌟 Perfect Score!" : isGoodScore ? "🎉 Quest Completed!" : isPassingScore ? "✅ Quest Passed!" : "❌ Try Again!"}
        </h1>

        <p style={{
          textAlign: "center",
          color: "#64748b",
          fontSize: "24px",
          marginBottom: "15px"
        }}>
          You earned <strong style={{ color: "#10b981", fontSize: "28px" }}>+{gained_xp} XP</strong>
        </p>

        {/* Level Up Indicator */}
        {updatedUser && user && updatedUser.level > user.level && (
          <div style={{
            textAlign: "center",
            background: "#fef3c7",
            border: "2px solid #f59e0b",
            color: "#92400e",
            padding: "15px",
            borderRadius: "8px",
            marginBottom: "20px",
            fontSize: "18px",
            fontWeight: "bold"
          }}>
            🎊 Level Up! You're now Level {updatedUser.level}! 🎊
          </div>
        )}

        {/* New XP Indicator */}
        {updatedUser && (
          <p style={{
            textAlign: "center",
            color: "#64748b",
            marginBottom: "30px"
          }}>
            Total XP: <strong>{updatedUser.xp}</strong> | Current Level: <strong>{updatedUser.level}</strong>
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: "15px",
        marginBottom: "50px",
        flexWrap: "wrap"
      }}>
        <Link
          to={`/dashboard/${userId}`}
          style={{
            background: "#3b82f6",
            color: "white",
            padding: "12px 24px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: "bold",
            fontSize: "16px",
            cursor: "pointer",
            border: "none",
            transition: "background 0.3s"
          }}
        >
          Back to Dashboard
        </Link>

        {score >= 1 && (
          <>
            <button
              onClick={shareLinkedIn}
              style={{
                background: "#0a66c2",
                color: "white",
                padding: "12px 24px",
                borderRadius: "8px",
                border: "none",
                fontWeight: "bold",
                fontSize: "16px",
                cursor: "pointer",
                transition: "background 0.3s"
              }}
            >
              📱 Share on LinkedIn
            </button>

            <button
              onClick={shareTwitter}
              style={{
                background: "#1da1f2",
                color: "white",
                padding: "12px 24px",
                borderRadius: "8px",
                border: "none",
                fontWeight: "bold",
                fontSize: "16px",
                cursor: "pointer",
                transition: "background 0.3s"
              }}
            >
              🐦 Share on Twitter
            </button>
          </>
        )}
      </div>

      {/* Detailed Reviews Section */}
      <div style={{ marginTop: "40px" }}>
        <h2 style={{ marginBottom: "30px", fontSize: "28px" }}>📋 Review Your Answers</h2>

        {reviews && reviews.length > 0 ? (
          reviews.map((review, idx) => (
            <div
              key={idx}
              className="review-card fade-up"
              style={{
                background: review.correct ? "#f0fdf4" : "#fef2f2",
                border: `2px solid ${review.correct ? "#10b981" : "#ef4444"}`,
                padding: "20px",
                borderRadius: "12px",
                marginBottom: "20px"
              }}
            >
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "20px",
                flexWrap: "wrap",
                gap: "15px"
              }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ marginBottom: "10px", fontSize: "18px" }}>
                    Question {idx + 1}
                  </h3>
                  <p style={{ fontSize: "16px", lineHeight: "1.5" }}>
                    {review.question}
                  </p>
                </div>
                {review.correct ? (
                  <span style={{
                    background: "#10b981",
                    color: "white",
                    padding: "8px 16px",
                    borderRadius: "20px",
                    fontWeight: "bold",
                    whiteSpace: "nowrap"
                  }}>
                    ✅ Correct
                  </span>
                ) : (
                  <span style={{
                    background: "#ef4444",
                    color: "white",
                    padding: "8px 16px",
                    borderRadius: "20px",
                    fontWeight: "bold",
                    whiteSpace: "nowrap"
                  }}>
                    ❌ Incorrect
                  </span>
                )}
              </div>

              <div style={{
                background: "rgba(255,255,255,0.5)",
                padding: "15px",
                borderRadius: "8px",
                marginBottom: "15px"
              }}>
                <p style={{ marginBottom: "10px" }}>
                  <strong>Your answer:</strong>{" "}
                  <span style={{ color: review.correct ? "#10b981" : "#ef4444" }}>
                    {review.user_answer || "Not answered"}
                  </span>
                </p>
                {!review.correct && (
                  <p>
                    <strong>Correct answer:</strong>{" "}
                    <span style={{ color: "#10b981" }}>
                      {review.correct_answer}
                    </span>
                  </p>
                )}
              </div>

              {/* Explanation */}
              <div style={{
                background: "#f1f5f9",
                padding: "15px",
                borderRadius: "8px",
                borderLeft: "4px solid #3b82f6"
              }}>
                <strong>💡 Explanation:</strong>
                <p style={{ marginTop: "10px", lineHeight: "1.6", color: "#475569" }}>
                  {review.solution}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p style={{ color: "#64748b" }}>No review data available</p>
        )}
      </div>

      {/* Summary Footer */}
      <div style={{
        background: "#f1f5f9",
        padding: "20px",
        borderRadius: "12px",
        marginTop: "40px",
        textAlign: "center",
        marginBottom: "40px"
      }}>
        <p style={{ color: "#64748b", marginBottom: "10px" }}>
          Keep practicing to improve your score! 🚀
        </p>
        <Link
          to={`/dashboard/${userId}`}
          style={{
            display: "inline-block",
            background: "#3b82f6",
            color: "white",
            padding: "10px 20px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: "bold",
            marginTop: "15px"
          }}
        >
          Try Another Quest
        </Link>
      </div>
    </div>
  );
}
