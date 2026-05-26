import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function Quiz() {
  const { userId, stepId } = useParams();
  const navigate = useNavigate();
  const { token, logout } = useContext(AuthContext);
  
  const [step, setStep] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  useEffect(() => {
    // ✅ FIX: Vérifier que l'utilisateur est authentifié
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchQuiz = async () => {
      try {
        setLoading(true);
        
        // ✅ FIX: Récupérer les données du quiz depuis l'API
        const data = await api.getQuiz(stepId);
        
        if (data.step) {
          setStep(data.step);
          // ✅ FIX: Initialiser les réponses
          const initialAnswers = {};
          data.step.questions?.forEach((_, idx) => {
            initialAnswers[idx] = "";
          });
          setAnswers(initialAnswers);
        } else {
          setError("Quiz not found");
        }
      } catch (err) {
        setError(err.message || "Error loading quiz");
        console.error("Error fetching quiz:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [stepId, token, navigate]);

  const handleAnswerChange = (questionIndex, value) => {
    setAnswers({ ...answers, [questionIndex]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      // ✅ FIX: Vérifier que toutes les questions ont une réponse
      const allAnswered = Object.keys(answers).length === step.questions.length &&
        Object.values(answers).every(answer => answer !== "");
      
      if (!allAnswered) {
        setError("Please answer all questions before submitting");
        setSubmitting(false);
        return;
      }

      // ✅ FIX: Soumettre le quiz avec le format correct
      const result = await api.submitQuiz(userId, stepId, answers);
      
      // ✅ FIX: Naviguer vers la page de résultats avec les données
      navigate(`/result/${userId}/${stepId}`, { 
        state: result
      });
    } catch (err) {
      setError(err.message || "Error submitting quiz");
      console.error("Error submitting quiz:", err);
      
      // ✅ FIX: Si erreur 401, rediriger vers login
      if (err.message.includes("401") || err.message.includes("Token")) {
        logout();
        navigate("/login");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const goToPreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const goToNextQuestion = () => {
    if (currentQuestionIndex < step.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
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
        <p>Loading quiz...</p>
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
          onClick={() => navigate(`/dashboard/${userId}`)}
          className="btn-primary"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!step || !step.questions) {
    return <p>Quiz data not found</p>;
  }

  const currentQuestion = step.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === step.questions.length - 1;
  const progressPercentage = ((currentQuestionIndex + 1) / step.questions.length) * 100;

  return (
    <div className="quiz-wrapper" style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      {/* Header */}
      <div className="quiz-header fade-up" style={{ marginBottom: "30px" }}>
        <h1>🎮 {step.step_title}</h1>
        <p>Answer correctly to gain XP and level up!</p>
      </div>

      {/* Progress Bar */}
      <div style={{ marginBottom: "30px" }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px"
        }}>
          <span style={{ fontWeight: "bold" }}>
            Question {currentQuestionIndex + 1} of {step.questions.length}
          </span>
          <span style={{ color: "#64748b" }}>
            {Math.round(progressPercentage)}%
          </span>
        </div>
        <div style={{
          background: "#e2e8f0",
          borderRadius: "8px",
          height: "10px",
          overflow: "hidden"
        }}>
          <div 
            style={{ 
              background: "#3b82f6",
              height: "100%",
              width: `${progressPercentage}%`,
              transition: "width 0.3s ease"
            }}
          ></div>
        </div>
      </div>

      {/* Quiz Form */}
      <form onSubmit={handleSubmit}>
        {/* Question Card */}
        <div className="question-card fade-up" style={{
          background: "#f1f5f9",
          padding: "30px",
          borderRadius: "12px",
          marginBottom: "30px",
          border: "1px solid #cbd5e1"
        }}>
          <div style={{
            background: "#3b82f6",
            color: "white",
            padding: "8px 16px",
            borderRadius: "20px",
            display: "inline-block",
            marginBottom: "20px",
            fontSize: "14px",
            fontWeight: "bold"
          }}>
            Question {currentQuestionIndex + 1}
          </div>
          
          <h2 style={{ marginBottom: "30px", fontSize: "24px", lineHeight: "1.4" }}>
            {currentQuestion.question}
          </h2>

          {/* ✅ FIX: Afficher les options correctement depuis "suggestion" */}
          <div className="answers-grid" style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "15px"
          }}>
            {currentQuestion.suggestion && typeof currentQuestion.suggestion === 'object' ? (
              Object.values(currentQuestion.suggestion).map((option, optIdx) => (
                <label 
                  key={optIdx} 
                  className="answer-card"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "15px",
                    padding: "15px",
                    background: "white",
                    border: "2px solid #cbd5e1",
                    borderRadius: "8px",
                    cursor: "pointer",
                    transition: "all 0.3s",
                    borderColor: answers[currentQuestionIndex] === option ? "#3b82f6" : "#cbd5e1",
                    background: answers[currentQuestionIndex] === option ? "#dbeafe" : "white"
                  }}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestionIndex}`}
                    value={option}
                    checked={answers[currentQuestionIndex] === option}
                    onChange={(e) => handleAnswerChange(currentQuestionIndex, e.target.value)}
                    style={{ cursor: "pointer" }}
                  />
                  <span style={{ fontSize: "16px" }}>{option}</span>
                </label>
              ))
            ) : (
              <p style={{ color: "#dc2626" }}>Question format error</p>
            )}
          </div>
        </div>

        {/* ✅ FIX: Afficher les erreurs */}
        {error && <div style={{
          background: "#fee2e2",
          color: "#991b1b",
          padding: "15px",
          borderRadius: "8px",
          marginBottom: "20px",
          border: "1px solid #fecaca"
        }}>
          {error}
        </div>}

        {/* Navigation Buttons */}
        <div style={{
          display: "flex",
          gap: "15px",
          justifyContent: "space-between",
          marginTop: "30px"
        }}>
          <button
            type="button"
            onClick={goToPreviousQuestion}
            disabled={currentQuestionIndex === 0}
            style={{
              padding: "10px 20px",
              background: currentQuestionIndex === 0 ? "#cbd5e1" : "#64748b",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: currentQuestionIndex === 0 ? "not-allowed" : "pointer",
              fontWeight: "bold",
              opacity: currentQuestionIndex === 0 ? 0.5 : 1
            }}
          >
            ← Previous
          </button>

          {isLastQuestion ? (
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: "10px 30px",
                background: submitting ? "#94a3b8" : "#10b981",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: submitting ? "not-allowed" : "pointer",
                fontWeight: "bold",
                fontSize: "16px"
              }}
            >
              {submitting ? "Submitting..." : "Submit Quiz 🎯"}
            </button>
          ) : (
            <button
              type="button"
              onClick={goToNextQuestion}
              style={{
                padding: "10px 20px",
                background: "#3b82f6",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              Next →
            </button>
          )}
        </div>
      </form>

      {/* Back Button */}
      <div style={{ textAlign: "center", marginTop: "30px" }}>
        <button
          onClick={() => navigate(`/dashboard/${userId}`)}
          style={{
            background: "transparent",
            color: "#3b82f6",
            border: "none",
            cursor: "pointer",
            textDecoration: "underline",
            fontSize: "16px"
          }}
        >
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}
