from datetime import datetime, timedelta
from fastapi import HTTPException
from db.crud import get_user_by_email, insert_google_user, insert_user
from models.user import GoogleUserModel, UserCreate, UserLogin
from passlib.context import CryptContext
from bson.objectid import ObjectId
from jose import jwt
import os

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.getenv("SECRET_KEY", "secret")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)    

def generate_token(user_id: str):
    expiry = datetime.utcnow() + timedelta(seconds = 60)  # Token expires in 1 hour
    return jwt.encode({"user_id": user_id, "exp": expiry}, SECRET_KEY, algorithm="HS256")

def register_user(user: UserCreate):
    if get_user_by_email(user.email):
        raise ValueError("User already exists")

    user = UserCreate(
        username=user.username,
        email=user.email,
        mobile=user.mobile,
        password=hash_password(user.password),
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )

    user_dict = user.model_dump()
    result = insert_user(user_dict)
    user_dict["_id"] = str(result.inserted_id)
    return user_dict

def authenticate_user(email: str, password: str):
    user = get_user_by_email(email)
    if not user:
        raise HTTPException(status_code=401, detail="User does not exists!")

    if not verify_password(password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credential!")
        
    return user

def get_or_create_google_user(user_info):
    email = user_info["email"]
    existing_user = get_user_by_email(email)
    if existing_user:
        # Ensure existing user has id field
        existing_user["id"] = str(existing_user["_id"])
        return existing_user
        
    new_user_dict = {
        "email": email,
        "username": user_info.get("name", email.split("@")[0]),
        "profile_picture": user_info.get("picture"),
        "google_id": user_info["sub"]
    }

    google_user = insert_google_user(new_user_dict)
    new_user_dict["_id"] = google_user.inserted_id
    new_user_dict["id"] = str(google_user.inserted_id)
    return new_user_dict