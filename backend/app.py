from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from flask_cors import CORS
from functools import wraps
from datetime import datetime, timedelta
import jwt
import json
import os

os.makedirs("data", exist_ok=True)

app = Flask(__name__)
CORS(app)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///database.db"
app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "secretkey-change-in-production")

db = SQLAlchemy(app)

# =========================
# LOAD JSON
# =========================

try:
    with open("quests.json", "r", encoding="utf-8") as file:
        data = json.load(file)
    steps = data["questionnaire"]["steps"]
except FileNotFoundError:
    print("⚠️  quests.json not found")
    steps = []

# =========================
# USER MODEL
# =========================

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    xp = db.Column(db.Integer, default=0)
    level = db.Column(db.Integer, default=1)
    avatar = db.Column(db.String(100), default="🧙")
    track = db.Column(db.String(100), default="Developer")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "username": self.username,
            "email": self.email,
            "xp": self.xp,
            "level": self.level,
            "avatar": self.avatar,
            "track": self.track,
            "created_at": self.created_at.isoformat()
        }

# =========================
# QUIZ RESULT MODEL
# =========================

class QuizResult(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    step_id = db.Column(db.Integer, nullable=False)
    score = db.Column(db.Integer, nullable=False)
    total = db.Column(db.Integer, nullable=False)
    gained_xp = db.Column(db.Integer, nullable=False)
    completed_at = db.Column(db.DateTime, default=datetime.utcnow)

# =========================
# JWT AUTH HELPERS
# =========================

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({"message": "Token manquant"}), 401
        
        try:
            token = token.split(" ")[1] if " " in token else token
            data = jwt.decode(token, app.config["SECRET_KEY"], algorithms=["HS256"])
            user_id = data["user_id"]
            user = User.query.get(user_id)
            if not user:
                return jsonify({"message": "Utilisateur introuvable"}), 404
        except jwt.ExpiredSignatureError:
            return jsonify({"message": "Token expiré"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"message": "Token invalide"}), 401
        except IndexError:
            return jsonify({"message": "Format de token invalide"}), 401
        
        return f(user_id, *args, **kwargs)
    
    return decorated

def generate_token(user_id):
    token = jwt.encode(
        {
            "user_id": user_id,
            "exp": datetime.utcnow() + timedelta(days=30)
        },
        app.config["SECRET_KEY"],
        algorithm="HS256"
    )
    return token

# =========================
# ROUTES - AUTH
# =========================

@app.route("/api/auth/register", methods=["POST"])
def register():
    """Créer un nouvel utilisateur"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"message": "Données JSON manquantes"}), 400
        
        username = data.get("username")
        email = data.get("email")
        password = data.get("password")
        track = data.get("track", "Developer")
        
        if not all([username, email, password]):
            return jsonify({"message": "Données manquantes"}), 400
        
        existing_user = User.query.filter_by(email=email).first()
        if existing_user:
            return jsonify({"message": "Cet email est déjà utilisé"}), 409
        
        hashed_password = generate_password_hash(password)
        
        avatar_map = {
            "Developer": "🧙",
            "Cyber": "🛡️",
            "Data": "📊"
        }
        
        new_user = User(
            username=username,
            email=email,
            password=hashed_password,
            xp=0,
            level=1,
            avatar=avatar_map.get(track, "🚀"),
            track=track
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        token = generate_token(new_user.id)
        
        return jsonify({
            "message": "Compte créé avec succès",
            "user": new_user.to_dict(),
            "token": token
        }), 201
    
    except Exception as e:
        db.session.rollback()
        print(f"Register Error: {str(e)}")
        return jsonify({"message": f"Erreur: {str(e)}"}), 500

@app.route("/api/auth/login", methods=["POST"])
def login():
    """Connecter un utilisateur"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"message": "Données JSON manquantes"}), 400
        
        email = data.get("email")
        password = data.get("password")
        
        if not email or not password:
            return jsonify({"message": "Email et mot de passe requis"}), 400
        
        user = User.query.filter_by(email=email).first()
        
        if not user or not check_password_hash(user.password, password):
            return jsonify({"message": "Email ou mot de passe incorrect"}), 401
        
        token = generate_token(user.id)
        
        return jsonify({
            "message": "Connexion réussie",
            "user": user.to_dict(),
            "token": token
        }), 200
    
    except Exception as e:
        print(f"Login Error: {str(e)}")
        return jsonify({"message": f"Erreur: {str(e)}"}), 500

# =========================
# ROUTES - USER
# =========================

@app.route("/api/users/<int:user_id>", methods=["GET"])
def get_user(user_id):
    """Récupérer les infos d'un utilisateur"""
    try:
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({"message": "Utilisateur introuvable"}), 404
        
        xp_percentage = min(user.xp, 100) / 100 * 100
        
        return jsonify({
            "user": user.to_dict(),
            "xp_percentage": xp_percentage
        }), 200
    
    except Exception as e:
        print(f"Get User Error: {str(e)}")
        return jsonify({"message": f"Erreur: {str(e)}"}), 500

@app.route("/api/users/<int:user_id>/stats", methods=["GET"])
@token_required
def get_user_stats(user_id):
    """Récupérer les statistiques d'un utilisateur"""
    try:
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({"message": "Utilisateur introuvable"}), 404
        
        quiz_results = QuizResult.query.filter_by(user_id=user_id).all()
        
        total_quizzes = len(quiz_results)
        total_xp_gained = sum(q.gained_xp for q in quiz_results)
        average_score = sum(q.score / q.total * 100 for q in quiz_results) / len(quiz_results) if quiz_results else 0
        
        return jsonify({
            "user": user.to_dict(),
            "stats": {
                "total_quizzes": total_quizzes,
                "total_xp_gained": total_xp_gained,
                "average_score": round(average_score, 2),
                "quizzes": [
                    {
                        "step_id": q.step_id,
                        "score": q.score,
                        "total": q.total,
                        "gained_xp": q.gained_xp,
                        "completed_at": q.completed_at.isoformat()
                    } for q in quiz_results
                ]
            }
        }), 200
    
    except Exception as e:
        print(f"Get Stats Error: {str(e)}")
        return jsonify({"message": f"Erreur: {str(e)}"}), 500

# =========================
# ROUTES - QUESTS
# =========================

@app.route("/api/quests", methods=["GET"])
def get_quests():
    """Récupérer toutes les quêtes"""
    try:
        return jsonify({
            "steps": steps
        }), 200
    
    except Exception as e:
        print(f"Get Quests Error: {str(e)}")
        return jsonify({"message": f"Erreur: {str(e)}"}), 500

@app.route("/api/quests/<int:step_id>", methods=["GET"])
def get_quest(step_id):
    """Récupérer une quête spécifique"""
    try:
        if step_id < 1 or step_id > len(steps):
            return jsonify({"message": "Quête introuvable"}), 404
        
        step = steps[step_id - 1]
        
        return jsonify({
            "step": step
        }), 200
    
    except Exception as e:
        print(f"Get Quest Error: {str(e)}")
        return jsonify({"message": f"Erreur: {str(e)}"}), 500

# =========================
# ROUTES - QUIZ
# =========================

@app.route("/api/quiz/<int:step_id>", methods=["GET"])
def get_quiz(step_id):
    """Récupérer les questions d'un quiz"""
    try:
        if step_id < 1 or step_id > len(steps):
            return jsonify({"message": "Quête introuvable"}), 404
        
        step = steps[step_id - 1]
        return jsonify({"step": step}), 200
    
    except Exception as e:
        print(f"Get Quiz Error: {str(e)}")
        return jsonify({"message": f"Erreur: {str(e)}"}), 500

@app.route("/api/quiz/<int:user_id>/<int:step_id>/submit", methods=["POST"])
@token_required
def submit_quiz(user_id, step_id):
    """Soumettre les réponses d'un quiz"""
    try:
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({"message": "Utilisateur introuvable"}), 404
        
        if step_id < 1 or step_id > len(steps):
            return jsonify({"message": "Quête introuvable"}), 404
        
        data = request.get_json()
        if not data:
            return jsonify({"message": "Données JSON manquantes"}), 400
        
        answers = data.get("answers", {})
        
        step = steps[step_id - 1]
        questions = step["questions"]
        
        score = 0
        gained_xp = 0
        reviews = []
        
        for index, question in enumerate(questions):
            user_answer = answers.get(str(index))
            correct_answer = question["answer"]
            is_correct = user_answer == correct_answer
            
            if is_correct:
                score += 1
                gained_xp += 20
            
            reviews.append({
                "question": question["question"],
                "user_answer": user_answer,
                "correct_answer": correct_answer,
                "solution": question["solution"],
                "correct": is_correct
            })
        
        # Mettre à jour l'utilisateur
        user.xp += gained_xp
        
        # ✅ FIX: Boucle while au lieu de if
        while user.xp >= 100:
            user.level += 1
            user.xp -= 100
        
        # Sauvegarder le résultat du quiz
        quiz_result = QuizResult(
            user_id=user_id,
            step_id=step_id,
            score=score,
            total=len(questions),
            gained_xp=gained_xp
        )
        
        db.session.add(quiz_result)
        db.session.commit()
        
        return jsonify({
            "message": "Quiz soumis avec succès",
            "score": score,
            "total": len(questions),
            "gained_xp": gained_xp,
            "reviews": reviews,
            "user": user.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        print(f"Submit Quiz Error: {str(e)}")
        return jsonify({"message": f"Erreur: {str(e)}"}), 500

# =========================
# ROUTES - LEADERBOARD
# =========================

@app.route("/api/leaderboard", methods=["GET"])
def leaderboard():
    """Récupérer le classement"""
    try:
        limit = request.args.get("limit", 10, type=int)
        users = User.query.order_by(User.level.desc(), User.xp.desc()).limit(limit).all()
        
        leaderboard_data = [
            {
                **user.to_dict(),
                "rank": idx + 1
            }
            for idx, user in enumerate(users)
        ]
        
        return jsonify({
            "leaderboard": leaderboard_data
        }), 200
    
    except Exception as e:
        print(f"Leaderboard Error: {str(e)}")
        return jsonify({"message": f"Erreur: {str(e)}"}), 500

# =========================
# HEALTH CHECK
# =========================

@app.route("/api/health", methods=["GET"])
def health():
    """Vérifier que l'API est opérationnelle"""
    return jsonify({"status": "ok", "message": "API en ligne"}), 200

# =========================
# ERROR HANDLERS
# =========================

@app.errorhandler(404)
def not_found(error):
    return jsonify({"message": "Route non trouvée"}), 404

@app.errorhandler(500)
def server_error(error):
    return jsonify({"message": "Erreur serveur interne"}), 500

@app.before_request
def handle_preflight():
    """Gérer les requêtes OPTIONS pour CORS"""
    if request.method == "OPTIONS":
        return "", 200

# =========================
# MAIN
# =========================

if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    
    app.run(debug=True, host="0.0.0.0", port=9000)
