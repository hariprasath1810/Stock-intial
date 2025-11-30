"""
Rebuild RAG index with actual PDF files.
Run this script after adding new PDFs to data/policies/
"""

import os
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def main():
    print("=" * 60)
    print("RAG Index Rebuild - Using Your PDF Files")
    print("=" * 60)
    
    # Check for API key
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key or api_key == "your_gemini_api_key_here":
        print("\n⚠️  WARNING: GOOGLE_API_KEY not set in .env file")
        print("   The RAG system requires a valid Google API key.")
        print("   Please add your API key to backend/.env and try again.")
        return
    
    # Check for PDFs
    policies_dir = Path("data/policies")
    pdf_files = list(policies_dir.glob("*.pdf"))
    
    if not pdf_files:
        print("\n⚠️  No PDF files found in data/policies/")
        print("   Please add your PDF files to this directory.")
        return
    
    print(f"\n✓ Found {len(pdf_files)} PDF file(s):")
    for pdf in pdf_files:
        print(f"  - {pdf.name} ({pdf.stat().st_size / 1024:.1f} KB)")
    
    # Initialize RAG service and rebuild index
    print("\n[1/2] Initializing RAG service...")
    try:
        from app.rag_service import get_rag_service
        rag = get_rag_service()
        print("✓ RAG service initialized")
    except Exception as e:
        print(f"✗ Error initializing RAG service: {e}")
        return
    
    print("\n[2/2] Building vector index from PDFs...")
    print("   This may take a minute...")
    try:
        rag.build_index(force_rebuild=True)
        print("✓ RAG index rebuilt successfully!")
    except Exception as e:
        print(f"✗ Error building index: {e}")
        return
    
    print("\n" + "=" * 60)
    print("RAG Index Rebuild Complete!")
    print("=" * 60)
    print("\nYour PDFs are now indexed and ready for queries.")
    print("Restart the backend server to use the new index:")
    print("  uvicorn app.main:app --reload")
    print()

if __name__ == "__main__":
    main()
