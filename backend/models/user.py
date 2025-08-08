from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    mobile: str
    password: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserInfo(BaseModel):
    id: str
    username: str
    email: EmailStr
    mobile: str

class AuthResponse(BaseModel):
    access_token: str
    user: UserInfo

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class GoogleUserModel(BaseModel):
    id: str
    email: EmailStr
    username: str
    profile_picture: Optional[str]
    google_id: str    
