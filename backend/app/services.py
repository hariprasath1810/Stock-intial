"""
Business logic services for scenario modeling and calculations.
"""

import uuid
from typing import List, Dict, Any, Optional
from datetime import datetime

from app.models import (
    Scenario, ScenarioRequest, ScenarioAggregates, ScopeType,
    Asset, AssetType, State, Measure
)
from app.data_store import DataStore


class ScenarioService:
    """Service for creating and analyzing energy efficiency scenarios."""
    
    def __init__(self, data_store: DataStore):
        self.data_store = data_store
    
    def create_scenario(self, request: ScenarioRequest) -> Scenario:
        """Create a new scenario based on the request."""
        
        # Determine which assets are in scope
        asset_ids = self._resolve_scope(request)
        
        if not asset_ids:
            raise ValueError("No assets match the scenario scope")
        
        # Get measures
        measures = [self.data_store.get_measure(m_id) for m_id in request.measure_ids]
        measures = [m for m in measures if m is not None]
        
        if not measures:
            raise ValueError("No valid measures specified")
        
        # Calculate baseline and scenario aggregates
        baseline = self._calculate_baseline(asset_ids)
        scenario_result = self._calculate_scenario(asset_ids, measures)
        
        # Create scenario object
        scenario = Scenario(
            scenario_id=str(uuid.uuid4()),
            scope_type=request.scope_type,
            asset_ids=asset_ids,
            measure_ids=request.measure_ids,
            baseline=baseline,
            scenario=scenario_result
        )
        
        # Store scenario
        self.data_store.create_scenario(scenario)
        
        return scenario
    
    def _resolve_scope(self, request: ScenarioRequest) -> List[str]:
        """Resolve which assets are in scope based on the request."""
        
        if request.scope_type == ScopeType.ASSETS:
            # Explicit asset list
            return request.asset_ids or []
        
        elif request.scope_type == ScopeType.SEGMENT:
            # Filter by segment criteria
            filters = request.segment_filter or {}
            assets = self.data_store.get_assets(
                asset_type=filters.get('asset_type'),
                state=filters.get('state'),
                flags=filters.get('flags')
            )
            return [a.asset_id for a in assets]
        
        elif request.scope_type == ScopeType.PORTFOLIO:
            # All assets
            assets = self.data_store.get_assets()
            return [a.asset_id for a in assets]
        
        return []
    
    def _calculate_baseline(self, asset_ids: List[str]) -> ScenarioAggregates:
        """Calculate baseline aggregates for a set of assets."""
        
        # Get latest period
        latest_period = self.data_store.get_latest_period()
        
        total_energy = 0.0
        total_emissions = 0.0
        total_cost = 0.0
        
        for asset_id in asset_ids:
            metrics = self.data_store.get_asset_metrics(asset_id, latest_period)
            if metrics:
                m = metrics[0]
                total_energy += m.energy_kwh
                total_emissions += m.emissions_tonnes
                total_cost += m.cost
        
        # Annualize (metrics are monthly)
        return ScenarioAggregates(
            energy_kwh=total_energy * 12,
            emissions_tonnes=total_emissions * 12,
            cost=total_cost * 12,
            capex=0,
            payback_years=None
        )
    
    def _calculate_scenario(
        self,
        asset_ids: List[str],
        measures: List[Measure]
    ) -> ScenarioAggregates:
        """Calculate scenario aggregates after applying measures."""
        
        baseline = self._calculate_baseline(asset_ids)
        
        # Calculate total savings percentage (measures are additive but with diminishing returns)
        # Use a simple model: combined_saving = 1 - (1 - s1) * (1 - s2) * ...
        combined_saving_multiplier = 1.0
        for measure in measures:
            combined_saving_multiplier *= (1 - measure.default_saving_pct)
        
        total_saving_pct = 1 - combined_saving_multiplier
        
        # Apply savings
        scenario_energy = baseline.energy_kwh * (1 - total_saving_pct)
        scenario_emissions = baseline.emissions_tonnes * (1 - total_saving_pct)
        scenario_cost = baseline.cost * (1 - total_saving_pct)
        
        # Calculate CAPEX
        total_capex = 0.0
        for measure in measures:
            if measure.capex_fixed:
                # Fixed CAPEX per measure instance
                total_capex += measure.capex_fixed * len(asset_ids)
            elif measure.capex_per_m2:
                # CAPEX per m²
                for asset_id in asset_ids:
                    asset = self.data_store.get_asset(asset_id)
                    if asset:
                        total_capex += measure.capex_per_m2 * asset.size_m2
        
        # Calculate payback
        annual_savings = baseline.cost - scenario_cost
        payback_years = total_capex / annual_savings if annual_savings > 0 else None
        
        return ScenarioAggregates(
            energy_kwh=scenario_energy,
            emissions_tonnes=scenario_emissions,
            cost=scenario_cost,
            capex=total_capex,
            payback_years=payback_years
        )


class PortfolioService:
    """Service for portfolio-level analytics."""
    
    def __init__(self, data_store: DataStore):
        self.data_store = data_store
    
    def get_portfolio_kpis(self, period: str) -> Dict[str, Any]:
        """Calculate portfolio KPIs for a period."""
        
        metrics_df = self.data_store.get_portfolio_metrics(period)
        
        if metrics_df.empty:
            raise ValueError(f"No data for period {period}")
        
        # Aggregate metrics
        total_energy = metrics_df['energy_kwh'].sum()
        total_emissions = metrics_df['emissions_tonnes'].sum()
        total_cost = metrics_df['cost'].sum()
        
        # Calculate weighted average intensity
        total_m2 = 0
        for asset_id in metrics_df['asset_id'].unique():
            asset = self.data_store.get_asset(asset_id)
            if asset:
                total_m2 += asset.size_m2
        
        avg_intensity = total_energy / total_m2 if total_m2 > 0 else 0
        
        # Average variance to benchmark
        avg_variance = metrics_df['variance_to_benchmark_pct'].mean()
        
        # Count red assets (variance > 10%)
        red_asset_count = len(metrics_df[metrics_df['variance_to_benchmark_pct'] > 10])
        
        # Count active programs
        active_programs = [p for p in self.data_store.get_all_programs() if p.status.value in ['UNDER_REVIEW', 'APPROVED', 'IN_DELIVERY']]
        
        # Get outlier assets
        outliers_df = metrics_df.nlargest(10, 'variance_to_benchmark_pct')
        outlier_asset_ids = outliers_df['asset_id'].tolist()
        
        return {
            'period': period,
            'total_energy_kwh': total_energy,
            'total_emissions_tonnes': total_emissions,
            'total_cost': total_cost,
            'avg_energy_intensity': avg_intensity,
            'variance_to_benchmark_pct': avg_variance,
            'red_asset_count': red_asset_count,
            'active_program_count': len(active_programs),
            'outlier_assets': outlier_asset_ids
        }
    
    def get_outlier_assets(self, period: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Get the worst-performing assets for a period."""
        
        metrics_df = self.data_store.get_portfolio_metrics(period)
        outliers_df = metrics_df.nlargest(limit, 'variance_to_benchmark_pct')
        
        result = []
        for _, row in outliers_df.iterrows():
            asset = self.data_store.get_asset(row['asset_id'])
            if asset:
                result.append({
                    'asset_id': asset.asset_id,
                    'name': asset.name,
                    'type': asset.type.value,
                    'state': asset.state.value,
                    'kwh_per_m2': row['kwh_per_m2'],
                    'variance_to_benchmark_pct': row['variance_to_benchmark_pct'],
                    'flags': asset.flags
                })
        
        return result
    
    def get_portfolio_trends(self) -> List[Dict[str, Any]]:
        """Get aggregated portfolio metrics for all periods."""
        periods = self.data_store.get_all_periods()
        trends = []
        
        for period in periods:
            metrics_df = self.data_store.get_portfolio_metrics(period)
            if metrics_df.empty:
                continue
                
            total_energy = metrics_df['energy_kwh'].sum()
            total_emissions = metrics_df['emissions_tonnes'].sum()
            
            # Calculate weighted average intensity
            total_m2 = 0
            for asset_id in metrics_df['asset_id'].unique():
                asset = self.data_store.get_asset(asset_id)
                if asset:
                    total_m2 += asset.size_m2
            
            avg_intensity = total_energy / total_m2 if total_m2 > 0 else 0
            
            trends.append({
                'period': period,
                'total_energy_kwh': total_energy,
                'total_emissions_tonnes': total_emissions,
                'avg_energy_intensity': avg_intensity
            })
            
        return trends
