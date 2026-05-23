"""
File: chat.py
Author: Devansh Khare
Date: 2024-07-13
Description: This file contains the API endpoints for the chat service.
"""

from fastapi import APIRouter
from pydantic import BaseModel
from services.mongo.chat_service import get_chat_windows, get_window_chats, update_window_title, delete_window
from services.retreival2 import update_session_history
import Constants
from bson import json_util
import json

class TitleUpdate(BaseModel):
    id: str
    title: str

chat = APIRouter(prefix="/mwapi/chats")

@chat.get(Constants.HEALTH_CHECK, tags=["chats"])
def healthcheck():
    return {"message": "Up and running!", "success": True}

@chat.get("/get-chat-windows", tags=["chats"])
def get_chat_windows_api(user_email: str):
    response = get_chat_windows(user_email)
    return json.loads(json_util.dumps(response))

@chat.get("/get-chats", tags=["chats"])
def get_chats(chat_window: str):
    response = get_window_chats(chat_window)
    update_session_history(chat_window, response["chats"])
    return json.loads(json_util.dumps(response))

@chat.put("/update-window-title", tags=["chats"])
def update_chat_title(data: TitleUpdate):
    response = update_window_title(data.id, data.title)
    return json.loads(json_util.dumps(response))

@chat.delete("/delete-chat-window", tags=["chats"])
def delete_chat_window(id: str):
    response = delete_window(id)
    return json.loads(json_util.dumps(response))