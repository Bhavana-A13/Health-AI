import os
import secrets
import urllib.parse
from datetime import timedelta

import requests
from flask import Flask, jsonify, request, session, redirect, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
from werkzeug.security import generate_password_hash

from database import get_db, initialize_database
from ai_assistant import generate_health_answer

load_dotenv()

app = Flask(__name__, static_folder=".", static_url_path="")
app.config.update(
    SECRET_KEY=os.getenv("SECRET_KEY") or os.getenv("FLASK_SECRET_KEY") or "development-only-change-me",
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.getenv("COOKIE_SECURE", "false").lower() == "true",
    PERMANENT_SESSION_LIFETIME=timedelta(days=30),
)
configured_origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5000,http://127.0.0.1:5000,http://localhost:5500,http://127.0.0.1:5500").split(",") if origin.strip()]
CORS(app, supports_credentials=True, origins=configured_origins)
initialize_database()


def current_user_id():
    return session.get("user_id")


def require_user():
    user_id = current_user_id()
    if not user_id:
        return None
    with get_db() as db:
        return db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()


def issue_session(user_id):
    existing_csrf = session.get("csrf_token")
    session.clear()
    session.permanent = True
    session["user_id"] = user_id
    session["csrf_token"] = existing_csrf or secrets.token_urlsafe(32)


def csrf_ok():
    if request.method in ("GET", "HEAD", "OPTIONS"):
        return True
    supplied = request.headers.get("X-CSRF-Token") or request.form.get("csrf_token")
    return supplied and secrets.compare_digest(supplied, session.get("csrf_token", ""))


@app.before_request
def protect_mutating_requests():
    if request.path.startswith("/api/") and request.method in ("POST", "PUT", "PATCH", "DELETE"):
        if request.path.startswith("/api/auth/google"):
            return None
        if not csrf_ok():
            return jsonify(error="Invalid or missing CSRF token."), 403


@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/api/csrf")
def csrf():
    if not session.get("csrf_token"):
        session["csrf_token"] = secrets.token_urlsafe(32)
    return jsonify(csrf_token=session["csrf_token"])


@app.route("/api/auth/me")
def auth_me():
    user = require_user()
    if not user:
        return jsonify(logged_in=False), 401
    return jsonify(logged_in=True, user={"id": user["id"], "name": user["full_name"], "email": user["email"], "provider": user["auth_provider"]})


@app.route("/api/auth/signup", methods=["POST"])
def signup():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if len(name) < 2:
        return jsonify(error="Please enter your full name."), 400
    if "@" not in email or "." not in email:
        return jsonify(error="Please enter a valid email address."), 400
    if len(password) < 8:
        return jsonify(error="Password must be at least 8 characters."), 400

    with get_db() as db:
        existing = db.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if existing:
            return jsonify(error="An account with this email already exists."), 409
        cursor = db.execute(
            "INSERT INTO users(full_name,email,password_hash,auth_provider) VALUES(?,?,?,?)",
            (name, email, generate_password_hash(password), "email"),
        )
        user_id = cursor.lastrowid

    issue_session(user_id)
    return jsonify(message="Account created successfully.", user={"name": name, "email": email})


@app.route("/api/auth/logout", methods=["POST"])
def logout():
    user_id = current_user_id()
    if user_id:
        with get_db() as db:
            db.execute("DELETE FROM users WHERE id = ?", (user_id,))

    session.clear()
    response = jsonify(message="Logged out successfully.")
    response.delete_cookie(app.config.get("SESSION_COOKIE_NAME", "session"))
    return response


@app.route("/api/auth/google")
def google_auth_start():
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    redirect_uri = os.getenv("GOOGLE_REDIRECT_URI")
    if not client_id or not redirect_uri:
        return jsonify(error="Google OAuth is not configured on the server."), 503
    state = secrets.token_urlsafe(32)
    session["oauth_state"] = state
    params = {
        "client_id": client_id,
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "access_type": "offline",
        "prompt": "select_account",
    }
    return redirect("https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode(params))


@app.route("/api/auth/google/callback")
def google_auth_callback():
    code = request.args.get("code")
    state = request.args.get("state")
    if not code or not state or not secrets.compare_digest(state, session.get("oauth_state", "")):
        return jsonify(error="Google authentication failed: invalid state or response."), 400

    token_response = requests.post("https://oauth2.googleapis.com/token", data={
        "code": code,
        "client_id": os.getenv("GOOGLE_CLIENT_ID"),
        "client_secret": os.getenv("GOOGLE_CLIENT_SECRET"),
        "redirect_uri": os.getenv("GOOGLE_REDIRECT_URI"),
        "grant_type": "authorization_code",
    }, timeout=20)
    if not token_response.ok:
        return jsonify(error="Google authentication could not be completed."), 502

    id_token = token_response.json().get("id_token")
    verify_response = requests.get("https://oauth2.googleapis.com/tokeninfo", params={"id_token": id_token}, timeout=20)
    if not verify_response.ok:
        return jsonify(error="Google account verification failed."), 401
    profile = verify_response.json()
    audience = profile.get("aud")
    issuer = profile.get("iss")
    if audience != os.getenv("GOOGLE_CLIENT_ID") or issuer not in ("accounts.google.com", "https://accounts.google.com"):
        return jsonify(error="Google account verification failed."), 401
    if str(profile.get("email_verified", "false")).lower() not in ("true", "1"):
        return jsonify(error="Google did not verify this email address."), 401

    google_id = profile.get("sub")
    email = str(profile.get("email", "")).strip().lower()
    name = str(profile.get("name") or email.split("@")[0]).strip()
    if not google_id or not email:
        return jsonify(error="Google did not provide an email account."), 400

    with get_db() as db:
        user = db.execute("SELECT * FROM users WHERE google_account_id = ? OR email = ?", (google_id, email)).fetchone()
        if user:
            db.execute("UPDATE users SET google_account_id = COALESCE(google_account_id, ?), auth_provider = CASE WHEN auth_provider = 'email' THEN 'email+google' ELSE auth_provider END, updated_at=CURRENT_TIMESTAMP WHERE id=?", (google_id, user["id"]))
            user_id = user["id"]
        else:
            cursor = db.execute("INSERT INTO users(full_name,email,password_hash,google_account_id,auth_provider) VALUES(?,?,?,?,?)", (name, email, None, google_id, "google"))
            user_id = cursor.lastrowid

    session.pop("oauth_state", None)
    issue_session(user_id)
    return redirect("/")


@app.route("/api/profile", methods=["GET", "PUT"])
def profile():
    user = require_user()
    if not user:
        return jsonify(error="Authentication required."), 401
    if request.method == "PUT":
        data = request.get_json(silent=True) or {}
        name = str(data.get("name", "")).strip()
        if len(name) < 2:
            return jsonify(error="Please enter at least 2 characters."), 400
        with get_db() as db:
            db.execute("UPDATE users SET full_name=?, updated_at=CURRENT_TIMESTAMP WHERE id=?", (name, user["id"]))
        return jsonify(message="Profile updated.", user={"name": name, "email": user["email"]})
    return jsonify(user={"name": user["full_name"], "email": user["email"], "provider": user["auth_provider"], "created_at": user["created_at"]})


@app.route("/api/conversations", methods=["GET"])
def conversations():
    user = require_user()
    if not user:
        return jsonify(error="Authentication required."), 401
    with get_db() as db:
        rows = db.execute("SELECT id,title,created_at,updated_at FROM conversations WHERE user_id=? ORDER BY updated_at DESC", (user["id"],)).fetchall()
    return jsonify(conversations=[dict(row) for row in rows])


@app.route("/api/conversations/<int:conversation_id>", methods=["GET", "DELETE"])
def conversation(conversation_id):
    user = require_user()
    if not user:
        return jsonify(error="Authentication required."), 401
    with get_db() as db:
        record = db.execute("SELECT id FROM conversations WHERE id=? AND user_id=?", (conversation_id, user["id"])).fetchone()
        if not record:
            return jsonify(error="Conversation not found."), 404
        if request.method == "DELETE":
            db.execute("DELETE FROM conversations WHERE id=?", (conversation_id,))
            return jsonify(message="Conversation deleted.")
        messages = db.execute("SELECT sender,content,timestamp FROM messages WHERE conversation_id=? ORDER BY id", (conversation_id,)).fetchall()
    return jsonify(messages=[dict(row) for row in messages])


@app.route("/api/conversations/<int:conversation_id>/save", methods=["POST"])
def save_conversation(conversation_id):
    user = require_user()
    if not user:
        return jsonify(error="Authentication required."), 401
    with get_db() as db:
        record = db.execute("SELECT id FROM conversations WHERE id=? AND user_id=?", (conversation_id, user["id"])).fetchone()
        if not record:
            return jsonify(error="Conversation not found."), 404
        db.execute("INSERT OR IGNORE INTO saved_conversations(user_id,conversation_id) VALUES(?,?)", (user["id"], conversation_id))
    return jsonify(message="Conversation saved.")



@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}

    question = str(data.get("message", "")).strip()

    if not question:
        return jsonify(error="Please enter a health question."), 400

    if len(question) > 2000:
        return jsonify(error="Please keep your question under 2000 characters."), 400

    # Get conversation history from the visitor's browser
    raw_history = data.get("history", [])

    if not isinstance(raw_history, list):
        return jsonify(error="Invalid conversation history."), 400

    history = []

    for item in raw_history[-10:]:
        if not isinstance(item, dict):
            continue

        role = item.get("role")
        content = item.get("content")

        if role in ("user", "assistant") and isinstance(content, str):
            content = content.strip()

            if content and len(content) <= 2000:
                history.append({
                    "role": role,
                    "content": content
                })

    # Generate the AI response using Groq
    answer, error = generate_health_answer(question, history)

    if error:
        return jsonify(error=error), 502


    return jsonify(answer=answer)

@app.route("/api/health/topics")
def health_topics():
    return jsonify(topics=[
        {"id":"nutrition","title":"Nutrition","suggestions":["What is a balanced diet?","Which foods provide vitamin B12?"]},
        {"id":"fitness","title":"Fitness","suggestions":["What exercise is safe for beginners?","How much movement should adults aim for?"]},
        {"id":"sleep","title":"Sleep","suggestions":["How can I improve sleep hygiene?","Why is regular sleep timing important?"]},
        {"id":"mental","title":"Mental Wellness","suggestions":["How can I manage everyday stress?","What simple mindfulness exercise can I try?"]},
        {"id":"general","title":"General Health","suggestions":["Why might someone get frequent headaches?","How do I read basic blood test terms?"]},
        {"id":"preventive","title":"Preventive Care","suggestions":["Why are routine checkups useful?","How can I maintain personal hygiene?"]}
    ])


# @app.route("/api/health/explain", methods=["POST"])
# def explain_health_term():
#     user = require_user()
#     if not user:
#         return jsonify(error="Authentication required."), 401
#     data = request.get_json(silent=True) or {}
#     term = str(data.get("term", "")).strip()
#     if not term:
#         return jsonify(error="Please enter a health term."), 400
#     prompt = f"Explain the health or medical term '{term}' clearly. Include simple meaning, common context or causes, general prevention where appropriate, and when to seek professional advice."
#     answer, error = generate_health_answer(prompt, [])
#     if error:
#         return jsonify(error=error), 502
#     return jsonify(answer=answer)


@app.route("/api/health/explain", methods=["POST"])
def explain_health_term():
    data = request.get_json(silent=True) or {}

    term = str(data.get("term", "")).strip()

    if not term:
        return jsonify(error="Please enter a health term."), 400

    if len(term) > 200:
        return jsonify(error="Please enter a shorter health term."), 400

    prompt = (
        f"Explain the health or medical term '{term}' clearly. "
        "Include simple meaning, common context or causes, "
        "general prevention where appropriate, and when to seek "
        "professional advice."
    )

    answer, error = generate_health_answer(prompt, [])

    if error:
        return jsonify(error=error), 502

    return jsonify(answer=answer)


@app.errorhandler(404)
def not_found(_error):
    return jsonify(error="Resource not found."), 404


@app.errorhandler(500)
def server_error(_error):
    return jsonify(error="An unexpected server error occurred."), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=os.getenv("FLASK_DEBUG", "false").lower() == "true")
