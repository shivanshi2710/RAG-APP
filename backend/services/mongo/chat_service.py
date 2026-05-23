"""
File: chat_service.py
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
    
def store_chat(user_email, chat_window, message, message_type):
    try:
        print("Storing chat", chat_window)
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        db.chat_windows.find_one_and_update({"_id": ObjectId(chat_window)}, {
            "$push": {"chats": {"$each": [{"message": message, "type": message_type}]}}
        })
        return {"message": "Job added to queue successfully!", "success": True}
    except Exception as e:
        print(e)
        return {"message": f"Job addition to queue failed!{e}", "success": False}

def create_chat_session(user_email, title):
    print("Creating chat session")
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        collection = db["chat_windows"]
        response = collection.insert_one({"user_email": user_email, "window_name": title, "created_at": datetime.now()})
        if response.acknowledged:
            window_id = str(response.inserted_id)
            db.users.update_one({"email": user_email}, {"$push": {"chat_windows": window_id}})
            return window_id
    except Exception as e:
        print(e)
        return None

def get_chat_windows(user_email):
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        collection = db["chat_windows"]
        chat_windows = collection.find({"user_email": user_email}, {"id": {"$toString": "$_id"}, "window_name": 1}, sort=[("created_at", pymongo.DESCENDING)])
        chat_windows = list(chat_windows)
        return {"message": "Chat windows fetched successfully!", "success": True, "chat_windows": chat_windows}
    except Exception as e:
        return {"message": f"Failed to fetch chat windows! {e}", "success": False, "chat_windows": []}

def get_window_chats(window_id):
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        collection = db["chat_windows"]
        chat_window = collection.find_one({"_id": ObjectId(window_id)}, {"_id": 0, "window_name": 1, "chats": 1})
        return {"message": "Chats fetched successfully!", "success": True, "window_name": chat_window["window_name"], "chats": chat_window["chats"] if "chats" in chat_window else []}
    except Exception as e:
        return {"message": f"Failed to fetch chats! {e}", "success": False, "chats": []}
    
def update_window_title(window_id, title):
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        collection = db["chat_windows"]
        collection.find_one_and_update({"_id": ObjectId(window_id)}, {"$set": {"window_name": title}})
        return {"message": "Chat window title updated successfully!", "success": True}
    except Exception as e:
        return {"message": f"Failed to update window title! {e}", "success": False}
    
def delete_window(window_id):
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        chat_collection = db["chat_windows"]
        chat_collection.delete_one({"_id": ObjectId(window_id)})
        scheduler_collection = db["schedules"]
        scheduler_collection.delete_many({"session_id": window_id})
        return {"message": "Chat window deleted successfully!", "success": True}
    except Exception as e:
        return {"message": f"Failed to delete chat window! {e}", "success": False}
    
def get_window_details_by_id(window_id):
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        collection = db["chat_windows"]
        chat_window = collection.find_one({"_id": ObjectId(window_id)})
        print("Chat window", chat_window, flush=True)
        return {"message": "Chat window fetched successfully!", "success": True, "chat_window": chat_window}
    except Exception as e:
        return {"message": f"Failed to fetch chat window! {e}", "success": False, "chat_window": None}