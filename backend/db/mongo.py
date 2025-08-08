from pymongo import MongoClient
import os

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
client = MongoClient(MONGO_URI)
db = client["unotes"]

# Simple collection creation - MongoDB will accept any document structure
# The Pydantic models in services will handle validation
users_collection = db["users"]