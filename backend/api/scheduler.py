"""
File: scheduler.py
Author: Devansh Khare
Date: 2024-05-25/2024-06-24
Description: This file contains the API endpoints for the scheduler service.
"""

from fastapi import APIRouter
from pydantic import BaseModel
from services import neo4j_data_trainer, secret_manager
import Constants
from langchain_community.graphs import Neo4jGraph
from dotenv import load_dotenv
import os

load_dotenv()

scheduler = APIRouter(prefix="/mwapi/scheduler")

secrets = secret_manager.get_secret()

class URL(BaseModel):
    url: str

@scheduler.get(Constants.HEALTH_CHECK, tags=["scheduler"])
def healthcheck():
    return {"message": "Up and running!", "success": True}

@scheduler.get(Constants.TRAINER, tags=["scheduler"])
def traindata():
    print("Training data...")
    response = neo4j_data_trainer.store_to_neo4j()
    return response

@scheduler.get(Constants.NEO4J_HEALTH_CHECK, tags=["scheduler"])
def neo4jhealthcheck():
    try:
        if os.getenv("NEO4J_URL"):
            neo4j_password = os.getenv("NEO4J_PASSWORD")
        else:
            neo4j_password = secrets["NEO4J_PASSWORD"]

        graph = Neo4jGraph(url=os.getenv("NEO4J_URL"), username=os.getenv("NEO4J_USERNAME"), password=neo4j_password)
        result = graph.query("RETURN 1")
        print("result : ",result)
        if result:
            response = {"message": "Neo4j is up and running!", "success": True}
        else:
            response = {"message": "Neo4j is down!", "success": False}
    except Exception as e:
        print("Exception : ",e)
        response = {"message": "Neo4j is down!", "success": False}
    return response