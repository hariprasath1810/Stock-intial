import os
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

def test_rag_pipeline():
    print("=" * 60)
    print("RAG Pipeline Diagnostic Tool")
    print("=" * 60)
    
    # 1. Check Environment
    print("\n[1/4] Checking Environment...")
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        print("❌ GOOGLE_API_KEY not found in .env")
        return
    print("✓ GOOGLE_API_KEY found")
    
    # 2. Check Vector Store
    print("\n[2/4] Checking Vector Store...")
    vector_store_path = Path("data/vector_store.pkl")
    if not vector_store_path.exists():
        print(f"❌ Vector store not found at {vector_store_path}")
        print("   Run 'python rebuild_rag.py' to create it.")
        return
    print(f"✓ Vector store found ({vector_store_path.stat().st_size / 1024:.1f} KB)")
    
    # 3. Initialize Service
    print("\n[3/4] Initializing RAG Service...")
    try:
        from app.rag_service import get_rag_service
        rag = get_rag_service()
        
        # Force load vector store if not loaded
        if not rag.vector_store:
            print("   Loading vector store...")
            rag.build_index()
            
        if not rag.vector_store:
            print("❌ Failed to load vector store")
            return
            
        print(f"✓ RAG Service initialized")
        print(f"✓ Vector store has {rag.vector_store.index.ntotal} documents")
        
    except Exception as e:
        print(f"❌ Error initializing service: {e}")
        import traceback
        traceback.print_exc()
        return

    # 4. Test Query
    print("\n[4/4] Testing Query...")
    query = "What are the environmental commitments?"
    print(f"   Query: '{query}'")
    
    try:
        # Test retrieval only first
        print("   Testing retrieval...")
        docs = rag.vector_store.similarity_search(query, k=2)
        print(f"✓ Retrieved {len(docs)} documents")
        for i, doc in enumerate(docs):
            print(f"   Doc {i+1}: {doc.page_content[:100]}...")
            
        # Test full generation
        print("\n   Testing answer generation (LLM)...")
        response = rag.query(query)
        print("\n✓ Response received:")
        print("-" * 40)
        print(response.answer[:200] + "...")
        print("-" * 40)
        
    except Exception as e:
        print(f"❌ Error during query: {e}")
        import traceback
        traceback.print_exc()
        return
        
    print("\n✅ RAG Pipeline is WORKING correctly!")

if __name__ == "__main__":
    test_rag_pipeline()
