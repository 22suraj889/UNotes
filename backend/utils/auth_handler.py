from fastapi import HTTPException, status
import jwt
from datetime import datetime, timedelta
from config import ACCESS_SECRET_KEY, REFRESH_SECRET_KEY, JWT_ALGORITHM
def create_access_token(data: dict, ttl: int):
    expiry = datetime.utcnow() + timedelta(seconds=ttl)
    return jwt.encode({"exp": expiry, **data}, ACCESS_SECRET_KEY, algorithm=JWT_ALGORITHM)

def create_refresh_token(data: dict, ttl: int):
    expiry = datetime.utcnow() + timedelta(days=ttl)
    return jwt.encode({"exp": expiry, **data}, REFRESH_SECRET_KEY, algorithm=JWT_ALGORITHM)

def verify_access_token(token: str):
    try:
        return jwt.decode(token, ACCESS_SECRET_KEY, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Access token expired")
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid access token")
    
def verify_refresh_token(token: str):
    try:
        return jwt.decode(token, REFRESH_SECRET_KEY, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    except Exception as e:
        print(f"Error verifying refresh token: {e}")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")