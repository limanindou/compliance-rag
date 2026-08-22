import os
import boto3
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from pypdf import PdfReader

# Configuration
S3_BUCKET_NAME = os.getenv("S3_BUCKET_NAME", "enterprise-compliance-vault-861358207217")
LOCAL_DATA_PATH = "data/sarb_compliance_vault"
DB_PATH = "vector_db"

def download_pdfs_from_s3():
    """Downloads compliance PDFs from AWS S3 to local temporary processing directory."""
    print(f"☁️ Connecting to S3 bucket: {S3_BUCKET_NAME}...")
    os.makedirs(LOCAL_DATA_PATH, exist_ok=True)
    
    s3_client = boto3.client("s3")
    try:
        response = s3_client.list_objects_v2(Bucket=S3_BUCKET_NAME)
        if "Contents" not in response:
            print("⚠️ No documents found in S3 bucket.")
            return

        for obj in response["Contents"]:
            s3_key = obj["Key"]
            if s3_key.endswith(".pdf"):
                local_file_path = os.path.join(LOCAL_DATA_PATH, os.path.basename(s3_key))
                print(f"📥 Downloading {s3_key} from S3...")
                s3_client.download_file(S3_BUCKET_NAME, s3_key, local_file_path)
    except Exception as e:
        print(f"ℹ️ Skipping S3 download (running locally or missing credentials): {e}")

def load_pdfs_safely(directory_path):
    """Safely loads PDFs page-by-page, bypassing malformed font dictionaries."""
    documents = []
    if not os.path.exists(directory_path):
        return documents

    for filename in os.listdir(directory_path):
        if filename.endswith(".pdf"):
            file_path = os.path.join(directory_path, filename)
            print(f"📖 Parsing PDF safely: {filename}")
            try:
                reader = PdfReader(file_path)
                for page_num, page in enumerate(reader.pages):
                    try:
                        text = page.extract_text()
                        if text and text.strip():
                            documents.append(
                                Document(
                                    page_content=text,
                                    metadata={"source": filename, "page": page_num + 1}
                                )
                            )
                    except Exception as page_err:
                        print(f"⚠️ Warning: Skipped page {page_num + 1} in {filename} due to encoding error.")
            except Exception as file_err:
                print(f"⚠️ Warning: Could not read file {filename}: {file_err}")
                
    return documents

def create_vector_database():
    print("🚀 Starting cloud-integrated document ingestion pipeline...")

    # 1. Pull PDFs from S3
    download_pdfs_from_s3()

    # 2. Load PDFs safely with custom error handling
    if not os.path.exists(LOCAL_DATA_PATH) or not os.listdir(LOCAL_DATA_PATH):
        raise FileNotFoundError(f"No PDFs found in {LOCAL_DATA_PATH}. Please ensure PDFs are uploaded to S3.")
        
    raw_documents = load_pdfs_safely(LOCAL_DATA_PATH)
    print(f"📄 Successfully loaded {len(raw_documents)} valid pages from compliance documents.")

    if not raw_documents:
        raise ValueError("No text could be extracted from any of the downloaded PDFs.")

    # 3. Split documents into structural chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000, 
        chunk_overlap=200,
        separators=["\n\n", "\n", " ", ""]
    )
    doc_chunks = text_splitter.split_documents(raw_documents)
    print(f"✂️ Split documents into {len(doc_chunks)} chunks.")

    # 4. Initialize open-source Hugging Face embeddings model
    print("🧠 Loading Hugging Face embedding model (sentence-transformers/all-MiniLM-L6-v2)...")
    embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

    # 5. Create and persist local Chroma vector database
    print(f"💾 Creating vector store at '{DB_PATH}'...")
    vector_store = Chroma.from_documents(
        documents=doc_chunks,
        embedding=embeddings,
        persist_directory=DB_PATH
    )
    
    print("✅ Ingestion complete! Vector database is ready.")

if __name__ == "__main__":
    create_vector_database()