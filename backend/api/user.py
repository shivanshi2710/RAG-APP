"""
File: user.py
Author: Devansh Khare
Date: 2024-08-21
Description: This file contains the API endpoints for the user service.
"""

from fastapi import APIRouter
from pydantic import BaseModel
from bson import json_util
import json
from services.mongo.user_service import find_or_create_user
class User(BaseModel):
    name: str
    email: str
    id: str
    image: str

user = APIRouter(prefix="/mwapi/users")

@user.post("/signin", tags=["users"], description="Sign in user using SSO")
def sso_flow(user: User):
    try:
        response = find_or_create_user(user)
        return json.loads(json_util.dumps(response))
    except Exception as e:
        print("Error in sso_flow:", e)
        return False