"""
File: scheduler_service.py
Author: Devansh Khare
Date: 2024-07-11
Description: This file contains the code for interacting with MongoDB.
"""

import pymongo
import os
from dotenv import load_dotenv

load_dotenv()

mongo_url = os.getenv("MONGO_URL")
    
def schedule_job(scrape_url, cron_expression, session_id):
    try:
        client = pymongo.MongoClient(mongo_url)
        db = client["ais"]
        collection = db["schedules"]
        collection.insert_one({"scrape_url": scrape_url, "session_id": session_id, "cron_expression": cron_expression, "status": "pending"})
        return {"message": "Job added to queue successfully!", "success": True}
    except Exception as e:
        print(e)
        return {"message": f"Job addition to queue failed!{e}", "success": False}