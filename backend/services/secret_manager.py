import boto3
import json
from botocore.exceptions import ClientError
from dotenv import load_dotenv
import os

load_dotenv()

aws_access_key_id = os.getenv("AWS_ACCESS_KEY_ID")
aws_secret_access_key = os.getenv("AWS_SECRET_ACCESS_KEY")
region_name = os.getenv("AWS_SECRET_MANAGER_REGION")
secret_name = os.getenv("AWS_SECRET_MANAGER_APPSETTING")

client = boto3.client('secretsmanager', region_name=region_name, aws_access_key_id=aws_access_key_id, aws_secret_access_key=aws_secret_access_key)
cached_secret = None

def get_secret():
    global cached_secret
    if cached_secret is not None:
        return cached_secret
    try:
        get_secret_values_response = client.get_secret_value(SecretId="rag/dev")
        secret = get_secret_values_response['SecretString']
        cached_secret = json.loads(secret)
        return cached_secret
    except Exception as e:
        print(f"Error retrieving secret: {e}")
        return {}