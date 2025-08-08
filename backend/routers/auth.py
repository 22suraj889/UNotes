from fastapi import APIRouter, HTTPException, Request, Response, status
from fastapi.responses import JSONResponse
import requests
from models.user import UserCreate, UserLogin, AuthResponse, TokenResponse
from services.auth_services import generate_token, get_or_create_google_user, register_user, authenticate_user
from utils.auth_handler import create_access_token, create_refresh_token, verify_refresh_token
from config import ACCESS_TOKEN_EXPIRE_SECONDS, REFRESH_TOKEN_EXPIRE_DAYS, TOKEN_URI
from authlib.integrations.starlette_client import OAuth

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=AuthResponse, status_code=201)
def register(user: UserCreate, response: Response):
    try:
        print("=== REGISTER REQUEST ===")
        new_user = register_user(user)
        print(f"New user created: {new_user['username']}")
        
        access_token = create_access_token({"sub": str(new_user["_id"])}, ttl=ACCESS_TOKEN_EXPIRE_SECONDS)
        refresh_token = create_refresh_token({"sub": str(new_user["_id"])}, ttl=REFRESH_TOKEN_EXPIRE_DAYS)  
        
        print(f"Created tokens - Access: {access_token[:20]}..., Refresh: {refresh_token[:20]}...")

        # Set refresh token as HTTP-only cookie
        response.set_cookie(
            key="refresh_token", 
            value=refresh_token,
            httponly=True, 
            secure=True,  # Set to True in production with HTTPS
            samesite="none", 
            max_age=60*60*24*REFRESH_TOKEN_EXPIRE_DAYS  # 5 days
        )
        
        print("Registration successful, cookies set")
        return {
            "access_token": access_token,
            "user": {
                "id": str(new_user["_id"]),
                "username": new_user["username"],
                "email": new_user["email"],
                "mobile": new_user["mobile"],
            }
        }
    except ValueError as e:
        print(f"Registration error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/login", response_model=AuthResponse, status_code=200)
def login(user: UserLogin, response: Response):
    try:
        print("=== LOGIN REQUEST ===")
        db_user = authenticate_user(user.email, user.password)
        access_token = create_access_token({"sub": str(db_user["_id"])}, ttl=ACCESS_TOKEN_EXPIRE_SECONDS)
        refresh_token = create_refresh_token({"sub": str(db_user["_id"])}, ttl=REFRESH_TOKEN_EXPIRE_DAYS)  
        
        print(f"Created tokens - Access: {access_token[:20]}..., Refresh: {refresh_token[:20]}...")

        # Set refresh token as HTTP-only cookie
        response.set_cookie(
            key="refresh_token", 
            value=refresh_token,
            httponly=True, 
            secure=True,  # Set to True in production with HTTPS
            samesite="none", 
            max_age=60*60*24*REFRESH_TOKEN_EXPIRE_DAYS  # 5 days
        )
        
        print("Login successful, cookies set")
        return {
            "access_token": access_token,
            "user": {
                "id": str(db_user["_id"]),
                "username": db_user["username"],
                "email": db_user["email"],
                "mobile": db_user["mobile"],
            }
        }
    except ValueError as e:
        print(f"Login error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/refresh_token", status_code=200)
def refresh_token(request: Request):
    try:
        print("=== REFRESH TOKEN REQUEST ===")
        print(f"Request cookies: {request.cookies}")
        print(f"All headers: {dict(request.headers)}")
        
        refresh_token = request.cookies.get("refresh_token")
        if not refresh_token:
            print("No refresh token found in cookies")
            raise HTTPException(status_code=401, detail="Refresh token not found")
        
        print(f"Found refresh token: {refresh_token[:20]}...")
        payload = verify_refresh_token(refresh_token)
        
        print(f"Token payload: {payload}")
        new_access_token = create_access_token({"sub": payload["sub"]}, ttl=ACCESS_TOKEN_EXPIRE_SECONDS)
        
        print("Successfully created new access token")
        return JSONResponse(content={
            "status": 200,
            "access_token": new_access_token})
    except HTTPException:
        # Re-raise HTTP exceptions as they are
        raise
    except Exception as e:
        print(f"Unexpected error in refresh_token: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Internal server error")

# @router.get("/me", status_code=200)
# def refresh_token(request: Request):
#     return JSONResponse(content={
#         "status": 200,
#         "message": "Server is running successfully"
#     })

@router.post("/google", status_code=200)
def google_login(request: Request, payload: dict, response: Response):
    try:
        id_token = payload.get("token")
        if not id_token:
            raise HTTPException(status_code=400, detail="ID token missing")

        # Verify token with Google
        verify_response = requests.get(f"{TOKEN_URI}?id_token={id_token}")

        if verify_response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid ID token")

        user_info = verify_response.json()
        db_user = get_or_create_google_user(user_info)

        access_token = create_access_token({"sub": db_user["id"]}, ttl=ACCESS_TOKEN_EXPIRE_SECONDS)
        refresh_token = create_refresh_token({"sub": db_user["id"]}, ttl=REFRESH_TOKEN_EXPIRE_DAYS)  
    
        # Set refresh token as HTTP-only cookie
        response.set_cookie(
            key="refresh_token", 
            value=refresh_token,
            httponly=True, 
            secure=True,  # Set to True in production with HTTPS
            samesite="none", 
            max_age=60*60*24*REFRESH_TOKEN_EXPIRE_DAYS  # 5 days
        )
        return {
            "access_token": access_token,
            "user": {
                "id": db_user["id"],
                "username": db_user["username"],
                "email": db_user["email"],
            }
        }
    except ValueError as e:
        print(f"Google login error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

