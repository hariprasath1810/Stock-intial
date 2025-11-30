# Virtual Energy Advisor – Portfolio Energy Optimization Copilot for Stockland

A full-stack GenAI application for portfolio energy management, ESG compliance, and decarbonization planning.

## Architecture

- **Frontend**: Next.js 14 (TypeScript, App Router, React Server Components)
- **Backend**: FastAPI (Python) with typed Pydantic models
- **LLM & RAG**: Gemini 2.5 Flash via LangChain
- **Data**: Synthetic CSV/JSON data with SQLite storage
- **Vector Store**: FAISS for policy document embeddings

## Project Structure

```
/backend          - FastAPI application
  /app
    /api          - API route handlers
    /models       - Pydantic models
    /services     - Business logic (LLM agents, RAG, calculations)
    /data         - Data access layer
  /data           - Synthetic data files (CSV/JSON)
  /policies       - ESG policy PDFs for RAG
  
/frontend         - Next.js application
  /app            - App router pages
  /components     - React components
  /lib            - Utilities and API client
  /types          - TypeScript types
```

## Setup Instructions

### Prerequisites

- Python 3.10+
- Node.js 18+
- Google Cloud API key with Gemini API access

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Create virtual environment:
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create `.env` file:
   ```
   GOOGLE_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.0-flash-exp
   ```

5. Initialize data (loads synthetic data and builds RAG index):
   ```bash
   python -m app.init_data
   ```

6. Run the server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

   Backend will be available at `http://localhost:8000`
   API docs at `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env.local` file:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

   Frontend will be available at `http://localhost:3000`

## Features

### 1. Executive Command Centre
- Portfolio KPIs and performance metrics
- Heatmap visualization (state × asset type)
- AI-generated portfolio summaries
- Outlier asset identification

### 2. Asset Cockpit
- Individual asset diagnostics
- Energy consumption trends and patterns
- AI-powered root cause analysis
- Quick wins vs. CAPEX recommendations

### 3. Scenario & Program Lab
- What-if scenario modeling
- Measure selection and impact calculation
- Program pipeline management
- Governance workflow tracking

### 4. Policy & Governance Brain
- RAG-powered policy Q&A over Stockland ESG documents
- Governance compliance checking
- Context-aware policy retrieval

### 5. Workflow & Comms Hub
- Task management (Kanban board)
- AI-generated email drafts for stakeholders
- Action log and audit trail

## Data Model

### Assets
- asset_id, name, type (RETAIL/OFFICE/LOGISTICS)
- state, size_m2, NABERS ratings
- performance flags

### Energy Metrics
- Time-series energy consumption (kWh)
- Energy intensity (kWh/m²)
- Cost and emissions
- Variance to benchmark

### Measures Library
- Operational and CAPEX measures
- Default savings percentages
- Cost estimates

### Scenarios & Programs
- Baseline vs. scenario modeling
- CAPEX and payback calculations
- Governance status tracking

## LLM Agents

1. **Portfolio Narrator** - High-level portfolio summaries
2. **Asset Diagnostician** - Root cause analysis for underperforming assets
3. **Scenario Narrator** - Scenario impact explanations
4. **Policy RAG Brain** - Policy document Q&A
5. **Comms Generator** - Stakeholder email drafts
6. **Governance Checker** - Compliance validation

## API Endpoints

See `http://localhost:8000/docs` for full interactive API documentation.

Key endpoint groups:
- `/api/portfolio/*` - Portfolio-level metrics and summaries
- `/api/assets/*` - Asset data and diagnostics
- `/api/scenarios/*` - Scenario modeling
- `/api/programs/*` - Program management
- `/api/policy/*` - RAG queries
- `/api/governance/*` - Compliance checks
- `/api/tasks/*` - Task management
- `/api/emails/*` - Email generation

## Technology Stack

**Backend:**
- FastAPI - Web framework
- Pydantic - Data validation
- LangChain - LLM orchestration
- FAISS - Vector store
- SQLite - Lightweight database
- PyPDF2 - PDF processing

**Frontend:**
- Next.js 14 - React framework
- TypeScript - Type safety
- Tailwind CSS - Styling
- Recharts - Data visualization
- Lucide React - Icons

## Development Notes

- All data is synthetic and for demonstration purposes only
- Policy PDFs are placeholder documents with sample ESG content
- LLM responses may vary; prompts are tuned for Gemini 2.5 Flash
- CORS is enabled for local development

## License

Prototype for demonstration purposes.
