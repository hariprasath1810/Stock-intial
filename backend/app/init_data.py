"""
Initialize data for the Virtual Energy Advisor.
Generates synthetic energy metrics and builds the RAG index.
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def main():
    print("=" * 60)
    print("Virtual Energy Advisor - Data Initialization")
    print("=" * 60)
    
    # Step 1: Generate synthetic energy metrics
    print("\n[1/3] Generating synthetic energy metrics...")
    try:
        exec(open('generate_metrics.py').read())
        print("✓ Energy metrics generated successfully")
    except Exception as e:
        print(f"✗ Error generating metrics: {e}")
        return
    
    # Step 2: Load data into data store
    print("\n[2/3] Loading data into data store...")
    try:
        from app.data_store import data_store
        data_store.load_data()
        print(f"✓ Data loaded successfully")
        print(f"  - Assets: {len(data_store.get_assets())}")
        print(f"  - Periods: {len(data_store.get_all_periods())}")
        print(f"  - Measures: {len(data_store.get_measures())}")
    except Exception as e:
        print(f"✗ Error loading data: {e}")
        return
    
    # Step 3: Build RAG index
    print("\n[3/3] Building RAG index from policy documents...")
    try:
        from app.rag_service import get_rag_service
        rag = get_rag_service()
        rag.build_index(force_rebuild=True)
        print("✓ RAG index built successfully")
    except Exception as e:
        print(f"✗ Error building RAG index: {e}")
        print("  Note: This is expected if GOOGLE_API_KEY is not set")
    
    print("\n" + "=" * 60)
    print("Data initialization complete!")
    print("=" * 60)
    print("\nYou can now start the backend server:")
    print("  uvicorn app.main:app --reload")
    print()

if __name__ == "__main__":
    main()
