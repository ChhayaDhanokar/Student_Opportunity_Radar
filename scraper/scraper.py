import os
import time
import requests
from bs4 import BeautifulSoup
from datetime import datetime, timedelta

# Configuration
BACKEND_URL = os.environ.get("BACKEND_URL", "http://localhost:8080")
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@platform.com")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "admin123")

def get_auth_token():
    """ Log in to the backend and fetch the JWT token """
    try:
        url = f"{BACKEND_URL}/api/auth/login"
        payload = {
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        }
        headers = {"Content-Type": "application/json"}
        response = requests.post(url, json=payload, headers=headers, timeout=5)
        if response.status_code == 200:
            token = response.json().get("token")
            return token
        else:
            print(f"Auth failed: {response.status_code} - {response.text}")
            return None
    except Exception as e:
        print(f"Error connecting to backend for auth: {e}")
        return None

def fetch_existing_opportunities(token):
    """ Fetch existing opportunities from backend to prevent duplicates """
    try:
        url = f"{BACKEND_URL}/api/opportunities"
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(url, headers=headers, timeout=5)
        if response.status_code == 200:
            opportunities = response.json()
            return {opp.get("link") for opp in opportunities if opp.get("link")}
        else:
            print(f"Failed to fetch existing opportunities: {response.status_code}")
            return set()
    except Exception as e:
        print(f"Error fetching opportunities: {e}")
        return set()

def post_opportunity(token, opportunity_data):
    """ Post a single opportunity to the backend """
    try:
        # Admin create endpoint expects POSTs under /api/admin/opportunities
        url = f"{BACKEND_URL}/api/admin/opportunities"
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }
        response = requests.post(url, json=opportunity_data, headers=headers, timeout=5)
        if response.status_code in [200, 201]:
            print(f"Successfully saved opportunity: {opportunity_data['title']} at {opportunity_data['company']}")
            return True
        else:
            print(f"Failed to save opportunity {opportunity_data['title']}: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"Error posting opportunity: {e}")
        return False

def scrape_mock_external_opportunities():
    """
    Simulates scraping real platforms (like Devpost, Internshala, YCombinator)
    Returns list of opportunity dictionaries.
    """
    # In a real setup, we would perform request.get(URL) or selenium driver.get(URL)
    # We provide a clean generator that simulates live web scrapes of dynamic opportunities
    categories = ["Internship", "Job", "Hackathon", "Scholarship", "Competition", "Workshop"]
    current_time = datetime.now()
    
    scraped_items = [
        {
            "title": "Machine Learning Engineer Intern",
            "company": "OpenAI",
            "category": "Internship",
            "description": "Join our research team to build and scale advanced generative pre-trained transformers.",
            "requirements": "Python, PyTorch, Machine Learning, Deep Learning, Algorithms",
            "deadline": (current_time + timedelta(days=12)).isoformat(),
            "link": "https://openai.com/careers/ml-intern"
        },
        {
            "title": "Systems Security Engineer",
            "company": "Cloudflare",
            "category": "Job",
            "description": "Help make the internet secure, private, and fast by implementing zero-trust network systems.",
            "requirements": "C++, Rust, Linux, Systems Programming, Networking",
            "deadline": (current_time + timedelta(days=22)).isoformat(),
            "link": "https://cloudflare.com/jobs/systems-security"
        },
        {
            "title": "HackMIT 2026",
            "company": "MIT Students Association",
            "category": "Hackathon",
            "description": "MIT's flagship annual hackathon bringing together code enthusiasts to build web, mobile, or hardware hacks.",
            "requirements": "React, Python, Node.js, Git, HTML, CSS",
            "deadline": (current_time + timedelta(days=8)).isoformat(),
            "link": "https://hackmit.org/2026"
        },
        {
            "title": "Generation Google Scholarship",
            "company": "Google",
            "category": "Scholarship",
            "description": "Scholarship supporting aspiring computer scientists to excel in technology fields.",
            "requirements": "Java, Python, Algorithms, Academic Excellence",
            "deadline": (current_time + timedelta(days=35)).isoformat(),
            "link": "https://buildyourfuture.withgoogle.com/scholarships/generation-google"
        },
        {
            "title": "Kaggle Prediction Challenge 2026",
            "company": "Kaggle",
            "category": "Competition",
            "description": "Analyze tabular and time series healthcare datasets to predict anomalies and improve diagnostics.",
            "requirements": "Python, Pandas, NumPy, Scikit-Learn, Machine Learning",
            "deadline": (current_time + timedelta(days=15)).isoformat(),
            "link": "https://kaggle.com/competitions/health-predict-2026"
        },
        {
            "title": "Spring Security Bootcamp",
            "company": "Baeldung Academy",
            "category": "Workshop",
            "description": "Deep dive into OAuth2, JWT mechanisms, CORS filters, and role hierarchy setup in Spring Boot.",
            "requirements": "Java, Spring Boot, Spring Security, REST API",
            "deadline": (current_time + timedelta(days=4)).isoformat(),
            "link": "https://baeldung.com/workshops/spring-security-2026"
        }
    ]
    return scraped_items

def run_scraper():
    print("Initializing Web Scraper Module...")
    token = get_auth_token()
    if not token:
        print("Cannot run scraper: Authentication token unavailable.")
        return
        
    existing_links = fetch_existing_opportunities(token)
    print(f"Found {len(existing_links)} existing opportunities in database.")
    
    opportunities = scrape_mock_external_opportunities()
    
    new_added = 0
    for opp in opportunities:
        if opp['link'] in existing_links:
            print(f"Skipping duplicate: {opp['title']} ({opp['link']})")
        else:
            print(f"New opportunity found: {opp['title']}. Saving...")
            success = post_opportunity(token, opp)
            if success:
                new_added += 1
                
    print(f"Scraper job completed. Added {new_added} new opportunities.")

if __name__ == "__main__":
    run_scraper()
