# HealthAI - AI Health Information Assistant

A complete vanilla HTML/CSS/JavaScript frontend with a modular Python Flask backend.

## Quick start

1. Install dependencies:
   pip install -r requirements.txt
2. Copy .env.example to .env.
3. Set SECRET_KEY and GROQ_API_KEY.
4. For Google login, create a Google OAuth 2.0 Web client and set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REDIRECT_URI.
5. Start the server:
   python app.py
6. Open http://127.0.0.1:5000

## Google setup

In Google Cloud Console, create OAuth 2.0 credentials (Web application). Add this authorized redirect URI:
http://127.0.0.1:5000/api/auth/google/callback

## Important files

- app.py: Flask routes and session/authentication handling
- database.py: SQLite schema and database connection
- ai_assistant.py: Groq integration, filtering and medical safety prompts
- index.html / style.css / script.js: preserved dashboard plus authentication, chat, profile and history
- manifest.json / service-worker.js: installable PWA support

The Groq and Google secrets are read only on the Flask server and must never be placed in JavaScript or committed to Git.
