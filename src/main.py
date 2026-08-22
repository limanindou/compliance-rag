import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from langchain_huggingface import HuggingFaceEmbeddings, HuggingFacePipeline
from langchain_community.vectorstores import Chroma
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from transformers import AutoModelForCausalLM, AutoTokenizer, pipeline

# OpenTelemetry Instrumentation for Observability
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor, ConsoleSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

# Initialize Tracing Provider
provider = TracerProvider()
processor = BatchSpanProcessor(ConsoleSpanExporter())
provider.add_span_processor(processor)
trace.set_tracer_provider(provider)

# Initialize FastAPI App
app = FastAPI(
    title="Enterprise Compliance RAG API",
    description="API for querying South African regulatory and compliance vaults securely with LLM generation.",
    version="2.0.0"
)

FastAPIInstrumentor.instrument_app(app)

DB_PATH = "vector_db"

print("🧠 Initializing embedding model...")
embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

# Load Vector Store
if os.path.exists(DB_PATH):
    print(f"📂 Loading persistent vector store from '{DB_PATH}'...")
    vector_store = Chroma(persist_directory=DB_PATH, embedding_function=embeddings)
    retriever = vector_store.as_retriever(search_kwargs={"k": 3})
else:
    retriever = None
    print("⚠️ Warning: Vector database not found. Please run 'python ingest.py' first.")

# Initialize Local LLM for Generation (Using a lightweight, high-performance model)
print("🤖 Loading local LLM (google/gemma-2-2b-it)...")
MODEL_NAME = "google/gemma-2-2b-it"
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME, 
    device_map="auto", 
    torch_dtype="auto"
)

pipe = pipeline(
    "text-generation",
    model=model,
    tokenizer=tokenizer,
    max_new_tokens=512,
    temperature=0.1,
    do_sample=True
)
llm = HuggingFacePipeline(pipeline=pipe)

# Define RAG Prompt Template
template = """You are an expert South African compliance and regulatory assistant. 
Use the following pieces of retrieved context to answer the question accurately and professionally. 
If you do not know the answer based on the context, state that clearly. Always reference the relevant guidelines or acts when applicable.

Context:
{context}

Question: {question}

Answer:"""
prompt = PromptTemplate.from_template(template)

def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)

class QueryRequest(BaseModel):
    question: str

@app.get("/health", summary="Health Check")
def health_check():
    return {
        "status": "healthy",
        "vector_database_loaded": retriever is not None,
        "llm_loaded": model is not None
    }

@app.post("/query", summary="Query Compliance Vault with LLM Generation")
def query_compliance_docs(request: QueryRequest):
    """Retrieves compliance clauses and uses the local LLM to generate a synthesized answer."""
    if not retriever:
        raise HTTPException(
            status_code=500, 
            detail="Vector database is not initialized. Please run ingestion first."
        )
    
    try:
        # 1. Retrieve raw documents
        docs = retriever.invoke(request.question)
        context_text = format_docs(docs)
        
        # 2. Generate response via LLM
        formatted_prompt = prompt.format(context=context_text, question=request.question)
        raw_output = llm.invoke(formatted_prompt)
        
        # Clean up output if the model repeats the prompt
        if "Answer:" in raw_output:
            answer = raw_output.split("Answer:")[-1].strip()
        else:
            answer = raw_output.strip()

        sources = [
            {
                "source_file": doc.metadata.get("source", "Unknown"),
                "page_number": doc.metadata.get("page", 1)
            }
            for doc in docs
        ]
        
        return {
            "query": request.question,
            "answer": answer,
            "sources": sources
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error executing RAG query: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)