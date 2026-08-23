from sqlalchemy import select
from sqlalchemy.orm import Session
from app import models
from app.core.security import hash_password, verify_password


def get_user_by_email(db: Session, email: str) -> models.User | None:
    stmt = select(models.User).where(models.User.email == email)
    return db.scalar(stmt)


def get_user_by_username(db: Session, username: str) -> models.User | None:
    stmt = select(models.User).where(models.User.username == username)
    return db.scalar(stmt)


def get_user_by_id(db: Session, user_id: int) -> models.User | None:
    stmt = select(models.User).where(models.User.id == user_id)
    return db.scalar(stmt)


def create_user(db: Session, username: str, email: str, password: str) -> models.User:
    if get_user_by_email(db, email):
        raise ValueError("Email already registered")

    if get_user_by_username(db, username):
        raise ValueError("Username already taken")

    hashed_password = hash_password(password)

    user = models.User(
        username=username,
        email=email,
        password=hashed_password,
    )

    db.add(user)
    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise

    return user


def authenticate_user(
    db: Session,
    email: str,
    password: str,
) -> models.User | None:
    user = get_user_by_email(db, email)
    if not user:
        user = get_user_by_username(db, email)

    if not user:
        return None

    if not verify_password(password, user.password):
        return None

    return user