import sqlite3
from pathlib import Path
from werkzeug.security import generate_password_hash, check_password_hash

DB_PATH = Path(__file__).parent / "spoofytunes.db"


def get_connection():
    return sqlite3.connect(DB_PATH)


def init_db():
    conn = get_connection()
    conn.execute(
        """CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )"""
    )
    conn.commit()
    conn.close()


def create_user(username, email, password):
    if not username or not email or not password:
        return False, "Username, email, and password are required."
    if len(password) < 6:
        return False, "Password must be at least 6 characters."
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
            (username.strip(), email.strip(), generate_password_hash(password)),
        )
        conn.commit()
        return True, cur.lastrowid
    except sqlite3.IntegrityError as e:
        if "UNIQUE" in str(e) and "username" in str(e).lower():
            return False, "Username already taken."
        if "UNIQUE" in str(e) and "email" in str(e).lower():
            return False, "Email already in use."
        return False, "Username or email already in use."
    finally:
        conn.close()


def get_user_by_id(user_id):
    conn = get_connection()
    row = conn.execute(
        "SELECT id, username, email FROM users WHERE id = ?", (user_id,)
    ).fetchone()
    conn.close()
    if not row:
        return None
    return {"id": row[0], "username": row[1], "email": row[2]}


def get_user_by_email_and_password(email, password):
    conn = get_connection()
    row = conn.execute(
        "SELECT id, username, email, password_hash FROM users WHERE email = ?",
        (email.strip(),),
    ).fetchone()
    conn.close()
    if not row or not check_password_hash(row[3], password):
        return None
    return {"id": row[0], "username": row[1], "email": row[2]}
