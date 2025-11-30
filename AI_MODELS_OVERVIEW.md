# Virtual Energy Advisor - AI Models Overview

## 🤖 AI Models Used in Your System

### 1. **LLM Model (Text Generation)**

**Model:** `gemini-2.0-flash-exp`  
**Provider:** Google Generative AI  
**Purpose:** Generate AI responses, summaries, diagnostics

**Used For:**
- ✅ Portfolio summaries
- ✅ Asset diagnostics
- ✅ Scenario narratives
- ✅ Email generation
- ✅ Governance checking
- ✅ Policy Q&A answers

**Configuration:**
```env
GEMINI_MODEL=gemini-2.0-flash-exp
```

**Status:** ✅ **Working** (not affected by quota)

---

### 2. **Embedding Model (Vector Conversion)**

**Model:** `models/embedding-001`  
**Provider:** Google Generative AI  
**Purpose:** Convert text to vectors for semantic search

**Used For:**
- ⏳ PDF document indexing (RAG)
- ⏳ Policy document search
- ⏳ Semantic similarity matching

**Configuration:**
```python
# Hardcoded in backend/app/rag_service.py line 36
model="models/embedding-001"
```

**Status:** ⏳ **Quota Exceeded** (temporary, resets in ~24 hours)

---

## 📊 Model Comparison

| Feature | LLM (Gemini Flash) | Embedding Model |
|---------|-------------------|-----------------|
| **Model** | gemini-2.0-flash-exp | models/embedding-001 |
| **Purpose** | Generate text | Convert text to vectors |
| **Output** | Human-readable text | 768-dimensional vectors |
| **Used in** | All AI features | RAG only |
| **Status** | ✅ Working | ⏳ Quota exceeded |
| **Quota** | Separate limit | Hit daily limit |

---

## 🔄 How They Work Together

### Example: Policy Q&A

```
1. USER QUERY
   "What are Stockland's climate targets?"
   
2. EMBEDDING MODEL (models/embedding-001)
   Query → [0.123, -0.456, 0.789, ...] (768 numbers)
   ⏳ Currently unavailable due to quota
   
3. VECTOR SEARCH (FAISS)
   Find similar document chunks
   
4. LLM MODEL (gemini-2.0-flash-exp)
   Retrieved chunks + Query → AI Answer
   ✅ This part works fine!
   
5. RESPONSE
   "Stockland's climate target is net zero by 2040..."
```

---

## 💰 API Quota Status

### Free Tier Limits

**LLM (Gemini Flash):**
- ✅ Status: Available
- Limit: 15 requests/minute, 1,500/day
- Usage: Low (you're fine)

**Embedding Model:**
- ❌ Status: Quota exceeded
- Limit: Unknown exact limit (free tier)
- Usage: Hit limit while indexing PDF
- Reset: ~24 hours

---

## 🔧 Technical Details

### LLM Configuration

**File:** `backend/app/llm_service.py`

```python
self.llm = ChatGoogleGenerativeAI(
    model=os.getenv("GEMINI_MODEL", "gemini-2.0-flash-exp"),
    google_api_key=api_key,
    temperature=0.7,
    max_output_tokens=2048
)
```

**Parameters:**
- `temperature=0.7` - Balanced creativity/accuracy
- `max_output_tokens=2048` - Max response length

### Embedding Configuration

**File:** `backend/app/rag_service.py`

```python
self.embeddings = GoogleGenerativeAIEmbeddings(
    model="models/embedding-001",
    google_api_key=api_key
)
```

**Parameters:**
- `model="models/embedding-001"` - Hardcoded
- Output: 768-dimensional vectors

---

## 📈 Usage Patterns

### What Uses LLM (Working ✅)

1. **Portfolio Narrator** - Executive summaries
2. **Asset Diagnostician** - Root cause analysis
3. **Scenario Narrator** - Impact explanations
4. **Email Generator** - Stakeholder communications
5. **Governance Checker** - Compliance validation
6. **Policy RAG** - Answer generation (after retrieval)

### What Uses Embeddings (Quota Exceeded ⏳)

1. **PDF Indexing** - Converting documents to vectors
2. **Query Embedding** - Converting user questions to vectors
3. **Similarity Search** - Finding relevant document chunks

---

## 🎯 Current Situation

**Working Features (LLM):**
```
✅ Executive Command Centre
✅ Asset Cockpit & Diagnostics
✅ Scenario & Program Lab
✅ Email Generation
✅ Workflow & Tasks
```

**Limited Features (Embeddings):**
```
⏳ Policy Q&A (graceful error handling)
⏳ RAG document search
⏳ PDF indexing
```

---

## 🔄 Recovery Plan

### When Quota Resets (~24 hours)

1. **Automatic:** Quota resets at midnight PT
2. **Manual:** Run `python rebuild_rag.py`
3. **Result:** Full RAG functionality restored

### Alternative: Upgrade API

**Benefits:**
- Immediate access
- Higher quotas
- More reliable for production

**Cost:**
- LLM: ~$0.075 per 1M input tokens
- Embeddings: ~$0.00001 per 1K characters
- Your usage: Likely < $1/month

---

## 📚 Model Documentation

**Gemini 2.0 Flash:**
- Docs: https://ai.google.dev/models/gemini
- Fast, efficient, good quality
- Best for real-time applications

**Embedding-001:**
- Docs: https://ai.google.dev/docs/embeddings
- 768 dimensions
- Good for semantic search

---

## Summary

**Two AI Models:**

1. **LLM (Gemini Flash)** - ✅ Working perfectly
   - Generates all AI text responses
   - Not affected by quota issue
   - Powers 90% of features

2. **Embeddings (embedding-001)** - ⏳ Temporarily limited
   - Converts text to vectors
   - Hit free tier quota
   - Only affects RAG/Policy search
   - Will auto-recover in ~24 hours

**Bottom Line:**
- Most features work fine
- Only Policy Q&A affected
- Temporary issue, will resolve automatically
