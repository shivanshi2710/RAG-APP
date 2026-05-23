"""
File: web_loader.py
Author: Devansh Khare
Date: 2024-05-26
Description: This file contains the code for loading the data from the web.
"""

from utils.seleniumscraper import scraper
from utils.loader import save_content_to_file

def load(body):
    url = body.url
    deep_scrap = body.deep_scrap
    immediate = body.immediate
    session_id = body.session_id
    try:
        if url:
            response = scraper(url, deep_scrap)
            if not response["status"]:
                return {"message": response["message"], "success": False}
            if len(response["data"]) > 0:
                cleaned_response = [item.replace('\n', ' ') + '\n' for item in response["data"]]
                save_response = save_content_to_file(url, cleaned_response, immediate, session_id)
                if save_response["message"] == "":
                    return {"message": "Data extracted & saved to s3 successfully!", "success": True}
                else:
                    return {"message": save_response["message"], "success": True}
            else:
                return {"message": "Something went wrong!", "success": False}
    except Exception as e:
        return {"message": f"Something went wrong!{e}", "success": False}