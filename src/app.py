import streamlit as st
import requests

# Page Configuration
st.set_page_config(
    page_title="Compliance Vault Intelligence",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom Modern Styling
st.markdown("""
    <style>
    .main {
        background-color: #0f172a;
        color: #f8fafc;
    }
    .stTextInput textarea {
        background-color: #1e293b;
        color: #f8fafc;
        border-radius: 8px;
    }
    .chat-card {
        background-color: #1e293b;
        padding: 20px;
        border-radius: 12px;
        border: 1px solid #334155;
        margin-bottom: 15px;
    }
    .source-badge {
        background-color: #3b82f6;
        color: white;
        padding: 4px 10px;
        border-radius: 6px;
        font-size: 0.85rem;
        font-weight: 600;
        display: inline-block;
        margin-right: 8px;
        margin-top: 5px;
    }
    </style>
""", unsafe_allow_html=True)

# Sidebar - System Status & Controls
with st.sidebar:
    st.image("https://img.icons8.com/color/96/security-checked.png", width=64)
    st.title("Vault Controls")
    st.markdown("---")
    
    # Check backend health
    API_URL = "http://127.0.0.1:8000"
    try:
        health_res = requests.get(f"{API_URL}/health", timeout=2)
        if health_res.status_code == 200:
            health_data = health_res.json()
            st.success("🟢 Online")
            st.metric("Vector DB Status", "Loaded" if health_data.get("vector_database_loaded") else "Not Loaded")
            st.metric("Local LLM (Gemma-2)", "Active" if health_data.get("llm_loaded") else "Inactive")
        else:
            st.error("🔴 Offline")
    except:
        st.error("🔴 Backend Offline")
        st.warning("Make sure your FastAPI server is running (`uvicorn src.main:app --reload`)")

    st.markdown("---")
    st.markdown("### 📚 Active Compliance Source Files")
    st.caption("• Representative Offices (Foreign Banks)")
    st.caption("• FIC Act Implementation Guidelines")
    st.caption("• Banking Sector Risk Assessment")
    st.caption("• EFTs & Directive Notes")

# Main Content Area
st.title("🛡️ Enterprise Compliance Intelligence Vault")
st.markdown("Query regulatory frameworks, banking directives, and compliance policies securely using local AI synthesis.")

# Initialize chat history state
if "messages" not in st.session_state:
    st.session_state.messages = []

# Display prior chat history
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])
        if "sources" in message and message["sources"]:
            st.markdown("**Reference Sources:**")
            for src in message["sources"]:
                st.markdown(f'<span class="source-badge">📄 {src["source_file"]} (Page {src["page_number"]})</span>', unsafe_allow_html=True)

# User Input Box
if prompt := st.chat_input("Ask a compliance question (e.g., What are the rules for establishing a foreign bank representative office?)..."):
    # Append user message
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    # Fetch response from FastAPI backend
    with st.chat_message("assistant"):
        with st.spinner("🔍 Searching compliance vault & synthesizing answer with Gemma-2..."):
            try:
                response = requests.post(
                f"{API_URL}/query",
                json={"question": prompt},
                timeout=180
)
                if response.status_code == 200:
                    data = response.json()
                    answer = data.get("answer", "No answer returned.")
                    sources = data.get("sources", [])
                    
                    st.markdown(answer)
                    
                    if sources:
                        st.markdown("---")
                        st.markdown("**Reference Sources:**")
                        # Deduplicate sources for clean display
                        unique_sources = {(s["source_file"], s["page_number"]) for s in sources}
                        for file_name, page in unique_sources:
                            st.markdown(f'<span class="source-badge">📄 {file_name} (Page {page})</span>', unsafe_allow_html=True)
                    
                    # Save assistant response to state
                    st.session_state.messages.append({
                        "role": "assistant", 
                        "content": answer, 
                        "sources": [{"source_file": s[0], "page_number": s[1]} for s in unique_sources]
                    })
                else:
                    err_msg = response.json().get("detail", "An error occurred.")
                    st.error(f"⚠️ Error: {err_msg}")
            except Exception as e:
                st.error(f"Could not connect to backend server: {e}")