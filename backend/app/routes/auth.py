from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, HTTPException, Depends, Header
from passlib.context import CryptContext
from jose import jwt, JWTError
from app.config import settings
from app.database import get_db_connection
from app.schemas import UserCreate, UserLogin, UserPreferences

router = APIRouter(prefix="/api/auth", tags=["Authentication"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def get_current_user(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        return None

    token = authorization.split(" ")[1]

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = payload.get("user_id")

        if not user_id:
            return None

        conn = get_db_connection()
        user = conn.execute(
            "SELECT id, username, email, preferred_voice, preferred_theme FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

        conn.close()
        return dict(user) if user else None

    except JWTError:
        return None

@router.post("/signup")
def signup(user: UserCreate):
    conn = get_db_connection()

    existing = conn.execute(
        "SELECT id FROM users WHERE email = ? OR username = ?",
        (user.email, user.username)
    ).fetchone()

    if existing:
        conn.close()
        raise HTTPException(status_code=400, detail="Username ya Email pehle se registered hai.")

    hashed = pwd_context.hash(user.password)
    cursor = conn.cursor()

    cursor.execute(
        "INSERT INTO users (username, email, hashed_password) VALUES (?, ?, ?)",
        (user.username, user.email, hashed)
    )

    conn.commit()
    user_id = cursor.lastrowid
    conn.close()

    token = create_access_token({"user_id": user_id, "username": user.username})

    return {
        "access_token": token,
        "user": {
            "id": user_id,
            "username": user.username,
            "email": user.email,
            "preferred_voice": "hi-IN-SwaraNeural",
            "preferred_theme": "midnight"
        }
    }

@router.post("/login")
def login(creds: UserLogin):
    conn = get_db_connection()
    user = conn.execute(
        "SELECT * FROM users WHERE email = ?",
        (creds.email,)
    ).fetchone()

    conn.close()

    if not user or not pwd_context.verify(creds.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid email ya password.")

    token = create_access_token({"user_id": user["id"], "username": user["username"]})

    return {
        "access_token": token,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "email": user["email"],
            "preferred_voice": user["preferred_voice"],
            "preferred_theme": user["preferred_theme"]
        }
    }

@router.put("/preferences")
def update_preferences(prefs: UserPreferences, current_user: dict = Depends(get_current_user)):
    if not current_user:
        return {"status": "guest_updated", "preferences": prefs}

    conn = get_db_connection()

    if prefs.preferred_voice:
        conn.execute(
            "UPDATE users SET preferred_voice = ? WHERE id = ?",
            (prefs.preferred_voice, current_user["id"])
        )

    if prefs.preferred_theme:
        conn.execute(
            "UPDATE users SET preferred_theme = ? WHERE id = ?",
            (prefs.preferred_theme, current_user["id"])
        )

    conn.commit()
    conn.close()

    return {"status": "updated", "preferences": prefs}
