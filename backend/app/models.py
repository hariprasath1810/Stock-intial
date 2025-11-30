"""
Pydantic models for the Virtual Energy Advisor API.
These models define the data structures used throughout the application.
"""

from enum import Enum
from typing import Optional, List, Dict, Any
from datetime import datetime, date
from pydantic import BaseModel, Field


# ============================================================================
# Enums
# ============================================================================

class AssetType(str, Enum):
    RETAIL = "RETAIL"
    OFFICE = "OFFICE"
    LOGISTICS = "LOGISTICS"


class State(str, Enum):
    NSW = "NSW"
    QLD = "QLD"
    VIC = "VIC"
    SA = "SA"
    WA = "WA"
    TAS = "TAS"


class MeasureCategory(str, Enum):
    OPERATIONAL = "OPERATIONAL"
    CAPEX = "CAPEX"


class ProgramStatus(str, Enum):
    DRAFT = "DRAFT"
    UNDER_REVIEW = "UNDER_REVIEW"
    APPROVED = "APPROVED"
    IN_DELIVERY = "IN_DELIVERY"
    CLOSED = "CLOSED"


class TaskStatus(str, Enum):
    BACKLOG = "BACKLOG"
    IN_PROGRESS = "IN_PROGRESS"
    WAITING_APPROVAL = "WAITING_APPROVAL"
    DONE = "DONE"


class RecipientType(str, Enum):
    OPS_MANAGER = "OPS_MANAGER"
    TENANTS = "TENANTS"
    CAPEX_COMMITTEE = "CAPEX_COMMITTEE"
    EXECUTIVE = "EXECUTIVE"
    ASSET_MANAGER = "ASSET_MANAGER"


class ContextType(str, Enum):
    ASSET = "ASSET"
    PROGRAM = "PROGRAM"
    SCENARIO = "SCENARIO"


class EventType(str, Enum):
    ASSET_FLAGGED = "ASSET_FLAGGED"
    DIAGNOSTIC_GENERATED = "DIAGNOSTIC_GENERATED"
    SCENARIO_CREATED = "SCENARIO_CREATED"
    PROGRAM_CREATED = "PROGRAM_CREATED"
    EMAIL_GENERATED = "EMAIL_GENERATED"
    TASK_CREATED = "TASK_CREATED"
    TASK_COMPLETED = "TASK_COMPLETED"
    PROGRAM_STATUS_CHANGED = "PROGRAM_STATUS_CHANGED"


class ScopeType(str, Enum):
    ASSETS = "ASSETS"
    SEGMENT = "SEGMENT"
    PORTFOLIO = "PORTFOLIO"


# ============================================================================
# Asset Models
# ============================================================================

class Asset(BaseModel):
    asset_id: str
    name: str
    type: AssetType
    state: State
    size_m2: float
    nabers_rating_target: Optional[float] = None
    nabers_rating_actual: Optional[float] = None
    flags: List[str] = Field(default_factory=list)


class AssetMetrics(BaseModel):
    asset_id: str
    period: str
    energy_kwh: float
    kwh_per_m2: float
    cost: float
    emissions_tonnes: float
    variance_to_benchmark_pct: float
    spike_flag: bool = False
    base_load_flag: bool = False


class Benchmark(BaseModel):
    asset_type: AssetType
    state: State
    benchmark_kwh_per_m2: float
    benchmark_emissions_intensity: float


# ============================================================================
# Measures & Scenarios
# ============================================================================

class Measure(BaseModel):
    measure_id: str
    name: str
    category: MeasureCategory
    default_saving_pct: float = Field(ge=0, le=1)
    capex_per_m2: Optional[float] = None
    capex_fixed: Optional[float] = None
    applicability: str = "ALL"
    description: Optional[str] = None


class ScenarioAggregates(BaseModel):
    energy_kwh: float
    emissions_tonnes: float
    cost: float
    capex: float = 0
    payback_years: Optional[float] = None


class ScenarioRequest(BaseModel):
    scope_type: ScopeType
    asset_ids: Optional[List[str]] = None
    segment_filter: Optional[Dict[str, Any]] = None
    measure_ids: List[str]


class Scenario(BaseModel):
    scenario_id: str
    scope_type: ScopeType
    asset_ids: List[str]
    measure_ids: List[str]
    baseline: ScenarioAggregates
    scenario: ScenarioAggregates
    narrative: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)


# ============================================================================
# Programs
# ============================================================================

class ProgramCreate(BaseModel):
    name: str
    scenario_id: str


class ProgramUpdate(BaseModel):
    status: Optional[ProgramStatus] = None
    governance_notes: Optional[str] = None


class Program(BaseModel):
    program_id: str
    name: str
    scenario_id: str
    status: ProgramStatus = ProgramStatus.DRAFT
    governance_notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)


# ============================================================================
# Diagnostics
# ============================================================================

class DiagnosticResult(BaseModel):
    asset_id: str
    explanation: str
    quick_wins: List[Dict[str, Any]]
    capex_options: List[Dict[str, Any]]
    generated_at: datetime = Field(default_factory=datetime.now)


# ============================================================================
# Policy & Governance
# ============================================================================

class PolicyQueryRequest(BaseModel):
    query: str
    context: Optional[Dict[str, str]] = None


class PolicySource(BaseModel):
    doc_id: str
    snippet: str
    page: Optional[int] = None


class PolicyQueryResponse(BaseModel):
    answer: str
    sources: List[PolicySource]


class GovernanceCheckRequest(BaseModel):
    program_id: str


class GovernanceCheckResponse(BaseModel):
    compliant: bool
    gaps: List[str]
    required_steps: List[str]
    recommendations: str


# ============================================================================
# Workflow & Communications
# ============================================================================

class TaskCreate(BaseModel):
    title: str
    description: str
    asset_id: Optional[str] = None
    program_id: Optional[str] = None
    owner_role: str
    due_date: Optional[date] = None


class TaskUpdate(BaseModel):
    status: Optional[TaskStatus] = None
    description: Optional[str] = None
    due_date: Optional[date] = None


class Task(BaseModel):
    task_id: str
    title: str
    description: str
    asset_id: Optional[str] = None
    program_id: Optional[str] = None
    owner_role: str
    due_date: Optional[date] = None
    status: TaskStatus = TaskStatus.BACKLOG
    created_at: datetime = Field(default_factory=datetime.now)


class EmailGenerateRequest(BaseModel):
    context_type: ContextType
    context_id: str
    recipient_type: RecipientType
    additional_context: Optional[str] = None


class EmailDraft(BaseModel):
    email_id: str
    context_type: ContextType
    context_id: str
    recipient_type: RecipientType
    subject: str
    body: str
    status: str = "DRAFT"
    created_at: datetime = Field(default_factory=datetime.now)


class ActionLogEvent(BaseModel):
    event_id: str
    timestamp: datetime = Field(default_factory=datetime.now)
    type: EventType
    metadata: Dict[str, Any] = Field(default_factory=dict)
    asset_id: Optional[str] = None
    program_id: Optional[str] = None
    scenario_id: Optional[str] = None


# ============================================================================
# Portfolio & KPIs
# ============================================================================

class PortfolioKPIs(BaseModel):
    period: str
    total_energy_kwh: float
    total_emissions_tonnes: float
    total_cost: float
    avg_energy_intensity: float
    variance_to_benchmark_pct: float
    red_asset_count: int
    active_program_count: int
    outlier_assets: List[str]


class PortfolioSummaryRequest(BaseModel):
    period: str


class PortfolioSummaryResponse(BaseModel):
    period: str
    kpis: PortfolioKPIs
    narrative: str
    generated_at: datetime = Field(default_factory=datetime.now)
