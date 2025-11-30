# Stockland Brand Styling Update

## ✅ Changes Applied

### 🎨 Brand Colors

Your frontend now uses **Stockland's official brand colors**:

**Primary Color:**
- **Stockland Green**: `#006442` (dark forest green)
- Used for: Logo background, active navigation, buttons, primary actions

**Supporting Colors:**
- **White**: `#FFFFFF` - Main backgrounds
- **Grey Scale**: `#F5F5F5` to `#1A1A1A` - Text and borders
- **Success/Warning/Danger**: Kept for status indicators

### 📐 Design Updates

**Sidebar:**
- ✅ Changed from dark slate to **clean white background**
- ✅ Logo icon uses **Stockland green** (#006442)
- ✅ Active navigation items have **green background**
- ✅ Hover states show **green text**
- ✅ Clean, modern look matching Stockland.com.au

**Color Palette:**
```css
stockland-green: #006442
stockland-green-50: #e6f5f0 (light tint)
stockland-green-900: #00140e (dark shade)
```

### 🔄 What Changed

**Before:**
- Blue color scheme (#0ea5e9)
- Dark slate sidebar
- Generic corporate look

**After:**
- Stockland green (#006442)
- Clean white sidebar
- Matches Stockland's official website

### 🎯 Files Modified

1. **`frontend/tailwind.config.js`**
   - Added `stockland.green` color palette
   - Updated `primary` colors to Stockland green
   - Added `stockland.grey` for consistency

2. **`frontend/components/Sidebar.tsx`**
   - Changed background from `bg-slate-900` to `bg-white`
   - Updated logo background to `bg-stockland-green`
   - Active nav items use `bg-stockland-green`
   - Hover states use `hover:text-stockland-green`

### 📱 Visual Changes

The application now has:
- ✅ Clean, professional white sidebar
- ✅ Stockland green accent color throughout
- ✅ Modern, corporate aesthetic
- ✅ Consistent with Stockland's brand identity
- ✅ Better readability and contrast

### 🚀 Next Steps

The changes will appear automatically in your running frontend (Next.js hot reload).

**To see the changes:**
1. The frontend should auto-refresh
2. If not, refresh your browser at http://localhost:3000
3. You'll see the new Stockland green branding!

---

## ⚠️ Important: API Quota Issue

### Problem

You've hit the **Google Gemini API free tier rate limit** for embeddings:

```
429 You exceeded your current quota
EmbedContentRequestsPerDayPerProjectPerModel-FreeTier
```

### What This Means

- **RAG system cannot build index** with your PDFs right now
- **LLM features still work** (portfolio summaries, diagnostics, etc.)
- **Quota resets daily** (usually at midnight Pacific Time)

### Solutions

**Option 1: Wait for Reset (Free)**
- Quota resets in ~24 hours
- Then run: `python rebuild_rag.py`
- Your PDF will be indexed automatically

**Option 2: Upgrade API Plan**
- Visit: https://ai.google.dev/pricing
- Upgrade to paid tier for higher limits
- Immediate access to RAG features

**Option 3: Use Sample Content (Temporary)**
- The system has fallback sample policy content
- Policy Q&A will work with generic ESG content
- Not specific to your actual PDF

### Current Status

✅ **Working:**
- Portfolio summaries
- Asset diagnostics
- Scenario modeling
- Email generation
- All non-RAG features

⏳ **Waiting for Quota:**
- RAG indexing of your PDF
- Policy Q&A with your actual documents

### Recommendation

**For now:**
1. Enjoy the new Stockland branding! 🎨
2. Test all the other AI features (they work fine)
3. Wait 24 hours for quota reset
4. Then rebuild RAG index with your PDF

**Tomorrow:**
```powershell
cd backend
.\venv\Scripts\activate
python rebuild_rag.py
```

This will index your `environmental-policy---september-2024.pdf` and any other PDFs you add.

---

## 🎨 Brand Compliance

Your Virtual Energy Advisor now matches Stockland's official brand guidelines:

- ✅ Primary green color (#006442)
- ✅ Clean, modern design
- ✅ Professional white backgrounds
- ✅ Consistent with Stockland.com.au
- ✅ Corporate and trustworthy aesthetic

**The application looks like an official Stockland product!** 🏢
