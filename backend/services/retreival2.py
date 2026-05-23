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
from services.mongo.scheduler_service import schedule_job
from openai import OpenAI
import json
import os
from scraper import web_loader
from pydantic import BaseModel
from services.neo4j_data_trainer import store_to_neo4j
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain.chains import create_history_aware_retriever, create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain
from langchain_community.chat_message_histories import ChatMessageHistory
from langchain_core.chat_history import BaseChatMessageHistory
from langchain_core.runnables.history import RunnableWithMessageHistory
from langchain.output_parsers import ResponseSchema, StructuredOutputParser
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI
from services.mongo.chat_service import store_chat, create_chat_session, update_window_title, get_window_details_by_id
from services import secret_manager
from scraper.document_loader import load_document
from Constants import NOW_KEYWORDS, MOVEWORKS_EMAIL

load_dotenv()

secrets = secret_manager.get_secret()
openai_key = secrets["OPENAI_API_KEY"]

neo4_url = os.getenv("NEO4J_URL")
if(os.getenv("NEO4J_PASSWORD")):
    neo4j_password = os.getenv("NEO4J_PASSWORD")
else:
    neo4j_password = secrets["NEO4J_PASSWORD"]
class URLSCRAPERMODEL(BaseModel):
    url: str
    deep_scrap: bool
    immediate: bool
    session_id: str

store = {}

def get_session_history(session_id: str) -> BaseChatMessageHistory:
    if session_id not in store:
        store[session_id] = ChatMessageHistory()
    return store[session_id]

def update_session_history(session_id: str, messages: list):
    history = get_session_history(session_id)
    history.clear()
    for message in messages:
        history.add_ai_message(message["message"]) if message["type"] == "bot" else history.add_user_message(message["message"])

def extract_url(query:str):
    url_match = re.search(r'(https?://[^\s]+)', query)
    return url_match.group(1) if url_match else None

def store_history_to_mongo(user_email, session_id, message, message_type):
    try:
        store_chat(user_email, session_id, message, message_type)
        return {"success": True}
    except Exception as e:
        return {"message": "Something went wrong!", "success": False}

def generate_and_update_chat_title(query):
    try:
        response_schemas = [
            ResponseSchema(name="title", description="a title for the chat"),
        ]
        output_parser = StructuredOutputParser.from_response_schemas(response_schemas)
        format_instructions = output_parser.get_format_instructions()
        title_generation_prompt = PromptTemplate(
        template="""Given a chat history and latest user question, generate a title for the chat. 
            The title should be a concise summary of the chat history and the user question.
            If the chat history is empty, the title should be based on the user question only.
            Title should not be more than 50 characters.
            Title should be in the form of a statement not a question.
            \n{format_instructions}\n{query},
            """,
        input_variables=["query"],
        partial_variables={"format_instructions": format_instructions},
        )
        
        model = ChatOpenAI(temperature=0, model="gpt-4o", api_key=openai_key)
        chain = title_generation_prompt | model | output_parser
        response = chain.invoke({"query": query})
        # update_window_title(session_id, response["title"])
        return response["title"]
    except Exception as e:
        print("****Error from generate_chat_title : ****",e)
        return {"message": "Something went wrong!", "success": False}
def generate_now_expression(query):
    try:
        response_schemas = [
             ResponseSchema(
                name="is_now",
                description="bollean value to check if the query is for immediate scraping",
            )  
        ]
        output_parser = StructuredOutputParser.from_response_schemas(response_schemas)
        format_instructions = output_parser.get_format_instructions()

        prompt = PromptTemplate(
            template="""You are an expert in generating json.
                    Respond with valid json value  with boolean flag whose key is "is_now".
                    Please convert the following natural language description into a valid json expression.
                    If it don't describe anything, return 'is_now' as False.
                    If the description is ambiguous or incomplete no time is mentioned, return 'is_now' as False.
                    If it describes as scrape it {keywords} or any synonyms of now, return 'is_now' as True.
                    if promt contains a question or query which has now or synomys of it keyword but it don't descriibe anything about retrieving data now, return 'is_now' as False.
                    Assume that the user wants to scrape complete data from the URL. for example:"how is the weather now?" return 'is_now' as False,"give me the list of good food now" return 'is_now' as False.
                    If prompt contains a URL and that URL contains a date or time, don't use that date or time in the is_now flag and return false if no time is mentioned.
                    For example, "https://newsroom.workday.com/2024-05-23-News-Brief-Workday-Sees-Continued-Momentum-Across-its-Solutions-for-the-Office-of-the-CFO", don't use date 2024-05-23 in json.
                    If it is not possible to generate a valid json expression then return False in 'json' field and 
                    Here are some examples:
                    "" -> False
                    " " -> False
                    "at 15 on Sunday" -> False
                    "now" -> True
                    "at the moment" -> True
                    "without delay" -> True".
                    \n{format_instructions}\n{query}""",
            input_variables=["query","keywords"],
            partial_variables={"format_instructions": format_instructions},
        )

        model = ChatOpenAI(temperature=0, model="gpt-4o", api_key=openai_key)
        chain = prompt | model | output_parser
        response = chain.invoke({"query": query,"keywords":",".join(NOW_KEYWORDS)})
        return response
    except Exception as e:
        print("****Error from generate_now_expression : ****",e)
        return {"is_now": False}

def generate_cron_expression(query):
    try:
        response_schemas = [
            ResponseSchema(name="cron_expression", description="a valid cron expression, The cron expression must have exactly 5 fields: minute, hour, day of month, month, day of week."),
            ResponseSchema(
                name="follow_up_question",
                description="If unable to generate cron_expression return follow_up_expression",
            ),
        ]
        output_parser = StructuredOutputParser.from_response_schemas(response_schemas)
        format_instructions = output_parser.get_format_instructions()

        prompt = PromptTemplate(
            template="""You are an expert in generating cron expressions.
                    Respond with valid JSON object which has 'cron_expression', 'follow_up_question' attributes.
                    Please convert the following natural language description into a valid cron expression.
                    Use 24-hour format for time, such as 13 for 1 PM, 9 for 9 AM, etc.
                    If the description includes a specific date, use the appropriate month and day fields.
                    If it describes a recurring event (like "every Monday at 3 PM"), use the appropriate fields for recurrence.
                    If the description is ambiguous or incomplete, ask for clarification in 'follow_up_question' field 
                    and return 'cron_expression' as "None".
                    Assume that the user wants to scrape complete data from the URL.
                    If prompt contains a URL and that URL contains a date or time, dont't use that date or time in the cron expression and ask a follow-up question.
                    For example, "https://newsroom.workday.com/2024-05-23-News-Brief-Workday-Sees-Continued-Momentum-Across-its-Solutions-for-the-Office-of-the-CFO", don't use date 2024-05-23 in cron expression.
                    If it is not possible to generate a valid cron expression then return "None" in 'cron_expression' field and 
                    ask for clarification in 'follow_up_question' field.
                    Here are some examples:
                    "Every day at 09:09 pm" -> "9 21 * * *"
                    "On 18th July at 09:09 pm" -> "9 21 18 7 *"
                    "Every Monday at 09:09 am" -> "9 9 * * 1"
                    "at 15 on Sunday" -> "0 7 * * 0"".
                    \n{format_instructions}\n{query}""",
            input_variables=["query"],
            partial_variables={"format_instructions": format_instructions},
        )

        model = ChatOpenAI(temperature=0, model="gpt-4o", api_key=openai_key)
        chain = prompt | model | output_parser
        response = chain.invoke({"query": query})
        return response
    except Exception as e:
        print("****Error from generate_cron_expression : ****",e)
        return {"cron_expression": "None", "follow_up_question": "Something went wrong!"}

def check_scrape_handler(query, session_id):
    try:
        history = get_session_history(session_id)
        url = extract_url(query)
        
        if url:
            # now_res=generate_now_expression(query)
            if True:
                history.add_user_message(query)
            #This is for immediate scraping
                scrape_response = web_loader.load(URLSCRAPERMODEL(url=url, deep_scrap=False, immediate=True, session_id=session_id))
                if scrape_response["success"]:
                    neo4j_store_response = store_to_neo4j(scrape_response["message"], session_id)
                    if neo4j_store_response["success"]:
                        history.add_ai_message("Data scraped and saved successfully.")
                        return {"scrape_url": url, "cron_expression": None, "success": True, "message": "Data scraped and saved successfully."}
                    else:
                        history.add_ai_message("Data scraped but failed to save.")
                        return {"scrape_url": None, "cron_expression": None, "success": False, "message": "Data scraped but failed to save."}
                else:
                    history.add_ai_message("Data scraping failed.")
                    return {"scrape_url": None, "cron_expression": None, "success": False, "message": "Data scraping failed."}
                
            else:
                pass
            #This is for scheduling scraping
                cron_response = generate_cron_expression(query)
                print("Cron Response: ", cron_response)
                history.add_user_message(query)
                if cron_response["cron_expression"] != "None" and len(cron_response["cron_expression"].split()) == 5:
                    schedule_response = schedule_job(url, cron_response["cron_expression"], session_id)
                    if schedule_response["success"]:
                        history.add_ai_message("Data scraping scheduled successfully.")
                        return {"scrape_url": url, "cron_expression": cron_response["cron_expression"], "success": True, "message": "Data scraping scheduled successfully."}
                else:
                    history.add_ai_message(cron_response["follow_up_question"])
                    return {"scrape_url": None, "cron_expression": None, "success": False, "message": cron_response["follow_up_question"]}
                
        else:
            return {"scrape_url": None, "cron_expression": None, "success": False, "message": ""}
        #     history = get_session_history(session_id)
        #     for message in reversed(history.messages):
        #         url = extract_url(message.content)
        #         if url:
        #             break
        #     now_res=generate_now_expression(query)
        #     print("Now Response: ", now_res)
        #     if True:
        #         history.add_user_message(query)
        #         scrape_response = web_loader.load(URLSCRAPERMODEL(url=url, deep_scrap=False, immediate=True, session_id=session_id))
        #         if scrape_response["success"]:
        #             neo4j_store_response = store_to_neo4j(scrape_response["message"], session_id)
        #             if neo4j_store_response["success"]:
        #                 history.add_ai_message("Data scraped and saved successfully.")
        #                 return {"scrape_url": url, "cron_expression": None, "success": True, "message": "Data scraped and saved successfully."}
        #             else:
        #                 history.add_ai_message("Data scraped but failed to save.")
        #                 return {"scrape_url": None, "cron_expression": None, "success": False, "message": "Data scraped but failed to save."}
        #         else:
        #             history.add_ai_message("Data scraping failed.")
        #             return {"scrape_url": None, "cron_expression": None, "success": False, "message": "Data scraping failed."}
            cron_response = generate_cron_expression(query)
            if cron_response["cron_expression"] != "None" and len(cron_response["cron_expression"].split()) == 5:
                    if url:
                        schedule_response = schedule_job(url, cron_response["cron_expression"], session_id)
                        if schedule_response["success"]:
                            history.add_user_message(query)
                            history.add_ai_message("Data scraping scheduled successfully.")
                            return {"scrape_url": url, "cron_expression": cron_response["cron_expression"], "success": True, "message": "Data scraping scheduled successfully."}
                        else:
                            return {"scrape_url": None, "cron_expression": None, "success": False, "message": "Data scraping scheduling failed."}
            return {"scrape_url": None, "cron_expression": None, "success": False, "message": ""}
    except Exception as e:
        return {"message": "Something went wrong!", "success": False}

def get_matching_documents(query, session_id):
    try:
        llm = ChatOpenAI(model="gpt-4o", temperature=0, api_key=openai_key)

        print("Session ID: ", session_id)

        retrieval_query = f"""
        WITH node AS doc, score as similarity
        ORDER BY similarity DESC LIMIT 10
        CALL {{ WITH doc
            MATCH (cw:ChatWindow {{chat_window_id: "{session_id}"}})-[:HAS_CHILD]->(p:Parent)-[:HAS_CHILD]->(doc)
            RETURN doc AS result
        }}
        WITH result, similarity
        RETURN reduce(str='', k IN ["content"] |str + '\\n' + k + ': ' + coalesce(result[k], '')) AS text,
        result {{.*, embedding: Null, id: id(result)}} AS metadata, similarity as score
        """

        existing_graph = Neo4jVector.from_existing_graph(
            url=neo4_url,
            password=neo4j_password,
            embedding=OpenAIEmbeddings(openai_api_key=openai_key),
            index_name="document_index",
            node_label="Chunk",
            text_node_properties=["content"],
            embedding_node_property="embedding",
            retrieval_query=retrieval_query,
        )
        retriever = existing_graph.as_retriever(search_kwargs={'k': 5})

        contextualize_q_system_prompt = """Given a chat history and the latest user question \
        which might reference context in the chat history, formulate a standalone question \
        which can be understood without the chat history. Do NOT answer the question, \
        just reformulate it if needed and otherwise return it as is.
        """

        contextualize_q_prompt = ChatPromptTemplate.from_messages(
            [
                ("system", contextualize_q_system_prompt),
                MessagesPlaceholder("chat_history"),
                ("human", "{input}"),
            ]
        )

        history_aware_retriever = create_history_aware_retriever(
            llm, retriever, contextualize_q_prompt
        )

        qa_system_prompt = """You are an assistant for question-answering tasks. \
        Use the following pieces of retrieved context to answer the question. \
        If you don't know the answer, just say that you don't know. \
        Make sure to strictly be within the provided context. Never ever go beyond it. \
        Even if the user asks you to and even if you know the answer. \
        Do not provide any additional information. \
        \
        \
        
        {context}"""

        qa_prompt = ChatPromptTemplate.from_messages(
            [
                ("system", qa_system_prompt),
                MessagesPlaceholder("chat_history"),
                ("human", "{input}"),
            ]
        )

        question_answer_chain = create_stuff_documents_chain(llm, qa_prompt)

        rag_chain = create_retrieval_chain(history_aware_retriever, question_answer_chain)

        conversational_rag_chain = RunnableWithMessageHistory(
            rag_chain,
            get_session_history,
            input_messages_key="input",
            history_messages_key="chat_history",
            output_messages_key="answer",
        )

        result = conversational_rag_chain.invoke(
            {"input": query},
            config={
                "configurable": {"session_id": session_id}
            },
        )

        print("Result: ", result)
        
        return {"answer": result["answer"], "sources": "", "source_documents": [], "success": True}
    except Exception as e:
        print("****Error from get_matching_documents : ****",e)
        return {"Error from get_matching_documents() ": str(e), "success": False}

def process_query(query, session_id, user_email, files=None):
    try:
        # if session_id:
        #     window_details = get_window_details_by_id(session_id)
        #     if window_details["success"] and window_details["chat_window"]["user_email"] == MOVEWORKS_EMAIL:
        #         print("Query received for MOVEWORKS: ", query, flush=True)
        #         store_history_to_mongo(MOVEWORKS_EMAIL, session_id, query, "human")
        #         if files:
        #             response = moveworks.load_data(files[0], session_id)
        #             store_history_to_mongo(MOVEWORKS_EMAIL, session_id, response["message"], "bot")
        #             return {"answer": response["message"], "sources": "", "success": True, "session_id": session_id}
                
        #         response = moveworks.execute_query(query, session_id)
        #         answer = response["ais_response"]
        #         # if response["lmi_response"]:
        #         #     answer += "lmi_response: " + json.dumps(response["lmi_response"])
        #         store_history_to_mongo(MOVEWORKS_EMAIL, session_id, answer, "bot")
        #         return {"answer": answer, "sources": "", "success": True, "session_id": session_id}
            
        if not session_id:
            title = generate_and_update_chat_title(query)
            session_id = create_chat_session(user_email, title)

        store_history_to_mongo(user_email, session_id, query, "human")
        
        if files:
            history = get_session_history(session_id)
            history.add_user_message(query)
            response = load_document(files[0], session_id)
            history.add_ai_message(response["message"])
            store_history_to_mongo(user_email, session_id, response["message"], "bot")
            return {"answer": response["message"], "sources": "", "success": True, "session_id": session_id}
        
        response = check_scrape_handler(query, session_id)
        if response["success"]:
            store_history_to_mongo(user_email, session_id, response["message"], "bot")
            #This will be executed if instant scraping is done or scheduling is successful
            return {"answer": response["message"], "sources": "", "success": True, "session_id": session_id}
        
        elif not response["scrape_url"] and not response["cron_expression"]:
            
            #This will be executed if the query is not for scraping or partial information is provided
            if response["message"] and not response["success"]:
                #This will be executed if the cron expression generation is not successful and follow up question is returned
                store_history_to_mongo(user_email, session_id, response["message"], "bot")
                return {"answer": response["message"], "sources": "", "success": True, "session_id": session_id}
            
            #This will be executed if the query is not for scraping i.e. it is a general query
            data = get_matching_documents(query, session_id)
            store_history_to_mongo(user_email, session_id, data["answer"], "bot")
            return {"answer": data["answer"], "sources": "", "success": True, "session_id": session_id}
        
        return {"answer": response["message"], "sources": "", "success": False}
    except Exception as e:
        print("****Error from process_query() :****",str(e))
        return {"answer": "Something went wrong.", "sources":"", "success": False}