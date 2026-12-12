"""Authentication API routes backed by SQLite users and auth_sessions."""

from __future__ import annotations

import re
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from flask import Blueprint, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash

from app.models.database import get_db

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
SESSION_TTL_DAYS = 7


def _extract_bearer_token() -> str | None:
    header = request.headers.get("Authorization", "")
    if header.startswith("Bearer "):
        return header[7:].strip() or None
    return None


def _get_current_user():
    token = _extract_bearer_token()
    if not token:
        return None, None
    db = get_db()
    row = db.execute(
        """
        SELECT u.id, u.full_name, u.email, u.created_at, s.expires_at
        FROM auth_sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ?
        """,
        (token,),
    ).fetchone()
    if row is None:
        return None, None
    try:
        exp = datetime.fromisoformat(row["expires_at"])
        if exp < datetime.now(timezone.utc):
            db.execute("DELETE FROM auth_sessions WHERE token = ?", (token,))
            db.commit()
            return None, None
    except Exception:
        return None, None
    return {
        "id": row["id"],
        "full_name": row["full_name"],
        "email": row["email"],
        "created_at": row["created_at"],
    }, token


@auth_bp.post("/register")
def register():
    body = request.get_json(silent=True) or {}
    full_name = (body.get("full_name") or "").strip()
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""

    if not full_name:
        return jsonify({"error": "Validation Error", "message": "Full name is required."}), 400
    if not email or not EMAIL_RE.match(email):
        return jsonify({"error": "Validation Error", "message": "Please enter a valid email address."}), 400
    if len(password) < 8:
        return jsonify(
            {"error": "Validation Error", "message": "Password must be at least 8 characters long."}
        ), 400

    db = get_db()
    existing = db.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
    if existing is not None:
        return jsonify(
            {"error": "Conflict", "message": "An account with this email already exists."}
        ), 409

    user_id = f"usr-{uuid.uuid4().hex[:12]}"
    pw_hash = generate_password_hash(password)
    db.execute(
        "INSERT INTO users (id, full_name, email, password_hash) VALUES (?, ?, ?, ?)",
        (user_id, full_name, email, pw_hash),
    )

    token = secrets.token_urlsafe(32)
    expires_at = (datetime.now(timezone.utc) + timedelta(days=SESSION_TTL_DAYS)).isoformat()
    db.execute(
        "INSERT INTO auth_sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
        (token, user_id, expires_at),
    )
    db.commit()

    return (
        jsonify(
            {
                "token": token,
                "user": {
                    "id": user_id,
                    "full_name": full_name,
                    "email": email,
                },
            }
        ),
        201,
    )


@auth_bp.post("/login")
def login():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""

    if not email or not EMAIL_RE.match(email):
        return jsonify({"error": "Validation Error", "message": "Please enter a valid email address."}), 400
    if not password:
        return jsonify({"error": "Validation Error", "message": "Password is required."}), 400

    db = get_db()
    user = db.execute(
        "SELECT id, full_name, email, password_hash FROM users WHERE email = ?",
        (email,),
    ).fetchone()
    if user is None or not check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Unauthorized", "message": "Invalid email or password."}), 401

    token = secrets.token_urlsafe(32)
    expires_at = (datetime.now(timezone.utc) + timedelta(days=SESSION_TTL_DAYS)).isoformat()
    db.execute(
        "INSERT INTO auth_sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
        (token, user["id"], expires_at),
    )
    db.commit()

    return (
        jsonify(
            {
                "token": token,
                "user": {
                    "id": user["id"],
                    "full_name": user["full_name"],
                    "email": user["email"],
                },
            }
        ),
        200,
    )


@auth_bp.get("/me")
def me():
    user, _ = _get_current_user()
    if user is None:
        return jsonify({"error": "Unauthorized", "message": "Authentication required."}), 401
    return jsonify({"user": user}), 200


@auth_bp.post("/logout")
def logout():
    token = _extract_bearer_token()
    if token:
        db = get_db()
        db.execute("DELETE FROM auth_sessions WHERE token = ?", (token,))
        db.commit()
    return jsonify({"status": "logged_out"}), 200
