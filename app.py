import os
from pathlib import Path
from dotenv import load_dotenv
from flask import Flask, request, jsonify, send_from_directory, session, Response

import db
import spotify_api

APP_DIR = Path(__file__).resolve().parent
env_path = APP_DIR / ".env"
load_dotenv(env_path)
if not os.environ.get("SPOTIFY_CLIENT_ID") or not os.environ.get("SPOTIFY_CLIENT_SECRET"):
    print("[App] Spotify credentials not loaded. Check that .env exists in:", APP_DIR)
else:
    print("[App] Spotify credentials loaded from .env")
STATIC_DIR = APP_DIR / "Spoofytunes-main" / "Spoofytunes-main"

app = Flask(__name__, static_folder=str(STATIC_DIR), static_url_path="")
app.secret_key = os.environ.get("SECRET_KEY", "dev-secret-change-in-production")


@app.route("/")
def index():
    return send_from_directory(STATIC_DIR, "index.html")


@app.route("/create-account")
def create_account_page():
    return send_from_directory(STATIC_DIR, "create-account.html")


@app.route("/login")
def login_page():
    return send_from_directory(STATIC_DIR, "login.html")


@app.route("/api/me")
def api_me():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"user": None}), 200
    user = db.get_user_by_id(user_id)
    if not user:
        session.pop("user_id", None)
        return jsonify({"user": None}), 200
    return jsonify({"user": user}), 200


@app.route("/api/logout", methods=["POST"])
def api_logout():
    session.pop("user_id", None)
    return jsonify({"ok": True}), 200


@app.route("/api/login", methods=["POST"])
def api_login():
    data = request.get_json(force=True, silent=True) or {}
    email = data.get("email", "").strip()
    password = data.get("password", "")
    if not email or not password:
        return jsonify({"ok": False, "message": "Email and password are required."}), 400
    user = db.get_user_by_email_and_password(email, password)
    if not user:
        return jsonify({"ok": False, "message": "Invalid email or password."}), 401
    session["user_id"] = user["id"]
    return jsonify({"ok": True, "user": user}), 200


@app.route("/api/create-account", methods=["POST"])
def api_create_account():
    data = request.get_json(force=True, silent=True) or {}
    username = data.get("username", "").strip()
    email = data.get("email", "").strip()
    password = data.get("password", "")
    success, result = db.create_user(username, email, password)
    if success:
        session["user_id"] = result
        return jsonify({"ok": True, "message": "Account created."}), 201
    return jsonify({"ok": False, "message": result}), 400


DEMO_AUDIO_URL = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"

DEMO_TRACKS = [
    {"name": "Demo Track 1", "preview_url": DEMO_AUDIO_URL, "external_url": "", "download_url": "/api/demo-audio"},
    {"name": "Demo Track 2", "preview_url": DEMO_AUDIO_URL, "external_url": "", "download_url": "/api/demo-audio"},
    {"name": "Demo Track 3", "preview_url": DEMO_AUDIO_URL, "external_url": "", "download_url": "/api/demo-audio"},
]


@app.route("/api/demo-audio")
def api_demo_audio():
    import urllib.request
    try:
        req = urllib.request.Request(DEMO_AUDIO_URL, headers={"User-Agent": "Spoofytunes/1.0"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = resp.read()
        return Response(data, mimetype="audio/mpeg", headers={"Content-Disposition": "attachment; filename=demo-track.mp3"})
    except Exception as e:
        return jsonify({"error": str(e)}), 502


@app.route("/api/artist/<artist_id>/tracks")
def api_artist_tracks(artist_id):
    tracks, err = spotify_api.get_artist_top_tracks(artist_id)
    if err:
        return jsonify({"tracks": DEMO_TRACKS, "error": err}), 200
    return jsonify({"tracks": tracks}), 200


@app.route("/api/search")
def api_search():
    q = (request.args.get("q") or "").strip()
    if not q:
        return jsonify({"artists": [], "fallback": True}), 200
    artists = spotify_api.search_artists(q, limit=10)
    if artists:
        return jsonify({"artists": artists, "fallback": False}), 200
    return jsonify({"artists": [], "fallback": True}), 200


if __name__ == "__main__":
    db.init_db()
    app.run(host="0.0.0.0", port=8080, debug=True)
