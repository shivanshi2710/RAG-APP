"""
File: seleniumscraper.py
Author: Devansh Khare
Date: 2024-05-26
Description: This file contains the code for scraping the web using selenium.
"""
import time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.desired_capabilities import DesiredCapabilities
from dotenv import load_dotenv
import os

load_dotenv()

standalone_chrome_url = os.getenv("STANDALONE_CHROME_URL")

options = webdriver.ChromeOptions()
options.add_experimental_option("detach", True)
#options.add_argument("--headless")
options.add_argument("--no-sandbox")
options.add_argument("--disable-dev-shm-usage")

chrome_url=os.getenv("STANDALONE_CHROME_URL")

def scroll_to_bottom(driver, scroll_pause_time=2):
    last_height = driver.execute_script("return document.body.scrollHeight")

    while True:
        driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
        time.sleep(scroll_pause_time)
        new_height = driver.execute_script("return document.body.scrollHeight")
        if new_height == last_height:
            break
        last_height = new_height

def scraper(url, deep_scrap):
    if os.getenv("APP_ENV") == "development":
        driver = webdriver.Chrome()
    else:
        driver = webdriver.Remote(chrome_url, DesiredCapabilities.CHROME, options=options)
    driver.set_page_load_timeout(20)

    try:
        driver.get(url)
        while True:
            try:
                scroll_to_bottom(driver)
                if not deep_scrap:
                    body = driver.find_element(By.TAG_NAME, "body").text
                    time.sleep(10)
                    if len(body) > 0:
                        print("body.............",len(body), flush=True)
                        driver.quit()
                        return {"data": [body], "message": "Data extracted successfully!", "status": True}
                else:
                    links = driver.find_elements(By.TAG_NAME, "a")
                    if len(links) > 0:
                        all_links = [link.get_attribute('href') for link in links]
                        filtered_links = list(set(link for link in all_links if link and not link.endswith((".com", ".com/", "/home", "/sitemap", "/.xml", "/feed.xml")) and not any(word in link for word in ["login", "signup", "sign-up", "auth"])))
                        print("filtered.............",filtered_links, flush=True)
                        scraped_bodies = []
                        if(len(filtered_links) > 0):
                            for innerlink in filtered_links:
                                print("innerlink.............",innerlink, flush=True)
                                time.sleep(5)
                                driver.get(innerlink)
                                while True:
                                    try:
                                        scroll_to_bottom(driver)
                                        body = driver.find_element(By.TAG_NAME, "body").text
                                        if len(body) > 0:
                                            scraped_bodies.append(body)
                                            break
                                        else:
                                            time.sleep(5)
                                    except:
                                        time.sleep(2)
                            if len(scraped_bodies) > 0:
                                driver.quit()
                                print("scraped_bodies", scraped_bodies, flush=True)
                                return {"data": scraped_bodies, "message": "Data extracted successfully!", "status": True}
                    else:
                        time.sleep(5)
            except Exception as e:
                return {"data": [], "message": f"Error occurred: {e}", "status": False}
    except Exception as e:
        print("Error occurred: Site not responding", flush=True)
        time.sleep(5)
        driver.quit()
        return {"data": [], "message": "Error occurred: Site not responding", "status": False}