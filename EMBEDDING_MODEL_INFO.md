# Embedding Model Configuration

## Current Embedding Model

Your RAG system uses **Google's `models/embedding-001`** for document embeddings.

### Model Details

**Model Name:** `models/embedding-001`  
**Provider:** Google Generative AI  
**Type:** Text Embedding Model  
**Dimensions:** 768 dimensions  
**Purpose:** Converting text into vector representations for semantic search

### Where It's Used

**File:** `backend/app/rag_service.py`  
**Line:** 36

```python
self.embeddings = GoogleGenerativeAIEmbeddings(
    model="models/embedding-001",
    google_api_key=api_key
)
```

### Configuration

The embedding model is **hardcoded** in the RAG service. You can change it by:

1. **Edit:** `backend/app/rag_service.py`
2. **Find:** Line 36
3. **Change:** `model="models/embedding-001"` to another model

### Alternative Embedding Models

Google offers several embedding models:

| Model | Dimensions | Use Case |
|-------|-----------|----------|
| `models/embedding-001` | 768 | **Current** - General purpose, balanced |
| `models/text-embedding-004` | 768 | Latest version, improved quality |
| `models/embedding-gecko-001` | 768 | Older, still supported |

### Why This Model?

**`models/embedding-001`** was chosen because:
- ✅ **Stable and reliable** - Well-tested
- ✅ **Good quality** - Accurate semantic search
- ✅ **Free tier available** - Works with free API
- ✅ **768 dimensions** - Good balance of quality and speed
- ✅ **Compatible with FAISS** - Works with our vector store

### API Quota Impact

**Free Tier Limits (Current Issue):**
- **Embedding requests:** Limited per day
- **Rate limit:** Can be exceeded with large PDFs
- **Reset:** Daily at midnight Pacific Time

**Your Current Situation:**
- ❌ Hit the free tier limit for embeddings
- ⏳ Quota resets in ~24 hours
- 💡 Can upgrade to paid tier for higher limits

### How Embeddings Work in Your System

1. **PDF Processing:**
   ```
   PDF → Text Extraction → Chunking (1000 chars) → Embeddings
   ```

2. **Each chunk is converted to a 768-dimensional vector:**
   ```python
   text = "Stockland's climate target is net zero by 2040"
   embedding = [0.123, -0.456, 0.789, ...] # 768 numbers
   ```

3. **Stored in FAISS vector index:**
   ```
   Vector Store (data/vector_store.pkl)
   ├── Chunk 1: embedding vector
   ├── Chunk 2: embedding vector
   └── Chunk N: embedding vector
   ```

4. **Query Processing:**
   ```
   User Query → Embedding → Similarity Search → Top 4 Chunks → LLM Answer
   ```

### Cost Breakdown

**Free Tier (Current):**
- Embedding requests: Limited per day
- **Cost:** $0
- **Limit:** Hit quota with your PDF

**Paid Tier:**
- Embedding requests: Much higher limits
- **Cost:** ~$0.00001 per 1,000 characters
- **Example:** Your 74KB PDF ≈ $0.001 to embed

### Environment Variables

**Current Configuration:**

```env
GOOGLE_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-2.0-flash-exp        # For LLM responses
EMBEDDING_MODEL=models/embedding-001      # Not currently used!
```

**Note:** The `EMBEDDING_MODEL` variable in `.env` is **NOT currently used**. The model is hardcoded in `rag_service.py`.

### To Make Embedding Model Configurable

If you want to use the `.env` variable, update `rag_service.py`:

**Current (Line 35-38):**
```python
self.embeddings = GoogleGenerativeAIEmbeddings(
    model="models/embedding-001",
    google_api_key=api_key
)
```

**Change to:**
```python
self.embeddings = GoogleGenerativeAIEmbeddings(
    model=os.getenv("EMBEDDING_MODEL", "models/embedding-001"),
    google_api_key=api_key
)
```

Then you can control it via `.env`:
```env
EMBEDDING_MODEL=models/text-embedding-004
```

### Performance Characteristics

**Embedding Speed:**
- Small PDF (10 pages): ~5-10 seconds
- Medium PDF (50 pages): ~30-60 seconds
- Large PDF (100+ pages): ~2-5 minutes

**Your PDF:**
- `environmental-policy---september-2024.pdf` (74KB)
- Estimated: ~10-15 seconds to embed
- **But:** Hit quota limit during processing

### Troubleshooting Quota Issues

**Why you hit the quota:**
1. PDF was being processed
2. Each chunk needs an embedding API call
3. Free tier has daily limits
4. Limit was exceeded

**Solutions:**
1. **Wait 24 hours** - Quota resets automatically
2. **Upgrade API** - Higher limits immediately
3. **Use smaller PDFs** - Process fewer documents at once
4. **Batch processing** - Process PDFs one at a time

### Summary

**Current Setup:**
- ✅ Model: `models/embedding-001`
- ✅ Provider: Google Generative AI
- ✅ Dimensions: 768
- ✅ Quality: Good for general purpose
- ❌ Status: Quota exceeded (temporary)

**To Use:**
- Wait ~24 hours for quota reset
- Or upgrade to paid tier
- Then run: `python rebuild_rag.py`

**Model Location:**
- File: `backend/app/rag_service.py`
- Line: 36
- Currently hardcoded (not using .env variable)

---

## Quick Reference

**What embedding model are we using?**
→ `models/embedding-001` (Google's text embedding model)

**Where is it configured?**
→ `backend/app/rag_service.py`, line 36

**Can I change it?**
→ Yes, edit the file or make it use the EMBEDDING_MODEL env variable

**Why did it fail?**
→ Hit Google's free tier daily quota for embedding requests

**When will it work?**
→ ~24 hours when quota resets, or upgrade to paid tier
