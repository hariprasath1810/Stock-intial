/**
 * API client for the Virtual Energy Advisor backend.
 */

import type {
    Asset, AssetMetrics, Measure, Scenario, Program, Task, EmailDraft,
    PortfolioKPIs, PortfolioSummaryResponse, DiagnosticResult,
    PolicyQueryResponse, GovernanceCheckResponse, ActionLogEvent,
    AssetType, State, TaskStatus, ContextType, RecipientType, ScopeType
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class APIClient {
    private baseURL: string;

    constructor(baseURL: string = API_URL) {
        this.baseURL = baseURL;
    }

    private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
        const url = `${this.baseURL}${endpoint}`;

        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options?.headers,
                },
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
                throw new Error(error.detail || `HTTP ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error(`API request failed: ${endpoint}`, error);
            throw error;
        }
    }

    // Portfolio
    async getPortfolioKPIs(period?: string): Promise<PortfolioKPIs> {
        const query = period ? `?period=${period}` : '';
        return this.request(`/api/portfolio/kpis${query}`);
    }

    async getPortfolioOutliers(limit: number = 10): Promise<any[]> {
        return this.request(`/api/portfolio/outliers?limit=${limit}`);
    }

    async getPortfolioSummary(period: string): Promise<PortfolioSummaryResponse> {
        return this.request('/api/portfolio/summary', {
            method: 'POST',
            body: JSON.stringify({ period }),
        });
    }

    async getAvailablePeriods(): Promise<{ periods: string[] }> {
        return this.request('/api/portfolio/periods');
    }

    async getPortfolioTrends(): Promise<any[]> {
        return this.request('/api/portfolio/trends');
    }

    // Assets
    async getAssets(filters?: {
        asset_type?: AssetType;
        state?: State;
        has_flags?: boolean;
    }): Promise<Asset[]> {
        const params = new URLSearchParams();
        if (filters?.asset_type) params.append('asset_type', filters.asset_type);
        if (filters?.state) params.append('state', filters.state);
        if (filters?.has_flags !== undefined) params.append('has_flags', String(filters.has_flags));

        const query = params.toString() ? `?${params}` : '';
        return this.request(`/api/assets${query}`);
    }

    async getAsset(assetId: string): Promise<Asset> {
        return this.request(`/api/assets/${assetId}`);
    }

    async getAssetMetrics(assetId: string, options?: {
        period?: string;
        last_n_months?: number;
    }): Promise<AssetMetrics[]> {
        const params = new URLSearchParams();
        if (options?.period) params.append('period', options.period);
        if (options?.last_n_months) params.append('last_n_months', String(options.last_n_months));

        const query = params.toString() ? `?${params}` : '';
        return this.request(`/api/assets/${assetId}/metrics${query}`);
    }

    async generateAssetDiagnostic(assetId: string): Promise<DiagnosticResult> {
        return this.request(`/api/assets/${assetId}/diagnostic`, {
            method: 'POST',
        });
    }

    // Scenarios
    async createScenario(data: {
        scope_type: ScopeType;
        asset_ids?: string[];
        segment_filter?: Record<string, any>;
        measure_ids: string[];
    }): Promise<Scenario> {
        return this.request('/api/scenarios', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async getScenario(scenarioId: string): Promise<Scenario> {
        return this.request(`/api/scenarios/${scenarioId}`);
    }

    async getAllScenarios(): Promise<Scenario[]> {
        return this.request('/api/scenarios');
    }

    // Programs
    async createProgram(data: { name: string; scenario_id: string }): Promise<Program> {
        return this.request('/api/programs', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async getProgram(programId: string): Promise<Program> {
        return this.request(`/api/programs/${programId}`);
    }

    async getAllPrograms(): Promise<Program[]> {
        return this.request('/api/programs');
    }

    async updateProgram(programId: string, data: {
        status?: string;
        governance_notes?: string;
    }): Promise<Program> {
        return this.request(`/api/programs/${programId}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    // Measures
    async getMeasures(category?: string): Promise<Measure[]> {
        const query = category ? `?category=${category}` : '';
        return this.request(`/api/measures${query}`);
    }

    async getMeasure(measureId: string): Promise<Measure> {
        return this.request(`/api/measures/${measureId}`);
    }

    // Policy & Governance
    async queryPolicy(query: string, context?: Record<string, string>): Promise<PolicyQueryResponse> {
        return this.request('/api/policy/query', {
            method: 'POST',
            body: JSON.stringify({ query, context }),
        });
    }

    async checkGovernance(programId: string): Promise<GovernanceCheckResponse> {
        return this.request('/api/governance/check', {
            method: 'POST',
            body: JSON.stringify({ program_id: programId }),
        });
    }

    async rebuildRagIndex(): Promise<{ status: string; message: string }> {
        return this.request('/api/rag/rebuild', {
            method: 'POST',
        });
    }

    // Tasks
    async createTask(data: {
        title: string;
        description: string;
        asset_id?: string;
        program_id?: string;
        owner_role: string;
        due_date?: string;
    }): Promise<Task> {
        return this.request('/api/tasks', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async getTasks(filters?: {
        asset_id?: string;
        program_id?: string;
        status?: TaskStatus;
    }): Promise<Task[]> {
        const params = new URLSearchParams();
        if (filters?.asset_id) params.append('asset_id', filters.asset_id);
        if (filters?.program_id) params.append('program_id', filters.program_id);
        if (filters?.status) params.append('status', filters.status);

        const query = params.toString() ? `?${params}` : '';
        return this.request(`/api/tasks${query}`);
    }

    async updateTask(taskId: string, data: {
        status?: TaskStatus;
        description?: string;
        due_date?: string;
    }): Promise<Task> {
        return this.request(`/api/tasks/${taskId}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    // Emails
    async generateEmail(data: {
        context_type: ContextType;
        context_id: string;
        recipient_type: RecipientType;
        additional_context?: string;
    }): Promise<EmailDraft> {
        return this.request('/api/emails/generate', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async getEmails(filters?: {
        context_type?: ContextType;
        context_id?: string;
    }): Promise<EmailDraft[]> {
        const params = new URLSearchParams();
        if (filters?.context_type) params.append('context_type', filters.context_type);
        if (filters?.context_id) params.append('context_id', filters.context_id);

        const query = params.toString() ? `?${params}` : '';
        return this.request(`/api/emails${query}`);
    }

    // Action Log
    async getActionLog(filters?: {
        asset_id?: string;
        program_id?: string;
        limit?: number;
    }): Promise<ActionLogEvent[]> {
        const params = new URLSearchParams();
        if (filters?.asset_id) params.append('asset_id', filters.asset_id);
        if (filters?.program_id) params.append('program_id', filters.program_id);
        if (filters?.limit) params.append('limit', String(filters.limit));

        const query = params.toString() ? `?${params}` : '';
        return this.request(`/api/action-log${query}`);
    }

    // Health
    async healthCheck(): Promise<any> {
        return this.request('/health');
    }
}

export const api = new APIClient();
