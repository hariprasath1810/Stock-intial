"""
Generate synthetic energy metrics data for all assets across multiple periods.
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random

# Set seed for reproducibility
np.random.seed(42)
random.seed(42)

# Load assets and benchmarks
assets_df = pd.read_csv('data/assets.csv')
benchmarks_df = pd.read_csv('data/benchmarks.csv')

# Generate 6 months of monthly data
periods = []
# Use current year or 2025
current_year = datetime.now().year
start_date = datetime(current_year, 1, 1) # Start from Jan of current year
for i in range(6):
    period_date = start_date + timedelta(days=30 * i)
    periods.append(period_date.strftime('%Y-%m'))

metrics_data = []

for _, asset in assets_df.iterrows():
    # Get benchmark for this asset type and state
    benchmark = benchmarks_df[
        (benchmarks_df['asset_type'] == asset['type']) &
        (benchmarks_df['state'] == asset['state'])
    ].iloc[0]
    
    benchmark_kwh_m2 = benchmark['benchmark_kwh_per_m2']
    emissions_intensity = benchmark['benchmark_emissions_intensity']
    
    # Determine if this asset is a good or poor performer
    flags = str(asset['flags']).split(',') if pd.notna(asset['flags']) else []
    is_poor_performer = 'HIGH_INTENSITY' in str(asset['flags'])
    
    # Base performance multiplier
    if is_poor_performer:
        base_multiplier = np.random.uniform(1.15, 1.35)  # 15-35% worse than benchmark
    else:
        base_multiplier = np.random.uniform(0.85, 1.05)  # Within or better than benchmark
    
    for period in periods:
        # Add some monthly variation
        monthly_variation = np.random.uniform(0.95, 1.05)
        kwh_per_m2 = benchmark_kwh_m2 * base_multiplier * monthly_variation
        
        # Calculate total energy
        energy_kwh = kwh_per_m2 * asset['size_m2']
        
        # Calculate cost (assume $0.25/kWh average)
        cost_per_kwh = np.random.uniform(0.22, 0.28)
        cost = energy_kwh * cost_per_kwh
        
        # Calculate emissions
        emissions_tonnes = (energy_kwh / 1000) * emissions_intensity
        
        # Variance to benchmark
        variance_pct = ((kwh_per_m2 - benchmark_kwh_m2) / benchmark_kwh_m2) * 100
        
        # Flags
        spike_flag = 'EVENING_SPIKE' in str(asset['flags']) or 'SPIKE_FLAG' in str(asset['flags'])
        base_load_flag = 'BASE_LOAD_HIGH' in str(asset['flags'])
        
        metrics_data.append({
            'asset_id': asset['asset_id'],
            'period': period,
            'energy_kwh': round(energy_kwh, 2),
            'kwh_per_m2': round(kwh_per_m2, 2),
            'cost': round(cost, 2),
            'emissions_tonnes': round(emissions_tonnes, 3),
            'variance_to_benchmark_pct': round(variance_pct, 2),
            'spike_flag': spike_flag,
            'base_load_flag': base_load_flag
        })

# Create DataFrame and save
metrics_df = pd.DataFrame(metrics_data)
metrics_df.to_csv('data/energy_metrics.csv', index=False)

print(f"Generated {len(metrics_df)} energy metric records")
print(f"Periods: {periods}")
print(f"Assets: {len(assets_df)}")
print("\nSample data:")
print(metrics_df.head(10))
