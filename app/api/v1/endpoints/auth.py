from datetime import timedelta
from email.message import EmailMessage
import hashlib
import logging
import secrets
import smtplib
from urllib.parse import quote

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm

from app.api.deps import get_current_user, get_db
from app.core.config import settings
from app.core.security import create_access_token, hash_password, verify_password
from app.db.documents import next_id, now_utc, public_document
from app.models.user import User, UserRole
from app.schemas.auth import AuthMessage, ForgotPasswordRequest, LoginRequest, ResetPasswordRequest, TokenResponse
from app.schemas.user import UserPublic, UserRegister

router = APIRouter()
logger = logging.getLogger(__name__)


def _send_password_reset_email(email: str, reset_url: str) -> None:
    if not settings.mail_host:
        if settings.app_env.lower() == "development":
            logger.warning("Password reset link for %s: %s", email, reset_url)
            return
        raise RuntimeError("SMTP is not configured")
    message = EmailMessage()
    message["Subject"] = "Reset your EduConnect password"
    message["From"] = settings.mail_from
    message["To"] = email
    message.set_content(f"Use this link within one hour:\n\n{reset_url}\n")
    with smtplib.SMTP(settings.mail_host, settings.mail_port, timeout=15) as server:
        if settings.mail_starttls:
            server.starttls()
        if settings.mail_username:
            server.login(settings.mail_username, settings.mail_password or "")
        server.send_message(message)


def _public_user(document: dict, db) -> dict:
    result = public_document(document)
    result["organization_name"] = result.get("organization_name")
    return result


@router.post("/register", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, db=Depends(get_db)):
    email = str(payload.email).lower()
    if db.users.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="Email is already registered")
    role = UserRole(payload.role)
    user = {
        "id": next_id("users"), "name": payload.name, "email": email,
        "hashed_password": hash_password(payload.password), "role": role.value,
        "organization_name": payload.organization_name if role == UserRole.ORGANIZATION else None,
        "created_at": now_utc(), "enabled": True,
    }
    try:
        db.users.insert_one(user)
    except Exception as exc:
        if db.users.find_one({"email": email}):
            raise HTTPException(status_code=409, detail="Email is already registered") from exc
        raise
    return _public_user(user, db)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db=Depends(get_db)):
    user = db.users.find_one({"email": str(payload.email).lower()})
    if not user or not verify_password(payload.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return TokenResponse(access_token=create_access_token(subject=str(user["id"]), role=user["role"]))


@router.post("/token", response_model=TokenResponse, include_in_schema=False)
def oauth2_login(form: OAuth2PasswordRequestForm = Depends(), db=Depends(get_db)):
    user = db.users.find_one({"email": form.username.lower()})
    if not user or not verify_password(form.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return TokenResponse(access_token=create_access_token(subject=str(user["id"]), role=user["role"]))


@router.get("/me", response_model=UserPublic)
def read_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/forgot-password", response_model=AuthMessage)
def forgot_password(payload: ForgotPasswordRequest, db=Depends(get_db)):
    user = db.users.find_one({"email": str(payload.email).lower()})
    reset_url = None
    if user:
        now = now_utc()
        db.password_reset_tokens.update_many(
            {"user_id": user["id"], "used_at": None}, {"$set": {"used_at": now}}
        )
        token = secrets.token_urlsafe(32)
        db.password_reset_tokens.insert_one({
            "user_id": user["id"], "token_hash": hashlib.sha256(token.encode()).hexdigest(),
            "expires_at": now + timedelta(hours=1), "used_at": None, "created_at": now,
        })
        link = f"{settings.frontend_base_url.rstrip('/')}/reset-password?token={quote(token)}"
        try:
            _send_password_reset_email(user["email"], link)
        except Exception:
            logger.exception("Could not send password reset email")
            if settings.app_env.lower() == "development":
                logger.warning("Password reset link for %s: %s", user["email"], link)
        if settings.app_env.lower() == "development":
            reset_url = link
    return AuthMessage(message="If an account exists for that email, password reset instructions have been sent.", reset_url=reset_url)


@router.post("/reset-password", response_model=AuthMessage)
def reset_password(payload: ResetPasswordRequest, db=Depends(get_db)):
    now = now_utc()
    token_hash = hashlib.sha256(payload.token.encode()).hexdigest()
    token = db.password_reset_tokens.find_one({"token_hash": token_hash, "used_at": None, "expires_at": {"$gt": now}})
    if not token:
        raise HTTPException(status_code=400, detail="Reset link is invalid or has expired")
    user = db.users.find_one({"id": token["user_id"]})
    if not user:
        raise HTTPException(status_code=400, detail="Reset link is invalid or has expired")
    db.users.update_one({"id": user["id"]}, {"$set": {"hashed_password": hash_password(payload.new_password)}})
    db.password_reset_tokens.update_many({"user_id": user["id"], "used_at": None}, {"$set": {"used_at": now}})
    return AuthMessage(message="Password reset successfully. You can now sign in.")
