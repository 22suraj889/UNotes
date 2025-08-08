import os
from dotenv import load_dotenv

load_dotenv()

# JWT Configuration
ACCESS_SECRET_KEY = os.getenv("ACCESS_SECRET_KEY", "your_access_secret_key_here_make_it_long_and_secure")
REFRESH_SECRET_KEY = os.getenv("REFRESH_SECRET_KEY", "your_refresh_secret_key_here_make_it_long_and_secure")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")

# Token Expiration
ACCESS_TOKEN_EXPIRE_SECONDS = int(os.getenv("ACCESS_TOKEN_EXPIRE_SECONDS", "15"))  # 15 seconds
REFRESH_TOKEN_EXPIRE_DAYS = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "5"))      # 5 days

# MongoDB Configuration
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "unotes")

# Server Configuration
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "8000"))

# Google Authentication
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "1062821311504-a6l8dm3bmjod7kfti91ph2l9gsmk5bba.apps.googleusercontent.com")
TOKEN_URI = os.getenv("TOKEN_URI", "https://oauth2.googleapis.com/tokeninfo")