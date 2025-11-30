# Virtual Energy Advisor - System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                                     │
│                     http://localhost:3000                                │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
                                 │ HTTP/REST
                                 │
┌────────────────────────────────▼────────────────────────────────────────┐
│                         NEXT.JS FRONTEND                                 │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  App Router Pages                                                │   │
│  │  • / (Executive Command Centre)                                  │   │
│  │  • /assets (Asset Cockpit)                                       │   │
│  │  • /assets/[id] (Asset Detail)                                   │   │
│  │  • /scenarios (Scenario & Program Lab)                           │   │
│  │  • /policy (Policy & Governance Brain)                           │   │
│  │  • /workflow (Workflow & Comms Hub)                              │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  Components                                                       │   │
│  │  • Sidebar (Navigation)                                           │   │
│  │  • KPI Cards, Charts, Tables, Modals                             │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  API Client (lib/api.ts)                                         │   │
│  │  • Typed methods for all endpoints                               │   │
│  │  • Error handling                                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
                                 │ REST API Calls
                                 │
┌────────────────────────────────▼────────────────────────────────────────┐
│                      FASTAPI BACKEND                                     │
│                   http://localhost:8000                                  │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  API Endpoints (app/main.py)                                     │   │
│  │  • Portfolio: /api/portfolio/*                                   │   │
│  │  • Assets: /api/assets/*                                         │   │
│  │  • Scenarios: /api/scenarios/*                                   │   │
│  │  • Programs: /api/programs/*                                     │   │
│  │  • Measures: /api/measures/*                                     │   │
│  │  • Policy: /api/policy/*                                         │   │
│  │  • Governance: /api/governance/*                                 │   │
│  │  • Tasks: /api/tasks/*                                           │   │
│  │  • Emails: /api/emails/*                                         │   │
│  │  • Action Log: /api/action-log                                   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  Business Logic (app/services.py)                                │   │
│  │  • ScenarioService (modeling & calculations)                     │   │
│  │  • PortfolioService (aggregations & KPIs)                        │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  Data Store (app/data_store.py)                                  │   │
│  │  • In-memory DataFrames (assets, metrics, benchmarks, measures)  │   │
│  │  • Runtime storage (scenarios, programs, tasks, emails)          │   │
│  │  • Action log                                                     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                 │
                    ┌────────────┴────────────┐
                    │                         │
                    ▼                         ▼
┌───────────────────────────────┐  ┌──────────────────────────────┐
│   LLM SERVICE                 │  │   RAG SERVICE                │
│   (app/llm_service.py)        │  │   (app/rag_service.py)       │
│                               │  │                              │
│  ┌─────────────────────────┐ │  │  ┌────────────────────────┐ │
│  │ AI Agents:              │ │  │  │ Vector Store (FAISS)   │ │
│  │ • Portfolio Narrator    │ │  │  │ • Policy documents     │ │
│  │ • Asset Diagnostician   │ │  │  │ • Embeddings           │ │
│  │ • Scenario Narrator     │ │  │  │ • Retrieval chain      │ │
│  │ • Email Generator       │ │  │  └────────────────────────┘ │
│  │ • Governance Checker    │ │  │                              │
│  └─────────────────────────┘ │  └──────────────────────────────┘
│                               │                 │
│  Uses: Gemini 2.5 Flash      │                 │
└───────────────┬───────────────┘                 │
                │                                 │
                │                                 │
                └─────────────┬───────────────────┘
                              │
                              ▼
                ┌──────────────────────────────┐
                │   GOOGLE GEMINI API          │
                │                              │
                │  • gemini-2.0-flash-exp      │
                │  • models/embedding-001      │
                └──────────────────────────────┘


┌─────────────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                                       │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  CSV Files (data/)                                               │   │
│  │  • assets.csv (20 assets)                                        │   │
│  │  • energy_metrics.csv (120 records, 6 months)                    │   │
│  │  • benchmarks.csv (18 benchmarks)                                │   │
│  │  • measures.csv (15 measures)                                    │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  Policy Documents (data/policies/)                               │   │
│  │  • Sample ESG policy content                                     │   │
│  │  • Indexed in FAISS vector store                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘


DATA FLOW EXAMPLES:

1. Portfolio Summary Generation:
   Browser → GET /api/portfolio/kpis → PortfolioService → DataStore → Response
   Browser → POST /api/portfolio/summary → LLMService.generate_portfolio_summary()
   → Gemini API → AI-generated narrative → Response

2. Asset Diagnostic:
   Browser → POST /api/assets/{id}/diagnostic → LLMService.generate_asset_diagnostic()
   → Gemini API → Diagnostic with quick wins & CAPEX → Response

3. Scenario Creation:
   Browser → POST /api/scenarios → ScenarioService.create_scenario()
   → Calculate baseline & scenario → LLMService.generate_scenario_narrative()
   → Gemini API → Scenario with narrative → Response

4. Policy Query:
   Browser → POST /api/policy/query → RAGService.query()
   → FAISS similarity search → Retrieve documents → LLMService
   → Gemini API → Answer with sources → Response

5. Email Generation:
   Browser → POST /api/emails/generate → LLMService.generate_email()
   → Gemini API → Email subject & body → EmailDraft → Response


TECHNOLOGY STACK:

Backend:
├── FastAPI 0.109 (Web framework)
├── Pydantic 2.5 (Data validation)
├── LangChain 0.1.4 (LLM orchestration)
├── langchain-google-genai 0.0.6 (Gemini integration)
├── FAISS 1.7.4 (Vector store)
├── Pandas 2.1.4 (Data manipulation)
└── Python 3.10+

Frontend:
├── Next.js 14.1 (React framework)
├── TypeScript 5 (Type safety)
├── Tailwind CSS 3.3 (Styling)
├── Recharts 2.10 (Charts)
├── Lucide React 0.309 (Icons)
└── Node.js 18+


DEPLOYMENT ARCHITECTURE (Local Development):

┌──────────────┐         ┌──────────────┐
│   Frontend   │         │   Backend    │
│   :3000      │ ◄─────► │   :8000      │
└──────────────┘         └──────┬───────┘
                                │
                         ┌──────▼───────┐
                         │  Gemini API  │
                         │  (Cloud)     │
                         └──────────────┘
```

## Key Architectural Decisions

1. **Monorepo Structure**: Separate backend and frontend for independent deployment
2. **In-Memory Data Store**: Fast for prototype, easy to replace with database
3. **LangChain Abstraction**: Flexible LLM integration, easy to swap models
4. **FAISS Vector Store**: Efficient similarity search, no external dependencies
5. **REST API**: Simple, well-understood, easy to test
6. **TypeScript Types**: Strong typing across stack for reliability
7. **Synthetic Data**: Realistic but safe for demonstration

## Scalability Considerations

- **Data Store**: Replace with PostgreSQL or MongoDB for production
- **Vector Store**: Migrate to Pinecone or Weaviate for scale
- **Caching**: Add Redis for LLM response caching
- **Authentication**: Implement OAuth2/JWT
- **Rate Limiting**: Protect API endpoints
- **Monitoring**: Add logging and observability
- **Deployment**: Containerize with Docker, deploy to cloud
