/**
 * TypeScript types matching the backend Pydantic models.
 */

export type AssetType = 'RETAIL' | 'OFFICE' | 'LOGISTICS';
export type State = 'NSW' | 'QLD' | 'VIC' | 'SA' | 'WA' | 'TAS';
export type MeasureCategory = 'OPERATIONAL' | 'CAPEX';
export type ProgramStatus = 'DRAFT' | 'UNDER_REVIEW' | 'APPROVED' | 'IN_DELIVERY' | 'CLOSED';
export type TaskStatus = 'BACKLOG' | 'IN_PROGRESS' | 'WAITING_APPROVAL' | 'DONE';
export type RecipientType = 'OPS_MANAGER' | 'TENANTS' | 'CAPEX_COMMITTEE' | 'EXECUTIVE' | 'ASSET_MANAGER';
export type ContextType = 'ASSET' | 'PROGRAM' | 'SCENARIO';
export type ScopeType = 'ASSETS' | 'SEGMENT' | 'PORTFOLIO';

export interface Asset {
    asset_id: string;
    name: string;
    type: AssetType;
    state: State;
    size_m2: number;
    nabers_rating_target?: number;
    nabers_rating_actual?: number;
    flags: string[];
}

export interface AssetMetrics {
    asset_id: string;
    period: string;
    energy_kwh: number;
    kwh_per_m2: number;
    cost: number;
    emissions_tonnes: number;
    variance_to_benchmark_pct: number;
    spike_flag: boolean;
    base_load_flag: boolean;
}

export interface Benchmark {
    asset_type: AssetType;
    state: State;
    benchmark_kwh_per_m2: number;
    benchmark_emissions_intensity: number;
}

export interface Measure {
    measure_id: string;
    name: string;
    category: MeasureCategory;
    default_saving_pct: number;
    capex_per_m2?: number;
    capex_fixed?: number;
    applicability: string;
    description?: string;
}

export interface ScenarioAggregates {
    energy_kwh: number;
    emissions_tonnes: number;
    cost: number;
    capex: number;
    payback_years?: number;
}

export interface Scenario {
    scenario_id: string;
    scope_type: ScopeType;
    asset_ids: string[];
    measure_ids: string[];
    baseline: ScenarioAggregates;
    scenario: ScenarioAggregates;
    narrative?: string;
    created_at: string;
}

export interface Program {
    program_id: string;
    name: string;
    scenario_id: string;
    status: ProgramStatus;
    governance_notes?: string;
    created_at: string;
    updated_at: string;
}

export interface DiagnosticResult {
    asset_id: string;
    explanation: string;
    quick_wins: Array<{
        title: string;
        description: string;
        estimated_saving_pct: number;
    }>;
    capex_options: Array<{
        title: string;
        description: string;
        estimated_saving_pct: number;
        capex_estimate?: number;
    }>;
    generated_at: string;
}

export interface PolicySource {
    doc_id: string;
    snippet: string;
    page?: number;
}

export interface PolicyQueryResponse {
    answer: string;
    sources: PolicySource[];
}

export interface GovernanceCheckResponse {
    compliant: boolean;
    gaps: string[];
    required_steps: string[];
    recommendations: string;
}

export interface Task {
    task_id: string;
    title: string;
    description: string;
    asset_id?: string;
    program_id?: string;
    owner_role: string;
    due_date?: string;
    status: TaskStatus;
    created_at: string;
}

export interface EmailDraft {
    email_id: string;
    context_type: ContextType;
    context_id: string;
    recipient_type: RecipientType;
    subject: string;
    body: string;
    status: string;
    created_at: string;
}

export interface PortfolioKPIs {
    period: string;
    total_energy_kwh: number;
    total_emissions_tonnes: number;
    total_cost: number;
    avg_energy_intensity: number;
    variance_to_benchmark_pct: number;
    red_asset_count: number;
    active_program_count: number;
    outlier_assets: string[];
}

export interface PortfolioSummaryResponse {
    period: string;
    kpis: PortfolioKPIs;
    narrative: string;
    generated_at: string;
}

export interface ActionLogEvent {
    event_id: string;
    timestamp: string;
    type: string;
    metadata: Record<string, any>;
    asset_id?: string;
    program_id?: string;
    scenario_id?: string;
}
