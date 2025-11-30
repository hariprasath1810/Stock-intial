"""
FastAPI main application for Virtual Energy Advisor.
"""

import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
import uuid
from datetime import datetime, date

from app.models import *
from app.data_store import data_store
from app.services import ScenarioService, PortfolioService
from app.llm_service import get_llm_service
from app.rag_service import get_rag_service

# Load environment variables
load_dotenv()

# Create FastAPI app
app = FastAPI(
    title="Virtual Energy Advisor API",
    description="Portfolio Energy Optimization Copilot for Stockland",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Services
scenario_service = ScenarioService(data_store)
portfolio_service = PortfolioService(data_store)


# ============================================================================
# Startup / Shutdown
# ============================================================================

@app.on_event("startup")
async def startup_event():
    """Initialize data and services on startup."""
    print("Starting Virtual Energy Advisor API...")
    
    # Load data
    data_store.load_data()
    
    # Initialize RAG service
    try:
        rag = get_rag_service()
        rag.build_index()
    except Exception as e:
        print(f"Warning: RAG service initialization failed: {e}")
    
    # Initialize LLM service
    try:
        get_llm_service()
    except Exception as e:
        print(f"Warning: LLM service initialization failed: {e}")
    
    print("API ready!")


# ============================================================================
# Portfolio Endpoints
# ============================================================================

@app.get("/api/portfolio/kpis", response_model=PortfolioKPIs)
async def get_portfolio_kpis(period: Optional[str] = None):
    """Get portfolio KPIs for a period."""
    if not period:
        period = data_store.get_latest_period()
    
    try:
        kpis_data = portfolio_service.get_portfolio_kpis(period)
        return PortfolioKPIs(**kpis_data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/portfolio/outliers")
async def get_portfolio_outliers(limit: int = Query(10, ge=1, le=50)):
    """Get worst-performing assets."""
    period = data_store.get_latest_period()
    outliers = portfolio_service.get_outlier_assets(period, limit)
    return outliers


@app.post("/api/portfolio/summary", response_model=PortfolioSummaryResponse)
async def generate_portfolio_summary(request: PortfolioSummaryRequest):
    """Generate AI-powered portfolio summary."""
    try:
        # Get KPIs
        kpis_data = portfolio_service.get_portfolio_kpis(request.period)
        kpis = PortfolioKPIs(**kpis_data)
        
        # Get outliers
        outliers = portfolio_service.get_outlier_assets(request.period, 10)
        
        # Generate narrative
        llm = get_llm_service()
        narrative = llm.generate_portfolio_summary(
            request.period,
            kpis_data,
            outliers
        )
        
        return PortfolioSummaryResponse(
            period=request.period,
            kpis=kpis,
            narrative=narrative
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/portfolio/periods")
async def get_available_periods():
    """Get all available data periods."""
    return {"periods": data_store.get_all_periods()}


@app.get("/api/portfolio/trends")
async def get_portfolio_trends():
    """Get portfolio trends for all periods."""
    try:
        return portfolio_service.get_portfolio_trends()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# Asset Endpoints
# ============================================================================

@app.get("/api/assets", response_model=List[Asset])
async def get_assets(
    asset_type: Optional[AssetType] = None,
    state: Optional[State] = None,
    has_flags: Optional[bool] = None
):
    """Get assets with optional filters."""
    flags = None
    if has_flags:
        # Return only assets with any flags
        flags = ["HIGH_INTENSITY", "EVENING_SPIKE", "BASE_LOAD_HIGH", "SPIKE_FLAG"]
    
    assets = data_store.get_assets(asset_type=asset_type, state=state, flags=flags)
    return assets


@app.get("/api/assets/{asset_id}", response_model=Asset)
async def get_asset(asset_id: str):
    """Get a single asset by ID."""
    asset = data_store.get_asset(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return asset


@app.get("/api/assets/{asset_id}/metrics", response_model=List[AssetMetrics])
async def get_asset_metrics(
    asset_id: str,
    period: Optional[str] = None,
    last_n_months: Optional[int] = None
):
    """Get metrics for an asset."""
    metrics = data_store.get_asset_metrics(asset_id, period)
    
    if last_n_months:
        metrics = sorted(metrics, key=lambda m: m.period, reverse=True)[:last_n_months]
    
    return metrics


@app.post("/api/assets/{asset_id}/diagnostic", response_model=DiagnosticResult)
async def generate_asset_diagnostic(asset_id: str):
    """Generate AI diagnostic for an asset."""
    try:
        # Get asset
        asset = data_store.get_asset(asset_id)
        if not asset:
            raise HTTPException(status_code=404, detail="Asset not found")
        
        # Get recent metrics (last 30 days / 1 month)
        all_metrics = data_store.get_asset_metrics(asset_id)
        recent_metrics = sorted(all_metrics, key=lambda m: m.period, reverse=True)[:1]
        
        if not recent_metrics:
            raise HTTPException(status_code=404, detail="No metrics found for asset")
        
        # Get benchmark
        benchmark = data_store.get_benchmark(asset.type, asset.state)
        if not benchmark:
            raise HTTPException(status_code=404, detail="No benchmark found")
        
        # Generate diagnostic
        llm = get_llm_service()
        diagnostic_data = llm.generate_asset_diagnostic(
            asset,
            recent_metrics,
            benchmark.benchmark_kwh_per_m2
        )
        
        result = DiagnosticResult(
            asset_id=asset_id,
            explanation=diagnostic_data['explanation'],
            quick_wins=diagnostic_data['quick_wins'],
            capex_options=diagnostic_data['capex_options']
        )
        
        # Log event
        data_store._log_event(
            EventType.DIAGNOSTIC_GENERATED,
            asset_id=asset_id
        )
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# Scenario & Program Endpoints
# ============================================================================

@app.post("/api/scenarios", response_model=Scenario)
async def create_scenario(request: ScenarioRequest):
    """Create a new scenario."""
    try:
        scenario = scenario_service.create_scenario(request)
        
        # Generate narrative
        measures = [data_store.get_measure(m_id) for m_id in request.measure_ids]
        measure_names = [m.name for m in measures if m]
        
        llm = get_llm_service()
        narrative = llm.generate_scenario_narrative(scenario, measure_names)
        scenario.narrative = narrative
        
        # Log event
        data_store._log_event(
            EventType.SCENARIO_CREATED,
            scenario_id=scenario.scenario_id
        )
        
        return scenario
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/scenarios/{scenario_id}", response_model=Scenario)
async def get_scenario(scenario_id: str):
    """Get a scenario by ID."""
    scenario = data_store.get_scenario(scenario_id)
    if not scenario:
        raise HTTPException(status_code=404, detail="Scenario not found")
    return scenario


@app.get("/api/scenarios", response_model=List[Scenario])
async def get_all_scenarios():
    """Get all scenarios."""
    return data_store.get_all_scenarios()


@app.post("/api/programs", response_model=Program)
async def create_program(request: ProgramCreate):
    """Create a program from a scenario."""
    scenario = data_store.get_scenario(request.scenario_id)
    if not scenario:
        raise HTTPException(status_code=404, detail="Scenario not found")
    
    program = Program(
        program_id=str(uuid.uuid4()),
        name=request.name,
        scenario_id=request.scenario_id,
        status=ProgramStatus.DRAFT
    )
    
    data_store.create_program(program)
    return program


@app.get("/api/programs", response_model=List[Program])
async def get_all_programs():
    """Get all programs."""
    return data_store.get_all_programs()


@app.get("/api/programs/{program_id}", response_model=Program)
async def get_program(program_id: str):
    """Get a program by ID."""
    program = data_store.get_program(program_id)
    if not program:
        raise HTTPException(status_code=404, detail="Program not found")
    return program


@app.patch("/api/programs/{program_id}", response_model=Program)
async def update_program(program_id: str, update: ProgramUpdate):
    """Update a program."""
    updates = update.dict(exclude_unset=True)
    program = data_store.update_program(program_id, updates)
    if not program:
        raise HTTPException(status_code=404, detail="Program not found")
    return program


# ============================================================================
# Measures Endpoints
# ============================================================================

@app.get("/api/measures", response_model=List[Measure])
async def get_measures(category: Optional[MeasureCategory] = None):
    """Get all measures."""
    cat_str = category.value if category else None
    return data_store.get_measures(category=cat_str)


@app.get("/api/measures/{measure_id}", response_model=Measure)
async def get_measure(measure_id: str):
    """Get a measure by ID."""
    measure = data_store.get_measure(measure_id)
    if not measure:
        raise HTTPException(status_code=404, detail="Measure not found")
    return measure


# ============================================================================
# Root & Utility Endpoints
# ============================================================================

@app.get("/")
async def root():
    """Redirect to API documentation."""
    from fastapi.responses import RedirectResponse
    return RedirectResponse(url="/docs")


@app.post("/api/rag/rebuild")
async def rebuild_rag_index():
    """Trigger a rebuild of the RAG index."""
    try:
        rag = get_rag_service()
        # Run in a separate thread to avoid blocking? 
        # For simplicity in this prototype, we'll run it synchronously but it might take a few seconds.
        # In production, use BackgroundTasks.
        rag.build_index(force_rebuild=True)
        return {"status": "success", "message": "RAG index rebuilt successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# Policy & Governance Endpoints
# ============================================================================

@app.post("/api/policy/query", response_model=PolicyQueryResponse)
async def query_policy(request: PolicyQueryRequest):
    """Query policy documents using RAG."""
    try:
        rag = get_rag_service()
        
        # Check if vector store is initialized
        if not rag.vector_store:
            # RAG not available, return helpful message
            return PolicyQueryResponse(
                answer=f"""I apologize, but the policy document search system is temporarily unavailable due to API rate limits. 

However, I can provide general guidance based on typical Stockland ESG policies:

**Your question:** {request.query}

**General Response:**
Stockland is committed to sustainability and responsible business practices. For specific policy details, please:

1. Wait for the system to reset (usually within 24 hours)
2. Check the actual policy documents in your data/policies folder
3. Contact your ESG team for immediate policy clarifications

**Note:** This is a temporary limitation. The full RAG-powered policy search will be available once the API quota resets.""",
                sources=[]
            )
        
        response = rag.query(request.query, request.context)
        return response
    except Exception as e:
        error_msg = str(e)
        
        # Check if it's an API quota error
        if "429" in error_msg or "quota" in error_msg.lower() or "rate limit" in error_msg.lower():
            return PolicyQueryResponse(
                answer=f"""The policy search system is currently unavailable due to API rate limits (Google Gemini free tier).

**Your question:** {request.query}

**What happened:**
The system has exceeded its daily quota for document embeddings. This is a temporary limitation of the free tier.

**Solutions:**
1. **Wait ~24 hours** for the quota to reset (resets daily at midnight PT)
2. **Upgrade to paid tier** at https://ai.google.dev/pricing for immediate access
3. **Check policy PDFs directly** in backend/data/policies/

**Available PDFs:**
- environmental-policy---september-2024.pdf

Once the quota resets, you'll be able to ask questions and get AI-powered answers with source citations from your actual policy documents.

**Status:** Temporary - will auto-recover in ~24 hours""",
                sources=[]
            )
        
        # Other errors
        raise HTTPException(status_code=500, detail=f"Policy query failed: {error_msg}")


@app.post("/api/governance/check", response_model=GovernanceCheckResponse)
async def check_governance(request: GovernanceCheckRequest):
    """Check governance compliance for a program."""
    try:
        program = data_store.get_program(request.program_id)
        if not program:
            raise HTTPException(status_code=404, detail="Program not found")
        
        scenario = data_store.get_scenario(program.scenario_id)
        if not scenario:
            raise HTTPException(status_code=404, detail="Scenario not found")
        
        # Get relevant policy context
        rag = get_rag_service()
        policy_response = rag.query(
            f"What are the governance requirements for a CAPEX program of ${scenario.scenario.capex:,.0f}?"
        )
        
        # Check governance
        llm = get_llm_service()
        result = llm.check_governance_compliance(
            program,
            scenario,
            policy_response.answer
        )
        
        return GovernanceCheckResponse(**result)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# Task Endpoints
# ============================================================================

@app.post("/api/tasks", response_model=Task)
async def create_task(request: TaskCreate):
    """Create a new task."""
    task = Task(
        task_id=str(uuid.uuid4()),
        **request.dict()
    )
    data_store.create_task(task)
    return task


@app.get("/api/tasks", response_model=List[Task])
async def get_tasks(
    asset_id: Optional[str] = None,
    program_id: Optional[str] = None,
    status: Optional[TaskStatus] = None
):
    """Get tasks with optional filters."""
    return data_store.get_tasks(asset_id=asset_id, program_id=program_id, status=status)


@app.get("/api/tasks/{task_id}", response_model=Task)
async def get_task(task_id: str):
    """Get a task by ID."""
    task = data_store.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@app.patch("/api/tasks/{task_id}", response_model=Task)
async def update_task(task_id: str, update: TaskUpdate):
    """Update a task."""
    updates = update.dict(exclude_unset=True)
    task = data_store.update_task(task_id, updates)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


# ============================================================================
# Email Endpoints
# ============================================================================

@app.post("/api/emails/generate", response_model=EmailDraft)
async def generate_email(request: EmailGenerateRequest):
    """Generate an email draft."""
    try:
        # Get context data
        context_data = {}
        
        if request.context_type == ContextType.ASSET:
            asset = data_store.get_asset(request.context_id)
            if asset:
                context_data = {
                    'asset_name': asset.name,
                    'issue_summary': f"Energy intensity {', '.join(asset.flags)}",
                    'actions': 'Review HVAC schedules, implement lighting controls'
                }
        
        elif request.context_type == ContextType.PROGRAM:
            program = data_store.get_program(request.context_id)
            scenario = data_store.get_scenario(program.scenario_id) if program else None
            if program and scenario:
                context_data = {
                    'program_name': program.name,
                    'capex': scenario.scenario.capex,
                    'annual_savings': scenario.baseline.cost - scenario.scenario.cost,
                    'payback_years': scenario.scenario.payback_years or 0,
                    'emissions_reduction_pct': ((scenario.baseline.emissions_tonnes - scenario.scenario.emissions_tonnes) / scenario.baseline.emissions_tonnes * 100)
                }
        
        # Generate email
        llm = get_llm_service()
        email_content = llm.generate_email(
            request.recipient_type.value,
            request.context_type.value,
            context_data
        )
        
        # Create email draft
        email = EmailDraft(
            email_id=str(uuid.uuid4()),
            context_type=request.context_type,
            context_id=request.context_id,
            recipient_type=request.recipient_type,
            subject=email_content['subject'],
            body=email_content['body']
        )
        
        data_store.create_email(email)
        return email
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/emails", response_model=List[EmailDraft])
async def get_emails(
    context_type: Optional[ContextType] = None,
    context_id: Optional[str] = None
):
    """Get email drafts."""
    return data_store.get_emails(context_type=context_type, context_id=context_id)


@app.get("/api/emails/{email_id}", response_model=EmailDraft)
async def get_email(email_id: str):
    """Get an email by ID."""
    email = data_store.get_email(email_id)
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    return email


# ============================================================================
# Action Log Endpoints
# ============================================================================

@app.get("/api/action-log", response_model=List[ActionLogEvent])
async def get_action_log(
    asset_id: Optional[str] = None,
    program_id: Optional[str] = None,
    limit: int = Query(50, ge=1, le=200)
):
    """Get action log events."""
    return data_store.get_action_log(asset_id=asset_id, program_id=program_id, limit=limit)


# ============================================================================
# Health Check
# ============================================================================

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "assets_count": len(data_store.get_assets()),
        "periods_available": len(data_store.get_all_periods())
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
