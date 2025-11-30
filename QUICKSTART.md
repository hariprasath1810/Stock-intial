# Quick Start Guide - Virtual Energy Advisor

This guide will help you get the Virtual Energy Advisor up and running quickly.

## Prerequisites

- **Python 3.10+** installed
- **Node.js 18+** and npm installed
- **Google Cloud API key** with Gemini API access

## Step 1: Backend Setup

### 1.1 Navigate to backend directory
```powershell
cd backend
```

### 1.2 Create and activate virtual environment
```powershell
python -m venv venv
.\venv\Scripts\activate
```

### 1.3 Install dependencies
```powershell
pip install -r requirements.txt
```

### 1.4 Configure environment variables

Create a `.env` file in the `backend` directory with:

```
GOOGLE_API_KEY=your_actual_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash-exp
EMBEDDING_MODEL=models/embedding-001
```

**Important:** Replace `your_actual_gemini_api_key_here` with your real Google API key.

### 1.5 Generate synthetic data and initialize RAG

```powershell
python generate_metrics.py
python -m app.init_data
```

This will:
- Generate 6 months of synthetic energy metrics for 20 assets
- Load data into the data store
- Build the RAG vector index from policy documents

### 1.6 Start the backend server

```powershell
uvicorn app.main:app --reload --port 8000
```

The backend API will be available at `http://localhost:8000`
API documentation at `http://localhost:8000/docs`

## Step 2: Frontend Setup

### 2.1 Open a new terminal and navigate to frontend directory

```powershell
cd frontend
```

### 2.2 Install dependencies

```powershell
npm install
```

### 2.3 Configure environment variables

Create a `.env.local` file in the `frontend` directory with:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 2.4 Start the development server

```powershell
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Step 3: Explore the Application

Open your browser to `http://localhost:3000` and explore:

1. **Executive Command Centre** (`/`)
   - View portfolio KPIs
   - Generate AI portfolio summaries
   - See worst-performing assets

2. **Asset Cockpit** (`/assets`)
   - Browse all assets
   - Click on an asset to see details
   - Generate AI diagnostics
   - Create tasks and emails

3. **Scenario & Program Lab** (`/scenarios`)
   - Build what-if scenarios
   - Select assets and measures
   - View impact calculations
   - Create programs from scenarios

4. **Policy & Governance** (`/policy`)
   - Ask questions about ESG policies
   - Get AI-powered answers with sources
   - Try sample queries

5. **Workflow & Comms** (`/workflow`)
   - View Kanban task board
   - Manage email drafts
   - Update task statuses

## Troubleshooting

### Backend won't start
- Ensure Python 3.10+ is installed: `python --version`
- Check that virtual environment is activated
- Verify all dependencies installed: `pip list`
- Check `.env` file exists with valid API key

### Frontend won't start
- Ensure Node.js 18+ is installed: `node --version`
- Delete `node_modules` and `.next` folders, then run `npm install` again
- Check `.env.local` file exists

### API errors
- Ensure backend is running on port 8000
- Check browser console for CORS errors
- Verify `NEXT_PUBLIC_API_URL` in frontend `.env.local`

### LLM/RAG errors
- Verify your Google API key is valid
- Check you have Gemini API access enabled
- Review backend terminal for error messages

## Data Notes

- All data is **synthetic** and for demonstration only
- Energy metrics cover 6 months (Jul 2024 - Dec 2024)
- 20 assets across Retail, Office, and Logistics types
- 15 energy efficiency measures in the library
- Policy documents are sample content (not real Stockland policies)

## Next Steps

- Experiment with different scenarios
- Generate diagnostics for underperforming assets
- Create tasks and email drafts
- Ask policy questions
- Build programs from scenarios

## Support

For issues or questions, check:
- Backend logs in the terminal running uvicorn
- Frontend logs in browser developer console
- API documentation at `http://localhost:8000/docs`

---

**Enjoy exploring the Virtual Energy Advisor!**
