"""
File: user_service.py
Author: Devansh Khare
Date: 2024-07-12
Description: This file contains the code for interacting with MongoDB.
"""
import pymongo
import os
from dotenv import load_dotenv
from bson.objectid import ObjectId
import json
from datetime import datetime

load_dotenv()

mongo_url = os.getenv("MONGO_URL")

def find_or_create_user(userdata):
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        user = db.users.find_one({"email": userdata.email})
        if user:
            print("user found", user)
            return user
        else:
            print("user not found")
            user = {"email": userdata.email, "name": userdata.name, "image": userdata.image, "chat_windows": []}
            db.users.insert_one(user)
            return user
    except Exception as e:
        print("Error finding or creating user:", e)
        return None