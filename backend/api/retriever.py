"""
File: retriever.py
Author: Devansh Khare
Date: 2024-05-26
Description: This file contains the API endpoints for the retriever service.
"""

from fastapi import APIRouter, UploadFile, File, Form
from pydantic import BaseModel
from typing import List
from services.retreival2 import process_query
import Constants
retriever = APIRouter(prefix="/mwapi/retriever")
from typing import Optional

class Query(BaseModel):
    query: str
    session_id: str
    user_email: str

@retriever.get(Constants.HEALTH_CHECK, tags=["retriever"])
def healthcheck():
    return {"message": "Up and running!", "success": True}


# @retriever.post("/query", tags=["retriever"])
# def load(query: Query):
#     print("Query received: ", query)
#     response = process_query(query.query, query.session_id, query.user_email)
#     return response

@retriever.post("/query", tags=["retriever"])
def load(query: str = Form(...), session_id: str = Form(""), user_email: str = Form(...), files: List[UploadFile] = File(None)):
    print("Query received: ", query, session_id, user_email, files, flush=True)
    response = process_query(query, session_id, user_email, files)
    return response