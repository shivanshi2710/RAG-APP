"""
File: neo4j_data_trainer.py
Author: Devansh Khare
Date: 2024-05-26
Description: This file contains the code for storing the data to Neo4j.
"""
from langchain_community.document_loaders import S3FileLoader
import os
from dotenv import load_dotenv
from utils.loader import split_document
from langchain_openai import OpenAIEmbeddings
from neo4j.exceptions import ClientError
from langchain_community.graphs import Neo4jGraph
from services.mongo.neo4jdatastore_service import get_file_from_queue, remove_file_from_queue
import boto3
from langchain_community.document_loaders.csv_loader import CSVLoader
from utils.extractors import extract_string_without_date
from services import secret_manager

load_dotenv()


def store_to_neo4j(file_name=None, session_id=None):
    try:
        current_dir = os.getcwd()
        bucket = os.getenv("S3_BUCKET_NAME")

        secrets = secret_manager.get_secret()
        openai_key = secrets["OPENAI_API_KEY"]

        neo4_url = os.getenv("NEO4J_URL")
        if(os.getenv("NEO4J_PASSWORD")):
            neo4j_password = os.getenv("NEO4J_PASSWORD")
        else:
            neo4j_password = secrets["NEO4J_PASSWORD"]

        aws_access_key_id = secrets["AWS_ACCESS_KEY_ID"]
        aws_secret_access_key = secrets["AWS_SECRET_ACCESS_KEY"]
        print(aws_access_key_id, aws_secret_access_key)
        s3_client = boto3.Session(aws_access_key_id=aws_access_key_id, aws_secret_access_key=aws_secret_access_key).client("s3")

        print("Storing data to neo4j........")

        if file_name:
            files = [{"file_name": file_name, "session_id": session_id}]
        else:
            files = get_file_from_queue()
        for file_data in files:
            file = file_data["file_name"]
            chat_window_id = file_data["session_id"]
            if file.endswith(".csv"):
                file_path = os.path.join(current_dir, "temp", "tempcsv.csv")
                s3_client.download_file(bucket, file, file_path)
                loader = CSVLoader(file_path)
            else:
                loader = S3FileLoader(bucket=bucket, key=file, aws_access_key_id=aws_access_key_id, aws_secret_access_key=aws_secret_access_key)
            content_document = loader.load()
            splits = split_document(content_document)
            embeddings = OpenAIEmbeddings(openai_api_key=openai_key)

            graph = Neo4jGraph(url=neo4_url, password=neo4j_password, refresh_schema=False, enhanced_schema=False)
            file_withoutDate=extract_string_without_date(file)
            node_name = f"{file_withoutDate}_{chat_window_id}"
            params = {
                "chat_window_id": chat_window_id,
                "parent_text": node_name,
                "parent_name": file_withoutDate,
                "parent_embedding": embeddings.embed_query(file),
                "children": [
                {
                    "chunk_text": c.page_content,
                    "chunk_embedding": embeddings.embed_query(c.page_content),
                    "source": c.metadata["source"],
                }
                for ic, c in enumerate(splits)
                ],
            }
            graph.query(
            """
            MERGE (cw:ChatWindow {chat_window_id: $chat_window_id})
            MERGE (p:Parent {content: $parent_text,name:$parent_name})
            MERGE (cw)-[:HAS_CHILD]->(p)
            SET p.embedding = $parent_embedding
            WITH p
            UNWIND $children AS child
            MERGE (c:Chunk {content: child.chunk_text})
            SET c.embedding = child.chunk_embedding
            SET c.source = child.source
            MERGE (c)<-[:HAS_CHILD]-(p)
            WITH c, child
            RETURN count(*)
            """,
            params
            )
            graph.query(
            """CREATE INDEX child_document_idx IF NOT EXISTS FOR (c:Child) ON (c.embedding)"""
            )
            graph.query(
            """CREATE INDEX parent_document_idx IF NOT EXISTS FOR (p:Parent) ON (p.embedding)"""
            )
            remove_file_from_queue(file)
            if(file.endswith(".csv")):
                # os.remove(file_path)
                os.remove(os.path.join(current_dir, "temp", "tempcsv.csv"))
        return {"message": "Data saved to neo4j successfully!", "success": True}
    except Exception as e:
        print("Error: ", e, flush=True)
        return {"message": f"Data saving to neo4j failed!{e}", "success": False}