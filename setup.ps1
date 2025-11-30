# Virtual Energy Advisor - Setup Helper Script
# Run this script to check prerequisites and guide setup

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Virtual Energy Advisor - Setup Helper" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check Python
Write-Host "Checking Python..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✓ $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Python not found. Please install Python 3.10+" -ForegroundColor Red
    exit 1
}

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version 2>&1
    Write-Host "✓ Node.js $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js not found. Please install Node.js 18+" -ForegroundColor Red
    exit 1
}

# Check npm
Write-Host "Checking npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version 2>&1
    Write-Host "✓ npm $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ npm not found" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Prerequisites Check Complete!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check for .env files
Write-Host "Checking configuration files..." -ForegroundColor Yellow
Write-Host ""

$backendEnvExists = Test-Path "backend\.env"
if (-not $backendEnvExists) {
    Write-Host "⚠ Backend .env file not found" -ForegroundColor Yellow
    Write-Host "  You need to create backend\.env with your Google API key" -ForegroundColor Yellow
    Write-Host "  Copy backend\.env.example to backend\.env and add your key" -ForegroundColor Yellow
    Write-Host ""
}

$frontendEnvExists = Test-Path "frontend\.env.local"
if (-not $frontendEnvExists) {
    Write-Host "⚠ Frontend .env.local file not found" -ForegroundColor Yellow
    Write-Host "  Creating frontend\.env.local with default settings..." -ForegroundColor Yellow
    "NEXT_PUBLIC_API_URL=http://localhost:8000" | Out-File -FilePath "frontend\.env.local" -Encoding utf8
    Write-Host "  ✓ Created frontend\.env.local" -ForegroundColor Green
    Write-Host ""
}

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

if (-not $backendEnvExists) {
    Write-Host "1. Create backend\.env file:" -ForegroundColor White
    Write-Host "   Copy backend\.env.example to backend\.env" -ForegroundColor Gray
    Write-Host "   Add your Google API key to GOOGLE_API_KEY" -ForegroundColor Gray
    Write-Host ""
}

Write-Host "2. Setup Backend:" -ForegroundColor White
Write-Host "   cd backend" -ForegroundColor Gray
Write-Host "   python -m venv venv" -ForegroundColor Gray
Write-Host "   .\venv\Scripts\activate" -ForegroundColor Gray
Write-Host "   pip install -r requirements.txt" -ForegroundColor Gray
Write-Host "   python generate_metrics.py" -ForegroundColor Gray
Write-Host "   python -m app.init_data" -ForegroundColor Gray
Write-Host "   uvicorn app.main:app --reload" -ForegroundColor Gray
Write-Host ""

Write-Host "3. Setup Frontend (in new terminal):" -ForegroundColor White
Write-Host "   cd frontend" -ForegroundColor Gray
Write-Host "   npm install" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""

Write-Host "4. Open browser to http://localhost:3000" -ForegroundColor White
Write-Host ""

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "For detailed instructions, see QUICKSTART.md" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
