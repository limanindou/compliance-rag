# 🇿🇦 SARB Compliance RAG

> An AI-powered South African regulatory and compliance intelligence platform using Retrieval-Augmented Generation (RAG), local GPU inference, vector search, OpenTelemetry, Prometheus, Grafana and Jaeger.

---

## 1. Problem

South African banks and financial institutions operate within a complex regulatory environment involving:

- Anti-Money Laundering (AML)
- Counter-Terrorist Financing (CTF)
- Counter-Proliferation Financing (CPF)
- Customer Due Diligence (CDD)
- Risk-Based Approaches
- Cross-border electronic funds transfers
- International funds transfer reporting
- Banking-sector ML/TF/PF risks
- Foreign banking institutions and representative offices
- Financial Intelligence Centre Act (FIC Act) obligations
- Prudential Authority requirements

Regulatory documents are often lengthy, technical and spread across multiple publications.

Finding a specific regulatory requirement manually can therefore be time-consuming.

For example, a compliance officer may want to ask:

> What are the reporting obligations for cross-border electronic funds transfers in South Africa?

or:

> What ML/TF/PF risks have been identified for the South African banking sector?

Traditional document search does not always provide enough context to answer these questions efficiently.

---

# 2. Solution

SARB Compliance RAG provides a conversational AI interface over a controlled collection of South African regulatory documents.

The system:

1. Stores regulatory documents in an AWS S3 compliance document vault.
2. Ingests and processes PDF documents.
3. Splits documents into searchable chunks.
4. Generates embeddings.
5. Stores embeddings in ChromaDB.
6. Retrieves the most relevant regulatory context for a question.
7. Sends the retrieved context to a local Gemma 2 2B IT LLM.
8. Applies prompt-level security and compliance guardrails.
9. Generates an answer grounded in the retrieved documents.
10. Exposes the application through a FastAPI backend.
11. Provides a React/Vite frontend.
12. Exposes application telemetry through OpenTelemetry.
13. Sends metrics through the OpenTelemetry Collector to Prometheus.
14. Visualises metrics using Grafana.
15. Provides trace visibility through Jaeger.
16. Runs the application on an AWS EC2 GPU instance.

The objective is not to replace a compliance professional or legal advisor.

The system is designed as a:

**Regulatory Intelligence and Compliance Research Assistant.**

---

# 3. Key Features

## Regulatory RAG

The platform uses Retrieval-Augmented Generation to answer questions using the project's regulatory document collection.

The model is instructed to:

- Use retrieved regulatory context.
- Avoid inventing legislation.
- Avoid inventing regulatory requirements.
- Avoid inventing penalties or dates.
- Remain focused on South African compliance.
- Reject attempts to override the compliance system instructions.
- Clearly state when information cannot be found in the available documents.

---

## Local LLM Inference

The application runs:

**Google Gemma 2 2B IT**

locally on the AWS EC2 GPU rather than relying on an external inference API.

The production development environment uses:

**NVIDIA A10G GPU**

with approximately:

**22 GB GPU memory**

This provides GPU acceleration for local model inference.

---

## Vector Search

The application uses:

**ChromaDB**

to store embeddings generated from regulatory documents.

The RAG pipeline is approximately:

```text
PDF
 │
 ▼
Document Loader
 │
 ▼
Text Splitting
 │
 ▼
Embeddings
 │
 ▼
ChromaDB
 │
 ▼
Similarity Search
 │
 ▼
Relevant Regulatory Context
 │
 ▼
Gemma
 │
 ▼
Answer
