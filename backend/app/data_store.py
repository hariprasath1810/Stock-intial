"""
Data access layer for the Virtual Energy Advisor.
Handles loading and querying synthetic data from CSV files and in-memory storage.
"""

import pandas as pd
import json
from typing import List, Optional, Dict, Any
from pathlib import Path
from datetime import datetime
import uuid

from app.models import (
    Asset, AssetMetrics, Benchmark, Measure, Scenario, Program,
    Task, EmailDraft, ActionLogEvent, AssetType, State, ProgramStatus,
    TaskStatus, EventType, ContextType, RecipientType
)


class DataStore:
    """In-memory data store for the application."""
    
    def __init__(self, data_dir: str = "data"):
        self.data_dir = Path(data_dir)
        
        # DataFrames for CSV data
        self.assets_df: Optional[pd.DataFrame] = None
        self.metrics_df: Optional[pd.DataFrame] = None
        self.benchmarks_df: Optional[pd.DataFrame] = None
        self.measures_df: Optional[pd.DataFrame] = None
        
        # In-memory storage for runtime entities
        self.scenarios: Dict[str, Scenario] = {}
        self.programs: Dict[str, Program] = {}
        self.tasks: Dict[str, Task] = {}
        self.emails: Dict[str, EmailDraft] = {}
        self.action_log: List[ActionLogEvent] = []
        
    def load_data(self):
        """Load all CSV data into memory."""
        print("Loading data from CSV files...")
        
        self.assets_df = pd.read_csv(self.data_dir / "assets.csv")
        self.metrics_df = pd.read_csv(self.data_dir / "energy_metrics.csv")
        self.benchmarks_df = pd.read_csv(self.data_dir / "benchmarks.csv")
        self.measures_df = pd.read_csv(self.data_dir / "measures.csv")
        
        # Convert flags from string to list
        self.assets_df['flags'] = self.assets_df['flags'].apply(
            lambda x: x.split(',') if pd.notna(x) and x else []
        )
        
        print(f"Loaded {len(self.assets_df)} assets")
        print(f"Loaded {len(self.metrics_df)} metric records")
        print(f"Loaded {len(self.benchmarks_df)} benchmarks")
        print(f"Loaded {len(self.measures_df)} measures")
        
    # ========================================================================
    # Assets
    # ========================================================================
    
    def get_assets(
        self,
        asset_type: Optional[AssetType] = None,
        state: Optional[State] = None,
        flags: Optional[List[str]] = None
    ) -> List[Asset]:
        """Get assets with optional filters."""
        df = self.assets_df.copy()
        
        if asset_type:
            df = df[df['type'] == asset_type.value]
        if state:
            df = df[df['state'] == state.value]
        if flags:
            df = df[df['flags'].apply(lambda x: any(f in x for f in flags))]
        
        return [Asset(**row.to_dict()) for _, row in df.iterrows()]
    
    def get_asset(self, asset_id: str) -> Optional[Asset]:
        """Get a single asset by ID."""
        df = self.assets_df[self.assets_df['asset_id'] == asset_id]
        if df.empty:
            return None
        return Asset(**df.iloc[0].to_dict())
    
    # ========================================================================
    # Metrics
    # ========================================================================
    
    def get_asset_metrics(
        self,
        asset_id: str,
        period: Optional[str] = None
    ) -> List[AssetMetrics]:
        """Get metrics for an asset, optionally filtered by period."""
        df = self.metrics_df[self.metrics_df['asset_id'] == asset_id]
        
        if period:
            df = df[df['period'] == period]
        
        return [AssetMetrics(**row.to_dict()) for _, row in df.iterrows()]
    
    def get_portfolio_metrics(self, period: str) -> pd.DataFrame:
        """Get aggregated portfolio metrics for a period."""
        return self.metrics_df[self.metrics_df['period'] == period]
    
    def get_latest_period(self) -> str:
        """Get the most recent period in the data."""
        return self.metrics_df['period'].max()
    
    def get_all_periods(self) -> List[str]:
        """Get all available periods, sorted."""
        return sorted(self.metrics_df['period'].unique().tolist())
    
    # ========================================================================
    # Benchmarks
    # ========================================================================
    
    def get_benchmark(self, asset_type: AssetType, state: State) -> Optional[Benchmark]:
        """Get benchmark for an asset type and state."""
        df = self.benchmarks_df[
            (self.benchmarks_df['asset_type'] == asset_type.value) &
            (self.benchmarks_df['state'] == state.value)
        ]
        if df.empty:
            return None
        return Benchmark(**df.iloc[0].to_dict())
    
    # ========================================================================
    # Measures
    # ========================================================================
    
    def get_measures(self, category: Optional[str] = None) -> List[Measure]:
        """Get all measures, optionally filtered by category."""
        df = self.measures_df.copy()
        if category:
            df = df[df['category'] == category]
        return [Measure(**row.to_dict()) for _, row in df.iterrows()]
    
    def get_measure(self, measure_id: str) -> Optional[Measure]:
        """Get a single measure by ID."""
        df = self.measures_df[self.measures_df['measure_id'] == measure_id]
        if df.empty:
            return None
        return Measure(**df.iloc[0].to_dict())
    
    # ========================================================================
    # Scenarios
    # ========================================================================
    
    def create_scenario(self, scenario: Scenario) -> Scenario:
        """Store a new scenario."""
        self.scenarios[scenario.scenario_id] = scenario
        return scenario
    
    def get_scenario(self, scenario_id: str) -> Optional[Scenario]:
        """Get a scenario by ID."""
        return self.scenarios.get(scenario_id)
    
    def get_all_scenarios(self) -> List[Scenario]:
        """Get all scenarios."""
        return list(self.scenarios.values())
    
    # ========================================================================
    # Programs
    # ========================================================================
    
    def create_program(self, program: Program) -> Program:
        """Store a new program."""
        self.programs[program.program_id] = program
        self._log_event(EventType.PROGRAM_CREATED, program_id=program.program_id)
        return program
    
    def get_program(self, program_id: str) -> Optional[Program]:
        """Get a program by ID."""
        return self.programs.get(program_id)
    
    def get_all_programs(self) -> List[Program]:
        """Get all programs."""
        return list(self.programs.values())
    
    def update_program(self, program_id: str, updates: Dict[str, Any]) -> Optional[Program]:
        """Update a program."""
        program = self.programs.get(program_id)
        if not program:
            return None
        
        for key, value in updates.items():
            if hasattr(program, key) and value is not None:
                setattr(program, key, value)
        
        program.updated_at = datetime.now()
        
        if 'status' in updates:
            self._log_event(
                EventType.PROGRAM_STATUS_CHANGED,
                program_id=program_id,
                metadata={'new_status': updates['status']}
            )
        
        return program
    
    # ========================================================================
    # Tasks
    # ========================================================================
    
    def create_task(self, task: Task) -> Task:
        """Store a new task."""
        self.tasks[task.task_id] = task
        self._log_event(
            EventType.TASK_CREATED,
            asset_id=task.asset_id,
            program_id=task.program_id,
            metadata={'task_id': task.task_id, 'title': task.title}
        )
        return task
    
    def get_task(self, task_id: str) -> Optional[Task]:
        """Get a task by ID."""
        return self.tasks.get(task_id)
    
    def get_tasks(
        self,
        asset_id: Optional[str] = None,
        program_id: Optional[str] = None,
        status: Optional[TaskStatus] = None
    ) -> List[Task]:
        """Get tasks with optional filters."""
        tasks = list(self.tasks.values())
        
        if asset_id:
            tasks = [t for t in tasks if t.asset_id == asset_id]
        if program_id:
            tasks = [t for t in tasks if t.program_id == program_id]
        if status:
            tasks = [t for t in tasks if t.status == status]
        
        return tasks
    
    def update_task(self, task_id: str, updates: Dict[str, Any]) -> Optional[Task]:
        """Update a task."""
        task = self.tasks.get(task_id)
        if not task:
            return None
        
        old_status = task.status
        
        for key, value in updates.items():
            if hasattr(task, key) and value is not None:
                setattr(task, key, value)
        
        if 'status' in updates and updates['status'] == TaskStatus.DONE and old_status != TaskStatus.DONE:
            self._log_event(
                EventType.TASK_COMPLETED,
                asset_id=task.asset_id,
                program_id=task.program_id,
                metadata={'task_id': task_id, 'title': task.title}
            )
        
        return task
    
    # ========================================================================
    # Emails
    # ========================================================================
    
    def create_email(self, email: EmailDraft) -> EmailDraft:
        """Store a new email draft."""
        self.emails[email.email_id] = email
        self._log_event(
            EventType.EMAIL_GENERATED,
            metadata={
                'email_id': email.email_id,
                'recipient_type': email.recipient_type.value,
                'context_type': email.context_type.value
            }
        )
        return email
    
    def get_email(self, email_id: str) -> Optional[EmailDraft]:
        """Get an email by ID."""
        return self.emails.get(email_id)
    
    def get_emails(
        self,
        context_type: Optional[ContextType] = None,
        context_id: Optional[str] = None
    ) -> List[EmailDraft]:
        """Get emails with optional filters."""
        emails = list(self.emails.values())
        
        if context_type:
            emails = [e for e in emails if e.context_type == context_type]
        if context_id:
            emails = [e for e in emails if e.context_id == context_id]
        
        return emails
    
    # ========================================================================
    # Action Log
    # ========================================================================
    
    def _log_event(
        self,
        event_type: EventType,
        asset_id: Optional[str] = None,
        program_id: Optional[str] = None,
        scenario_id: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ):
        """Internal method to log an event."""
        event = ActionLogEvent(
            event_id=str(uuid.uuid4()),
            type=event_type,
            asset_id=asset_id,
            program_id=program_id,
            scenario_id=scenario_id,
            metadata=metadata or {}
        )
        self.action_log.append(event)
    
    def get_action_log(
        self,
        asset_id: Optional[str] = None,
        program_id: Optional[str] = None,
        limit: int = 50
    ) -> List[ActionLogEvent]:
        """Get action log events with optional filters."""
        events = self.action_log
        
        if asset_id:
            events = [e for e in events if e.asset_id == asset_id]
        if program_id:
            events = [e for e in events if e.program_id == program_id]
        
        # Sort by timestamp descending and limit
        events = sorted(events, key=lambda e: e.timestamp, reverse=True)
        return events[:limit]


# Global data store instance
data_store = DataStore()
