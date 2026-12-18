from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
import hashlib
import logging
import secrets
import smtplib
from urllib.parse import quote

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select, update
from sqlalchemy.orm import Session
from app.api.deps import get_current_user, get_db
from app.core.config import settings
from app.core.security import create_access_token, hash_password, verify_password
from app.models.organization import Organization
from app.models.password_reset import PasswordResetToken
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
    message.set_content(
        "We received a request to reset your EduConnect password. "
        f"Use this link within one hour:\n\n{reset_url}\n\n"
        "If you did not request this, you can ignore this message."
    )
    with smtplib.SMTP(settings.mail_host, settings.mail_port, timeout=15) as server:
        if settings.mail_starttls:
            server.starttls()
        if settings.mail_username:
            server.login(settings.mail_username, settings.mail_password or "")
        server.send_message(message)


@router.post("/register", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    email = str(payload.email).lower()
    existing = db.scalar(select(User).where(User.email == email))
    if existing:
        raise HTTPException(status_code=409, detail="Email is already registered")

    role = UserRole(payload.role)
    user = User(
        name=payload.name,
        email=email,
        hashed_password=hash_password(payload.password),
        role=role,
    )
    db.add(user)
    db.flush()
    if role == UserRole.ORGANIZATION:
        db.add(Organization(user_id=user.id, name=payload.organization_name or payload.name))
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == str(payload.email).lower()))
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    token = create_access_token(subject=str(user.id), role=user.role.value)
    return TokenResponse(access_token=token)


@router.post("/token", response_model=TokenResponse, include_in_schema=False)
def oauth2_login(
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = db.scalar(select(User).where(User.email == form.username.lower()))
    if not user or not verify_password(form.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return TokenResponse(
        access_token=create_access_token(subject=str(user.id), role=user.role.value)
    )


@router.get("/me", response_model=UserPublic)
def read_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/forgot-password", response_model=AuthMessage)
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    email = str(payload.email).lower()
    user = db.scalar(select(User).where(User.email == email))
    reset_url = None
    if user is not None:
        now = datetime.now(timezone.utc)
        db.execute(update(PasswordResetToken).where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.used_at.is_(None),
        ).values(used_at=now))
        token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        db.add(PasswordResetToken(
            user_id=user.id,
            token_hash=token_hash,
            expires_at=now + timedelta(hours=1),
            created_at=now,
        ))
        db.commit()
        link = f"{settings.frontend_base_url.rstrip('/')}/reset-password?token={quote(token)}"
        try:
            _send_password_reset_email(email, link)
        except Exception:
            logger.exception("Could not send password reset email")
            if settings.app_env.lower() == "development":
                logger.warning("Password reset link for %s: %s", email, link)
        if settings.app_env.lower() == "development":
            reset_url = link
    return AuthMessage(
        message="If an account exists for that email, password reset instructions have been sent.",
        reset_url=reset_url,
    )


@router.post("/reset-password", response_model=AuthMessage)
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    token_hash = hashlib.sha256(payload.token.encode()).hexdigest()
    reset_token = db.scalar(select(PasswordResetToken).where(
        PasswordResetToken.token_hash == token_hash,
        PasswordResetToken.used_at.is_(None),
        PasswordResetToken.expires_at > now,
    ))
    if reset_token is None:
        raise HTTPException(status_code=400, detail="Reset link is invalid or has expired")

    user = db.get(User, reset_token.user_id)
    if user is None:
        raise HTTPException(status_code=400, detail="Reset link is invalid or has expired")
    user.hashed_password = hash_password(payload.new_password)
    reset_token.used_at = now
    db.execute(update(PasswordResetToken).where(
        PasswordResetToken.user_id == user.id,
        PasswordResetToken.used_at.is_(None),
    ).values(used_at=now))
    db.commit()
    return AuthMessage(message="Password reset successfully. You can now sign in.")
