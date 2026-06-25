import time
import os
from apscheduler.schedulers.blocking import BlockingScheduler
from scraper import run_scraper

def start_scheduler():
    interval_hours = int(os.environ.get("SCRAPING_INTERVAL_HOURS", "12"))
    print(f"Starting Scraper Scheduler... Interval set to every {interval_hours} hours.")
    
    # Run once immediately on start
    try:
        run_scraper()
    except Exception as e:
        print(f"Initial scraping run failed: {e}")
        
    scheduler = BlockingScheduler()
    scheduler.add_job(run_scraper, 'interval', hours=interval_hours)
    
    try:
        scheduler.start()
    except (KeyboardInterrupt, SystemExit):
        print("Scheduler stopped manually.")

if __name__ == "__main__":
    start_scheduler()
