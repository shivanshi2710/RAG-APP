"""
File: retreival.py
Author: Devansh Khare/Mehul Jain
Date: 2024-05-26/2024-06-24
Description: This file contains the code for retreiving the matching documents.
"""
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import Neo4jVector
from langchain.chains import RetrievalQAWithSourcesChain
from dotenv import load_dotenv
import re
from langchain.memory import ConversationBufferMemory
from services.mongo.neo4jdatastore_service import schedule_job
from openai import OpenAI
import json
import os
from scraper import web_loader
from pydantic import BaseModel
from services.neo4j_data_trainer import store_to_neo4j
from services import secret_manager

load_dotenv()

#openai_key = os.getenv("OPENAI_API_KEY")
aws_secret_manager_region = os.getenv("AWS_SECRET_MANAGER_REGION")
aws_secret_manager_appsetting = os.getenv("AWS_SECRET_MANAGER_APPSETTING")
secrets = secret_manager.get_secret(aws_secret_manager_appsetting, aws_secret_manager_region)
openai_key = secrets["OPENAI_API_KEY"]
neo4j_url = os.getenv("NEO4J_URL")
if os.getenv("NEO4J_PASSWORD"):
    neo4j_password = os.getenv("NEO4J_PASSWORD")
else:
    neo4j_password = secrets["NEO4J_PASSWORD"]
print("URL:********",neo4j_url)
print("Password:********",neo4j_password)
client = OpenAI(api_key=openai_key)
session_memory = {}

class URLSCRAPERMODEL(BaseModel):
    url: str
    deep_scrap: bool
    immediate: bool

def get_memory_for_session(session_id):
    if session_id not in session_memory:
        session_memory[session_id] = ConversationBufferMemory()
    return session_memory[session_id]

def extract_url(query:str):
    url_match = re.search(r'(https?://[^\s]+)', query)
    return url_match.group(1) if url_match else None

def generate_cron(query):
    try:
        completion = client.chat.completions.create(
        messages=[
            {"role": "system", "content": """
                You are an expert in generating cron expressions.
                Respond with valid JSON object which has 'cron_expression', 'follow_up_question' attributes.
                Please convert the following natural language description into a valid cron expression.
                Use 24-hour format for time, such as 13 for 1 PM, 9 for 9 AM, etc.
                If the description includes a specific date, use the appropriate month and day fields.
                If it describes a recurring event (like "every Monday at 3 PM"), use the appropriate fields for recurrence.
                If the description is ambiguous or incomplete, ask for clarification in 'follow_up_question' field 
                and return 'cron_expression' as "None".
                Assume that the user wants to scrape complete data from the URL.
                If it is not possible to generate a valid cron expression then return "None" in 'cron_expression' field and 
                ask for clarification in 'follow_up_question' field.
                Here are some examples:
                "Every day at 09:09 pm" -> "9 21 * * *"
                "On 18th July at 09:09 pm" -> "9 21 18 7 *"
                "Every Monday at 09:09 am" -> "9 9 * * 1"
                "at 15 on Sunday" -> "0 7 * * 0"
                """
            },
            {"role": "user", "content": query},
        ],
        response_format={"type": "json_object"},
        model="gpt-3.5-turbo-1106",
        temperature=0,
        )
        
        print("****Response from generate_cron() before return : ****",completion.choices[0].message.content)
        
        return completion.choices[0].message.content
    except Exception as e:
        print("****Error from generate_cron() : ****",str(e))
        return None

async def extract_url_and_cron_expression(query, uniqueId):
    try:
        print("****Before get_memory_for_session()****", uniqueId, flush=True)
        
        memory = get_memory_for_session(uniqueId)
        memory.chat_memory.add_user_message(query)
        
        print("****After memory creation****", memory, flush=True)
        
        url = extract_url(query)
        
        #print("URL from extract_url_and_cron_expression() : ",url, flush=True)
        
        if not url:
            print("****URL not found in query. Fetching from memory****", flush=True)
            memory_dict = await memory.chat_memory.aget_messages()
            if memory_dict:
                for message in reversed(memory_dict):
                    url = extract_url(message.content)
                    if url:
                        break
        if not url:
            memory.chat_memory.add_ai_message("Couldn't fetch url. Please provide a valid URL.")
            url_found = False
        else:
            url_found = True

        #print("****Url found status****", url_found, flush=True)
        #cron_response_object = generate_cron(query)
        
        if url_found:
            now_keywords = ["now", "right now", "immediately", "at the moment", "at present", "just now", 
                           "right now", "at the present time", "at the present moment", "at this time", 
                           "at this moment in time", "currently", "here and now", "at once","straight away",
                           "right away", "right off", "right now", "this instant", "instantly", "as soon as possible",
                            "directly", "without further ado", "without more ado", "promptly", "without delay",
                            "tout de suite", "pronto", "straight off", "ASAP", "toot sweet", "straightway", "instanter"]
            #if "now" in query or "right now" in query or "immediately" in query:
            if any(keyword in query for keyword in now_keywords):
                immediate_scrape = True
                cron_response_object = None
                body = URLSCRAPERMODEL(url=url, deep_scrap=False, immediate=True)
                #body = create_dictionary(["url","deep_scrap"],[url,False])
                
                print("****Scraping data immediately****", body, flush=True)
                
                scrape_response = web_loader.load(body)
                print("****Scrape response : ****",scrape_response, flush=True) 
                if scrape_response["success"]:
                    neo4j_data_train_response = store_to_neo4j(scrape_response["message"])
                    if neo4j_data_train_response["success"]:
                        immediate_scrape_success = True
                        memory.chat_memory.clear()
                    else:
                        memory.chat_memory.clear()
                        immediate_scrape_success = False
                else:
                    memory.chat_memory.clear()
                    immediate_scrape_success = False
            else:
                immediate_scrape = False
                cron_response_object = generate_cron(query)
        else:
            cron_response_object = {"cron_expression" : None, "follow_up_question": None}

        print("****Cron expression from extract_url_and_cron_expression() : ****",cron_response_object)

        if cron_response_object:
            if type(cron_response_object) is str:
                cron_response_object = json.loads(cron_response_object)
            
            print("****Cron_expression object****", cron_response_object)
            
            if cron_response_object["cron_expression"] == "None" or not cron_response_object["cron_expression"] or cron_response_object["cron_expression"] is None:
                if url_found and cron_response_object["follow_up_question"]:
                    memory.chat_memory.add_ai_message(cron_response_object["follow_up_question"])
                    #memory.chat_memory.add_ai_message("When and at what time would you like to scrape this URL?")
                cron_expression_found = False
            else:
                cron_expression_found = True
            
            print("****Cron expression found status****", cron_expression_found, flush=True)
            
            if cron_response_object["follow_up_question"]:
                return {"scrape_url": url, "cron_expression": cron_response_object["cron_expression"], "message": cron_response_object["follow_up_question"]}
            else:
                if not url_found and not cron_expression_found:
                    memory.chat_memory.clear()
                    return {"scrape_url": None, "cron_expression": None, "message": None}
                elif url_found and cron_expression_found:
                    memory.chat_memory.clear()
                    return {"scrape_url": url, "cron_expression": cron_response_object["cron_expression"], "message": None}
                elif url_found and not cron_expression_found:
                    return {
                        "scrape_url": url, 
                        "cron_expression": None,
                        "message": cron_response_object["follow_up_question"] 
                                    if cron_response_object["follow_up_question"] is not None or 
                                    cron_response_object["follow_up_question"] != "None" 
                                    else "Please provide a valid day and time description."
                }
                elif not url_found and cron_expression_found:
                    memory.chat_memory.clear()
                    return {"scrape_url": None, "cron_expression": cron_response_object["cron_expression"], "message": "Couldn't fetch url. Please provide a valid URL."}
        elif immediate_scrape and immediate_scrape_success:
            return {"scrape_url": None, "cron_expression": None, "scraped": True, "message": "Data scraped and saved successfully."}
        elif immediate_scrape and not immediate_scrape_success:
            return {"scrape_url": None, "cron_expression": None, "scraped": False, "message": "Data scraping failed. Please try again."}
        else:
            return {"scrape_url": None, "cron_expression": None, "message": None}

    except Exception as e:
        print("****Error from extract_url_and_cron_expression() : ****",str(e))
        return {"scrape_url": None, "cron_expression": None, "message": str(e)}

async def get_matching_documents(query):
    try:
        existing_graph = Neo4jVector.from_existing_graph(
            url=neo4j_url,
            password=neo4j_password,
            embedding=OpenAIEmbeddings(openai_api_key=openai_key),
            index_name="document_index",
            node_label="Chunk",
            text_node_properties=["content"],
            embedding_node_property="embedding",
        )
        retriever = existing_graph.as_retriever(kwargs={"top_k": 3})
        chain = RetrievalQAWithSourcesChain.from_chain_type(
            ChatOpenAI(temperature=0, api_key=openai_key), chain_type="stuff", retriever=retriever)
        result = chain.invoke(
            {"question": query},
            return_only_outputs=True,
        )
        if result["sources"]:
            source_documents = [res.page_content for res in result["source_documents"]]
            print({"answer": result["answer"], "sources": result["sources"], "source_documents": source_documents, "success": True})
            return {"answer": result["answer"], "sources": result["sources"], "source_documents": source_documents, "success": True}
        else:
            print({"answer": result["answer"], "sources": result["sources"], "source_documents": [], "success": True})
            return {"answer": result["answer"], "sources": result["sources"], "source_documents": [], "success": True}
    except Exception as e:
        print("****Error from get_matching_documents : ****",e)
        return {"Error from get_matching_documents() ": str(e), "success": False}

async def process_query(query, uniqueId):
    try:
        print("****uniqueId entry check****", uniqueId, flush=True)
        
        response = await extract_url_and_cron_expression(query, uniqueId)
        
        print("****Response from extract_url_and_cron_expression() call in process_query(): ****",response)
        
        if not response["scrape_url"] and not response["cron_expression"] and not response["message"]:
            print("****Retrieving documents****")
            
            data = await get_matching_documents(query)
            
            print("****Data from get_matching_documents(): ****",data)
            return data
        elif response["scrape_url"]:
            if response["scrape_url"] and response["cron_expression"] and not response["message"]:
                schedule_job(response["scrape_url"], response["cron_expression"])
                return {"answer": "Scraping task scheduled successfully.", "sources": "", "success": True}
            else:
                return {"answer": response["message"], "sources": "", "success": True}
        elif response["scraped"]:
            return {"answer": response["message"], "sources": "", "success": True}
        elif response["scraped"] == False:
            return {"answer": response["message"], "sources": "", "success": False}
    except Exception as e:
        print("****Error from process_query() :****",str(e))
        return {"answer": "Something went wrong.", "sources":"", "success": False}