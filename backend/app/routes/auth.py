
import os
import re
import hashlib
import secrets
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import APIRouter, HTTPException, Request, Response, Depends
from pydantic import BaseModel, Field
from pymongo.errors import DuplicateKeyError

from app.database.mongodb import users_collection


router = APIRouter(prefix="/api/auth", tags=["Authentication"])

SECRET_KEY = os.getenv("AUTH_SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("AUTH_SECRET_KEY is missing from backend .env")

ALGORITHM = "HS256"
SESSION_DAYS = 7
COOKIE_NAME = "finmatch_session"

COOKIE_SECURE = os.getenv(
    "COOKIE_SECURE", "false"
).lower() == "true"

COOKIE_SAMESITE = os.getenv(
    "COOKIE_SAMESITE", "lax"
).lower()


class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: str
    password: str


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str


def normalize_email(email: str) -> str:
    email = email.strip().lower()
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(status_code=400, detail="Enter a valid email address")
    return email


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    hashed = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=16384,
        r=8,
        p=1,
    )
    return salt.hex() + ":" + hashed.hex()


def verify_password(password: str, stored: str) -> bool:
    try:
        salt_hex, hash_hex = stored.split(":")
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(hash_hex)

        actual = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt,
            n=16384,
            r=8,
            p=1,
        )
        return secrets.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


def public_user(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "created_at": user.get("created_at"),
    }


def create_session(user_id: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "iat": now,
        "exp": now + timedelta(days=SESSION_DAYS),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def set_session_cookie(response: Response, user_id: str):
    token = create_session(user_id)

    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        max_age=SESSION_DAYS * 24 * 60 * 60,
        path="/",
    )


def get_current_user(request: Request):
    token = request.cookies.get(COOKIE_NAME)

    if not token:
        raise HTTPException(status_code=401, detail="Please log in")

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
        )
        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid session")

    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Session expired. Please log in.")

    from bson import ObjectId

    try:
        user = users_collection.find_one({"_id": ObjectId(user_id)})
    except Exception:
        user = None

    if not user:
        raise HTTPException(status_code=401, detail="User account not found")

    return user


@router.post("/signup")
def signup(data: SignupRequest, response: Response):
    email = normalize_email(data.email)

    if len(data.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters",
        )

    user = {
        "name": data.name.strip(),
        "email": email,
        "password_hash": hash_password(data.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    try:
        result = users_collection.insert_one(user)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists",
        )

    user["_id"] = result.inserted_id
    set_session_cookie(response, str(result.inserted_id))

    return {
        "message": "Account created successfully",
        "user": public_user(user),
    }


@router.post("/login")
def login(data: LoginRequest, response: Response):
    email = normalize_email(data.email)

    user = users_collection.find_one({"email": email})

    if not user or not verify_password(
        data.password,
        user.get("password_hash", ""),
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password",
        )

    set_session_cookie(response, str(user["_id"]))

    return {
        "message": "Login successful",
        "user": public_user(user),
    }


@router.get("/me")
def get_profile(user: dict = Depends(get_current_user)):
    return {"user": public_user(user)}


@router.put("/profile")
def update_profile(
    data: ProfileUpdate,
    user: dict = Depends(get_current_user),
):
    email = normalize_email(data.email)

    existing = users_collection.find_one({
        "email": email,
        "_id": {"$ne": user["_id"]},
    })

    if existing:
        raise HTTPException(
            status_code=409,
            detail="This email is already registered",
        )

    users_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {
            "name": data.name.strip(),
            "email": email,
        }},
    )

    updated_user = users_collection.find_one({"_id": user["_id"]})

    return {
        "message": "Profile updated successfully",
        "user": public_user(updated_user),
    }


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(
        key=COOKIE_NAME,
        path="/",
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
    )

    return {"message": "Logged out successfully"}
