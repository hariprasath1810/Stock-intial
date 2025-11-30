# Using Your Own PDFs for RAG

## Quick Setup Guide

### ✅ Current Status

- ✓ Policies directory created: `backend/data/policies/`
- ✓ Found 1 PDF: `environmental-policy---september-2024.pdf`
- ✓ RAG rebuild script created: `backend/rebuild_rag.py`

### 📁 Adding More PDFs

1. **Copy your PDF files** to the policies directory:
   ```
   backend/data/policies/
   ```

2. **Supported file types**: `.pdf` files only

3. **Recommended PDFs** for Stockland Energy Advisor:
   - Climate Transition Action Plan
   - Environmental Policy ✓ (already added)
   - Governance Management Approach
   - Social Management Approach
   - Reconciliation Action Plan (RAP)
   - Modern Slavery Statement
   - ESG Reports
   - Sustainability Policies

### 🔄 Rebuilding the RAG Index

After adding new PDFs, rebuild the index:

**Option 1: Using the rebuild script**
```powershell
cd backend
.\venv\Scripts\activate
python rebuild_rag.py
```

**Option 2: Restart the backend server**

The RAG index is automatically rebuilt when the backend starts:
1. Stop the backend server (Ctrl+C)
2. Start it again:
   ```powershell
   .\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
   ```

### ⚙️ Important Notes

1. **API Key Required**: Make sure you have set your `GOOGLE_API_KEY` in `backend/.env`

2. **File Size**: Large PDFs may take longer to process. The system will:
   - Extract text from all pages
   - Split into chunks (1000 characters each)
   - Generate embeddings using Google's embedding model
   - Store in FAISS vector index

3. **Index Location**: The vector index is saved to:
   ```
   backend/data/vector_store.pkl
   ```

4. **Automatic Fallback**: If no PDFs are found, the system uses sample policy content

### 🧪 Testing Your PDFs

Once the index is rebuilt, test it in the Policy & Governance page:

1. Go to http://localhost:3000/policy
2. Try queries like:
   - "What are the environmental policy commitments?"
   - "What are the governance requirements?"
   - "What are the climate targets?"

The system will retrieve relevant sections from your PDFs and generate answers.

### 📊 Current PDF

**environmental-policy---september-2024.pdf** (74 KB)
- This PDF is now indexed and available for RAG queries
- The system will extract and chunk the content
- Queries will search across all pages

### 🔍 How RAG Works

1. **User asks a question** → "What are Stockland's climate targets?"
2. **System converts question to embedding** (vector representation)
3. **FAISS searches** for similar content in your PDFs
4. **Top 4 most relevant chunks** are retrieved
5. **Gemini generates answer** using the retrieved context
6. **Answer includes source citations** (document name, page number)

### 💡 Tips

- **Use descriptive filenames** for your PDFs
- **Add all relevant policy documents** for comprehensive answers
- **Rebuild index** whenever you add/remove PDFs
- **Check backend logs** to see indexing progress

---

**Ready to use your PDFs!** 🎉

Just add more PDFs to `backend/data/policies/` and restart the backend server.
