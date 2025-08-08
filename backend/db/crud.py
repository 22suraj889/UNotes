from models.user import UserCreate
from db.mongo import users_collection

def get_user_by_email(email: str):
    return users_collection.find_one({"email": email})

def insert_user(user: UserCreate):
    return users_collection.insert_one(user)    

def insert_google_user(user):
    return users_collection.insert_one(user)    