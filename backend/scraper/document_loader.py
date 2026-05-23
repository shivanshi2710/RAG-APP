"""
File: document_loader.py
Author: Devansh Khare
Date: 2024-05-26
Description: This file contains the logic to load a document to the S3 bucket.
"""

import os
import boto3
import datetime
from services.mongo.neo4jdatastore_service import add_current_file_to_mongodb
from services import secret_manager
from services.neo4j_data_trainer import store_to_neo4j

def load_document(file, session_id):
    secrets = secret_manager.get_secret()

    aws_access_key_id = secrets["AWS_ACCESS_KEY_ID"]
    aws_secret_access_key = secrets["AWS_SECRET_ACCESS_KEY"]

    try:
        file_extension = file.filename.split(".")[1]
        timestamp = datetime.datetime.now().isoformat().replace(':', '_')
        new_filename = f"{file.filename.split('.')[0].replace(' ', '_')}_{timestamp}.{file_extension}"
        
        s3 = boto3.client("s3", aws_access_key_id=aws_access_key_id, aws_secret_access_key=aws_secret_access_key)
        s3.upload_fileobj(file.file, os.getenv("S3_BUCKET_NAME"), new_filename)
        add_current_file_to_mongodb(new_filename, session_id)
        neo4j_response = store_to_neo4j(new_filename, session_id)

        if (neo4j_response["success"]):
            return {"message": "File uploaded successfully!", "success": True}
        else:
            return {"message": "File uploaded successfully, but there was an issue with storing the data to Neo4j!", "success": False}
    except Exception as e:
        return {"message": f"Something went wrong! {e}", "success": False}