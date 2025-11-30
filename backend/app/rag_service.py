"""
RAG (Retrieval-Augmented Generation) service for policy documents.
Uses FAISS vector store and Gemini embeddings to answer questions about Stockland ESG policies.
"""

import os
from pathlib import Path
from typing import List, Dict, Any, Optional
import pickle

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_community.document_loaders import PyPDFLoader, DirectoryLoader
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_core.documents import Document

from app.models import PolicyQueryResponse, PolicySource


class RAGService:
    """Service for RAG over policy documents."""
    
    def __init__(self, policies_dir: str = "data/policies"):
        self.policies_dir = Path(policies_dir)
        self.vector_store_path = Path("data/vector_store.pkl")
        self.vector_store: Optional[FAISS] = None
        self.embeddings: Optional[HuggingFaceEmbeddings] = None
        self.llm: Optional[ChatGoogleGenerativeAI] = None
        
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise ValueError("GOOGLE_API_KEY environment variable not set")
        
        # Initialize LOCAL embeddings (no API quota!)
        print("Initializing local embedding model (all-MiniLM-L6-v2)...")
        self.embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2",
            model_kwargs={'device': 'cpu'},
            encode_kwargs={'normalize_embeddings': True}
        )
        print("✓ Local embedding model loaded successfully!")
        
        # Initialize LLM (still using Gemini for text generation)
        self.llm = ChatGoogleGenerativeAI(
            model=os.getenv("GEMINI_MODEL", "gemini-2.0-flash-exp"),
            google_api_key=api_key,
            temperature=0.3
        )
        
        print("Initialized RAG service with LOCAL embeddings")
    
    def build_index(self, force_rebuild: bool = False):
        """Build or load the vector store index from policy PDFs."""
        
        # Check if we can load existing index
        if not force_rebuild and self.vector_store_path.exists():
            print("Loading existing vector store...")
            try:
                # Use load_local with allow_dangerous_deserialization=True (since we trust our own data)
                self.vector_store = FAISS.load_local(
                    str(self.vector_store_path), 
                    self.embeddings,
                    allow_dangerous_deserialization=True
                )
                print(f"Loaded vector store with {self.vector_store.index.ntotal} vectors")
                return
            except Exception as e:
                print(f"Failed to load vector store: {e}")
                print("Rebuilding index...")
        
        # Build new index
        print(f"Building vector store from PDFs in {self.policies_dir}...")
        
        # Check if policies directory exists and has PDFs
        if not self.policies_dir.exists():
            print(f"Warning: Policies directory {self.policies_dir} does not exist")
            print("Creating empty vector store with sample documents")
            self._create_sample_index()
            return
        
        pdf_files = list(self.policies_dir.glob("*.pdf"))
        if not pdf_files:
            print(f"Warning: No PDF files found in {self.policies_dir}")
            print("Creating empty vector store with sample documents")
            self._create_sample_index()
            return
        
        # Load documents
        documents = []
        for pdf_file in pdf_files:
            print(f"Loading {pdf_file.name}...")
            try:
                loader = PyPDFLoader(str(pdf_file))
                docs = loader.load()
                # Add source metadata
                for doc in docs:
                    doc.metadata['source'] = pdf_file.stem
                documents.extend(docs)
            except Exception as e:
                print(f"Error loading {pdf_file.name}: {e}")
        
        if not documents:
            print("No documents loaded, creating sample index")
            self._create_sample_index()
            return
        
        # Split documents
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
            length_function=len
        )
        splits = text_splitter.split_documents(documents)
        print(f"Created {len(splits)} text chunks from {len(documents)} pages")
        
        # Create vector store
        self.vector_store = FAISS.from_documents(splits, self.embeddings)
        
        # Save vector store
        self.vector_store.save_local(str(self.vector_store_path))
        
        print(f"Vector store built and saved with {len(splits)} chunks")
    
    def _create_sample_index(self):
        """Create a sample index with synthetic policy content."""
        print("Creating sample policy index...")
        
        sample_docs = [
            Document(
                page_content="""Stockland Climate Transition Action Plan... (sample content)""",
                metadata={"source": "Sample_Policy", "page": 1}
            )
        ]
        
        self.vector_store = FAISS.from_documents(sample_docs, self.embeddings)
        self.vector_store.save_local(str(self.vector_store_path))
        print(f"Sample vector store created")
    
    def query(
        self,
        query: str,
        context: Optional[Dict[str, str]] = None,
        k: int = 8
    ) -> PolicyQueryResponse:
        """Query the policy documents."""
        
        if not self.vector_store:
            raise ValueError("Vector store not initialized. Call build_index() first.")
        
        # Enhance query with context if provided
        enhanced_query = query
        if context:
            context_str = ", ".join([f"{k}: {v}" for k, v in context.items()])
            enhanced_query = f"{query}\n\nContext: {context_str}"
        
        # Retrieve relevant documents (increased k for broader context)
        docs = self.vector_store.similarity_search(enhanced_query, k=k)
        
        # Build prompt
        context_text = "\n\n".join([
            f"[Source: {doc.metadata.get('source', 'Unknown')}, Page: {doc.metadata.get('page', 'N/A')}]\n{doc.page_content}"
            for doc in docs
        ])
        
        prompt = f"""You are a policy expert for Stockland, a major Australian property company.
Your task is to answer the user's question by synthesizing information from ALL the provided policy document excerpts.

Question: {query}

Relevant Policy Excerpts:
{context_text}

Instructions:
1. **Synthesize**: Combine information from multiple documents if relevant.
2. **Cite Sources**: Mention which policy document the information comes from (e.g., "According to the Environmental Policy...").
3. **Be Comprehensive**: Use all relevant details from the excerpts to provide a complete answer.
4. **Be Honest**: If the provided excerpts do not contain the answer, state that clearly. Do not hallucinate.
5. **Format**: Use clear headings and bullet points for readability.

Answer:"""
        
        # Get LLM response
        response = self.llm.invoke(prompt)
        answer = response.content
        
        # Build sources
        sources = [
            PolicySource(
                doc_id=doc.metadata.get('source', 'Unknown'),
                snippet=doc.page_content[:200] + "...",
                page=doc.metadata.get('page')
            )
            for doc in docs
        ]
        
        return PolicyQueryResponse(
            answer=answer,
            sources=sources
        )


# Global RAG service instance
rag_service: Optional[RAGService] = None


def get_rag_service() -> RAGService:
    """Get or create the global RAG service instance."""
    global rag_service
    if rag_service is None:
        rag_service = RAGService()
    return rag_service
