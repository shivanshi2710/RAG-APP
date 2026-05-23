"""
File: neo4jdatastore_service.py
Author: Devansh Khare
Date: 2024-07-11
Description: This file contains the code for interacting with MongoDB.
"""
import pymongo
import os
from dotenv import load_dotenv

load_dotenv()

mongo_url = os.getenv("MONGO_URL")

def add_file_to_queue(file_name, session_id):
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        collection = db["scheduled_files"]
        collection2 = db["all_files"]
        collection.insert_one({"file_name": file_name, "session_id": session_id})
        collection2.insert_one({"file_name": file_name, "session_id": session_id})
        return {"message": "File added to queue successfully!", "success": True}
    except Exception as e:
        return {"message": f"File addition to queue failed!{e}", "success": False}

def get_file_from_queue():
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        collection = db["scheduled_files"]
        files = []
        for x in collection.find():
            files.append({"file_name": x["file_name"], "session_id": x["session_id"]})
        return files
    except Exception as e:
        return {"message": f"File retrieval from queue failed!{e}", "success": False}

def remove_file_from_queue(file_name):
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        collection = db["scheduled_files"]
        collection.delete_one({"file_name": file_name})
        return {"message": "File removed from queue successfully!", "success": True}
    except Exception as e:
        return {"message": f"File removal from queue failed!{e}", "success": False}
    
def add_current_file_to_mongodb(file_name, session_id):
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        collection = db["all_files"]
        collection.insert_one({"file_name": file_name, "session_id": session_id})
        return {"message": "File added to MongoDB successfully!", "success": True}
    except Exception as e:
        return {"message": f"File addition to MongoDB failed!{e}", "success": False}