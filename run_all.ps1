# Student Opportunity Platform - Automated Launch Bootstrapper for Windows
# This script sets up dependencies (Python virtual environments, NPM packages) and launches all services.

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "* Student Opportunity Intelligence Platform Bootstrapper" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Frontend Setup Check
Write-Host ""
Write-Host "[1/4] Checking Frontend dependencies..." -ForegroundColor Yellow
if (-not (Test-Path "frontend\node_modules")) {
    Write-Host "node_modules not found. Restoring npm packages..." -ForegroundColor Gray
    Start-Process cmd -ArgumentList "/c npm install" -WorkingDirectory "frontend" -NoNewWindow -Wait
} else {
    Write-Host "[OK] Frontend dependencies are already installed." -ForegroundColor Green
}

# 2. AI Service Setup Check
Write-Host ""
Write-Host "[2/4] Checking AI Service (Python FastAPI) virtual environment..." -ForegroundColor Yellow
if (-not (Test-Path "ai_service\venv")) {
    Write-Host "Creating Python virtual environment in 'ai_service\venv'..." -ForegroundColor Gray
    Start-Process cmd -ArgumentList "/c python -m venv venv" -WorkingDirectory "ai_service" -NoNewWindow -Wait
    Write-Host "Installing Python requirements..." -ForegroundColor Gray
    Start-Process cmd -ArgumentList "/c .\venv\Scripts\pip install -r requirements.txt" -WorkingDirectory "ai_service" -NoNewWindow -Wait
} else {
    Write-Host "[OK] AI Service virtual environment found." -ForegroundColor Green
}

# 3. Scraper Service Setup Check
Write-Host ""
Write-Host "[3/4] Checking Scraper Service (Python scraper) virtual environment..." -ForegroundColor Yellow
if (-not (Test-Path "scraper\venv")) {
    Write-Host "Creating Python virtual environment in 'scraper\venv'..." -ForegroundColor Gray
    Start-Process cmd -ArgumentList "/c python -m venv venv" -WorkingDirectory "scraper" -NoNewWindow -Wait
    Write-Host "Installing Scraper requirements..." -ForegroundColor Gray
    Start-Process cmd -ArgumentList "/c .\venv\Scripts\pip install -r requirements.txt" -WorkingDirectory "scraper" -NoNewWindow -Wait
} else {
    Write-Host "[OK] Scraper Service virtual environment found." -ForegroundColor Green
}

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "[RUN] Starting all services in separate console windows..." -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green

# Launch AI Service (FastAPI)
Write-Host "Launching AI Service (Port 8000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ai_service; .\venv\Scripts\python main.py"

# Launch Spring Boot Backend (with H2 database profile)
Write-Host "Launching Spring Boot Backend (Port 8080 - using local H2 database)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; .\mvnw spring-boot:run"

# Launch Web Scraper Scheduler
Write-Host "Launching Scraper Engine Scheduler..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd scraper; .\venv\Scripts\python scheduler.py"

# Launch React Frontend (Vite)
Write-Host "Launching React Frontend (Port 5173)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host ""
Write-Host "[OK] All services started successfully!" -ForegroundColor Green
Write-Host "1. Wait a few seconds for the Spring Boot and FastAPI servers to initialize." -ForegroundColor Gray
Write-Host "2. Your default web browser will host the UI at: http://localhost:5173" -ForegroundColor Gray
Write-Host "3. To exit, close the launched console terminals." -ForegroundColor Gray
