# 🇿🇦 Compliance RAG

> An AI-powered South African regulatory and compliance intelligence platform using Retrieval-Augmented Generation (RAG), local GPU inference, vector search, OpenTelemetry, Prometheus, Grafana and Jaeger.

---

## Table of Contents

- [1. Problem](#1-problem)
- [2. Solution](#2-solution)
- [3. Key Features](#3-key-features)
- [4. Architecture](#4-architecture)
- [5. AWS Infrastructure](#5-aws-infrastructure)
- [6. Technology Stack](#6-technology-stack)
- [7. Project Structure](#7-project-structure)
- [8. Regulatory Documents](#8-regulatory-documents)
- [9. Official Regulatory Sources](#9-official-regulatory-sources)
- [10. Prerequisites](#10-prerequisites)
- [11. Clone the Repository](#11-clone-the-repository)
- [12. Environment Variables](#12-environment-variables)
- [13. AWS S3 Document Vault](#13-aws-s3-document-vault)
- [14. Install Python Dependencies](#14-install-python-dependencies)
- [15. Ingest Regulatory Documents](#15-ingest-regulatory-documents)
- [16. Run the Application Locally](#16-run-the-application-locally)
- [17. Docker Build](#17-docker-build)
- [18. Start the Application](#18-start-the-application)
- [19. View Application Logs](#19-view-application-logs)
- [20. Test the API](#20-test-the-api)
- [21. OpenTelemetry](#21-opentelemetry)
- [22. Prometheus](#22-prometheus)
- [23. Check Available Prometheus Metrics](#23-check-available-prometheus-metrics)
- [24. Grafana](#24-grafana)
- [25. Recommended Grafana Dashboard](#25-recommended-grafana-dashboard)
- [26. Jaeger](#26-jaeger)
- [27. OpenTelemetry Configuration](#27-opentelemetry-configuration)
- [28. Restart Observability](#28-restart-observability)
- [29. Rebuild Application After Code Changes](#29-rebuild-application-after-code-changes)
- [30. Complete Restart](#30-complete-restart)
- [31. Check GPU](#31-check-gpu)
- [32. Security](#32-security)
- [33. Git Security](#33-git-security)
- [34. Terraform Infrastructure](#34-terraform-infrastructure)
- [35. Kubernetes](#35-kubernetes)
- [36. Kubernetes Monitoring](#36-kubernetes-monitoring)
- [37. CI/CD](#37-cicd)
- [38. Example Compliance Questions](#38-example-compliance-questions)
- [39. RAG Query Flow](#39-rag-query-flow)
- [40. Observability Flow](#40-observability-flow)
- [41. Useful Docker Commands](#41-useful-docker-commands)
- [42. Useful Prometheus Commands](#42-useful-prometheus-commands)
- [43. Useful OpenTelemetry Commands](#43-useful-opentelemetry-commands)
- [44. Useful Grafana Dashboard Panels](#44-useful-grafana-dashboard-panels)
- [45. Production Considerations](#45-production-considerations)
- [46. Important Compliance Disclaimer](#46-important-compliance-disclaimer)
- [47. Data Governance](#47-data-governance)
- [48. Future Improvements](#48-future-improvements)
- [49. End-to-End Deployment](#49-end-to-end-deployment)
- [50. Service Ports](#50-service-ports)
- [51. Project Goals](#51-project-goals)
- [52. Author](#52-author)
- [53. License](#53-license)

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

Regulatory documents are often lengthy, technical, and spread across multiple publications. Finding a specific regulatory requirement manually can be time-consuming.

For example, a compliance officer may want to ask:

> *"What are the reporting obligations for cross-border electronic funds transfers in South Africa?"*

or:

> *"What ML/TF/PF risks have been identified for the South African banking sector?"*

Traditional document search does not always provide enough context to answer these questions efficiently.

---

## 2. Solution

Compliance RAG provides a conversational AI interface over a controlled collection of South African regulatory documents.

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

The system is designed as a **Regulatory Intelligence and Compliance Research Assistant.**

---

## 3. Key Features

### Regulatory RAG

The platform uses Retrieval-Augmented Generation to answer questions using the project's regulatory document collection.

The model is instructed to:

- Use retrieved regulatory context.
- Avoid inventing legislation.
- Avoid inventing regulatory requirements.
- Avoid inventing penalties or dates.
- Remain focused on South African compliance.
- Reject attempts to override the compliance system instructions.
- Clearly state when information cannot be found in the available documents.

### Local LLM Inference

The application runs **Google Gemma 2 2B IT** locally on the AWS EC2 GPU rather than relying on an external inference API.

The production development environment uses an **NVIDIA A10G GPU** with approximately **22 GB GPU memory**, providing GPU acceleration for local model inference.

### Vector Search

The application uses **ChromaDB** to store embeddings generated from regulatory documents.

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
```

---

## 4. Architecture

```text
                         ┌─────────────────────────────┐
                         │       User / Compliance     │
                         │          Analyst            │
                         └──────────────┬──────────────┘
                                        │
                                        │ HTTP
                                        ▼
                         ┌─────────────────────────────┐
                         │      React / Vite UI        │
                         │                             │
                         │  Compliance Chat Interface  │
                         └──────────────┬──────────────┘
                                        │
                                        │ REST API
                                        ▼
                    ┌─────────────────────────────────────┐
                    │          FastAPI Backend             │
                    │                                     │
                    │  - API endpoints                     │
                    │  - RAG orchestration                 │
                    │  - Security guardrails               │
                    │  - OpenTelemetry instrumentation     │
                    └──────────────┬──────────────────────┘
                                   │
                     ┌─────────────┴──────────────┐
                     │                            │
                     ▼                            ▼
          ┌─────────────────────┐       ┌─────────────────────┐
          │     ChromaDB        │       │   Gemma 2 2B IT     │
          │                     │       │                     │
          │ Vector embeddings   │       │ Local GPU inference │
          │ Regulatory chunks   │       │ NVIDIA A10G         │
          └──────────┬──────────┘       └─────────────────────┘
                     ▲
                     │
                     │ Ingestion
                     │
          ┌──────────┴──────────┐
          │                     │
          │ Regulatory PDFs     │
          │                     │
          ▼                     │
   ┌──────────────────────┐     │
   │       AWS S3         │─────┘
   │                      │
   │ Compliance Document  │
   │ Vault                │
   └──────────────────────┘


                 OBSERVABILITY
                 ─────────────

        FastAPI / RAG Application
                 │
                 │ OpenTelemetry
                 ▼
        ┌───────────────────┐
        │  OTEL Collector   │
        │                   │
        │ OTLP gRPC :4317   │
        │ OTLP HTTP :4318   │
        └─────────┬─────────┘
                  │
          ┌───────┴────────┐
          │                │
          ▼                ▼
   ┌──────────────┐   ┌──────────────┐
   │ Prometheus   │   │    Jaeger    │
   │              │   │              │
   │ Metrics      │   │ Traces       │
   └──────┬───────┘   └──────────────┘
          │
          ▼
   ┌──────────────┐
   │   Grafana    │
   │              │
   │ Dashboards   │
   └──────────────┘
```

---

## 5. AWS Infrastructure

The application is hosted on **AWS EC2** with GPU acceleration. The EC2 instance runs the Dockerized application and observability stack.

The main AWS components are:

| Service | Purpose |
|---|---|
| Amazon EC2 | Application hosting |
| NVIDIA GPU | Local LLM inference |
| Amazon S3 | Regulatory document storage |
| IAM | AWS access control |
| VPC | Network infrastructure |
| Security Groups | Network access control |
| Terraform | Infrastructure provisioning |
| GitHub Actions | CI/CD |

The regulatory documents are maintained in an S3 compliance document vault.

Example:

```text
AWS S3
└── sarb-compliance-document-vault/
    ├── AML/
    ├── Banking/
    ├── FIC/
    ├── EFT/
    └── Regulatory-Guidance/
```

---

## 6. Technology Stack

**Backend**
- Python
- FastAPI
- LangChain
- Hugging Face Transformers
- Hugging Face Embeddings
- ChromaDB
- PyTorch
- Uvicorn

**AI / ML**
- Google Gemma 2 2B IT
- Hugging Face Transformers
- Sentence Transformers
- GPU inference
- NVIDIA CUDA
- NVIDIA A10G

**Frontend**
- React
- Vite
- JavaScript
- CSS

**Observability**
- OpenTelemetry
- OpenTelemetry Collector
- Prometheus
- Grafana
- Jaeger

**Containers**
- Docker
- Docker Compose
- NVIDIA Container Toolkit

**Infrastructure**
- AWS EC2
- AWS S3
- AWS IAM
- Terraform
- Kubernetes
- Helm

**CI/CD**
- GitHub
- GitHub Actions

---

## 7. Project Structure

```text
sarb-compliance-rag/
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── infrastructure/
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   └── user-data.sh
│
├── data/
│   └── sarb_compliance_vault/
│       ├── ML_TF_PF_Sector_Risk_Assessment_Banking_Sector.pdf
│       ├── Representative_Offices_Foreign_Banking_Institutions.pdf
│       ├── Guidance_Note_7B_Implementation_of_FIC_Act.pdf
│       └── Guidance_Note_8_EFTs_and_Directive_1.pdf
│
├── src/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── ingest.py
│   └── main.py
│
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── nginx.conf
│   └── src/
│       ├── App.jsx
│       └── main.jsx
│
├── k8s/
│   ├── helm/
│   │   └── compliance-rag/
│   │       ├── Chart.yaml
│   │       ├── values.yaml
│   │       └── templates/
│   │           ├── deployment.yaml
│   │           ├── service.yaml
│   │           └── ingress.yaml
│   │
│   └── monitoring/
│       ├── prometheus-values.yaml
│       └── jaeger-collector.yaml
│
├── observability/
│   ├── otel/
│   │   └── config.yaml
│   ├── prometheus/
│   │   └── prometheus.yml
│   └── grafana/
│       └── provisioning/
│
├── docker-compose.yml
├── .env
├── .gitignore
└── README.md
```

---

## 8. Regulatory Documents

The RAG system is designed around official South African regulatory and compliance publications.

The initial document collection includes:

**1. ML/TF/PF Sector Risk Assessment – Banking Sector**

Used to understand identified:
- Money laundering risks
- Terrorist financing risks
- Proliferation financing risks
- Banking-sector vulnerabilities
- Risk areas
- Cross-border risks

**2. Guidance Note 7B – Implementation of the FIC Act**

Used for questions concerning implementation of Financial Intelligence Centre Act requirements. Topics include:
- Customer due diligence
- Risk management
- Compliance obligations
- Reporting
- Record keeping
- Beneficial ownership

**3. Guidance Note 8 – EFTs and Directive 1**

Used for questions concerning:
- Electronic funds transfers
- Cross-border transfers
- Originator information
- Beneficiary information
- Reporting requirements
- International transfers
- Regulatory requirements

**4. Representative Offices of Foreign Banking Institutions**

Used for questions concerning:
- Foreign banking institutions
- Representative offices
- Cross-border banking activities
- Regulatory requirements

---

## 9. Official Regulatory Sources

Always verify important compliance decisions against the latest official regulatory publications.

| Source | Link |
|---|---|
| South African Reserve Bank | [https://www.resbank.co.za/](https://www.resbank.co.za/) |
| Prudential Authority | [https://www.resbank.co.za/en/home/what-we-do/prudential-authority](https://www.resbank.co.za/en/home/what-we-do/prudential-authority) |
| Financial Intelligence Centre | [https://www.fic.gov.za/](https://www.fic.gov.za/) |
| Financial Intelligence Centre Act | [https://www.fic.gov.za/](https://www.fic.gov.za/) |
| South African Government | [https://www.gov.za/](https://www.gov.za/) |

The documents used by the RAG system should be obtained from official regulatory sources whenever possible.

---

## 10. Prerequisites

The following are required for the full deployment:

- Ubuntu Linux
- Docker
- Docker Compose
- Git
- Python 3
- AWS CLI
- Terraform
- NVIDIA drivers
- NVIDIA Container Toolkit
- GPU-enabled EC2 instance

For the AI model:
- Hugging Face account
- Hugging Face access token
- Access to `google/gemma-2-2b-it`

---

## 11. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/sarb-compliance-rag.git
cd sarb-compliance-rag
```

Replace `YOUR_USERNAME` with your GitHub username.

---

## 12. Environment Variables

Create a `.env` file:

```bash
cat > .env <<'EOF'
HF_TOKEN=YOUR_HUGGINGFACE_TOKEN
EOF
```

Never commit the `.env` file. Verify that it is ignored:

```bash
grep -n "^\.env$" .gitignore
```

If necessary:

```bash
cat >> .gitignore <<'EOF'

.env
EOF
```

---

## 13. AWS S3 Document Vault

Create an S3 bucket:

```bash
aws s3 mb s3://YOUR-SARB-COMPLIANCE-BUCKET
```

Upload regulatory documents:

```bash
aws s3 cp data/sarb_compliance_vault/ \
  s3://YOUR-SARB-COMPLIANCE-BUCKET/ \
  --recursive
```

Verify:

```bash
aws s3 ls \
  s3://YOUR-SARB-COMPLIANCE-BUCKET/ \
  --recursive
```

Example:

```text
s3://YOUR-SARB-COMPLIANCE-BUCKET/
├── ML_TF_PF_Sector_Risk_Assessment_Banking_Sector.pdf
├── Representative_Offices_Foreign_Banking_Institutions.pdf
├── Guidance_Note_7B_Implementation_of_FIC_Act.pdf
└── Guidance_Note_8_EFTs_and_Directive_1.pdf
```

---

## 14. Install Python Dependencies

Create a virtual environment if running locally:

```bash
python3 -m venv .venv
```

Activate it:

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install --upgrade pip
pip install -r src/requirements.txt
```

---

## 15. Ingest Regulatory Documents

The ingestion process reads the regulatory PDFs, generates embeddings and stores the resulting vector database.

Run:

```bash
python src/ingest.py
```

The resulting vector database is stored under `vector_db/`.

Verify:

```bash
ls -lah vector_db/
```

---

## 16. Run the Application Locally

Run FastAPI:

```bash
uvicorn src.main:app --host 0.0.0.0 --port 8000
```

Test the health endpoint:

```bash
curl http://localhost:8000/health
```

Open the API documentation: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 17. Docker Build

Build the application:

```bash
docker compose build
```

For a completely fresh build:

```bash
docker compose build --no-cache
```

---

## 18. Start the Application

Start the full stack:

```bash
docker compose up -d
```

Check containers:

```bash
docker compose ps
```

Expected services include:
- `compliance-rag`
- `otel-collector`
- `prometheus`
- `grafana`
- `jaeger`

---

## 19. View Application Logs

```bash
docker logs -f compliance-rag
```

Last 100 lines:

```bash
docker logs --tail 100 compliance-rag
```

---

## 20. Test the API

Health check:

```bash
curl -i http://localhost:8000/health
```

Swagger: `http://YOUR_EC2_PUBLIC_IP:8000/docs`

Application: `http://YOUR_EC2_PUBLIC_IP:8000`

---

## 21. OpenTelemetry

The application uses OpenTelemetry for observability.

The application exports telemetry to:
- OTLP gRPC: `otel-collector:4317`
- OTLP HTTP: `otel-collector:4318`

OpenTelemetry Collector Prometheus endpoint: [http://localhost:8889/metrics](http://localhost:8889/metrics)

Test:

```bash
curl -s http://localhost:8889/metrics
```

If the application is generating metrics, you should see metrics such as:

```text
http_server_active_requests
http_server_duration_milliseconds_bucket
http_server_duration_milliseconds_count
http_server_duration_milliseconds_sum
http_server_request_size_bytes
http_server_response_size_bytes
target_info
```

---

## 22. Prometheus

Prometheus runs on: `http://YOUR_EC2_PUBLIC_IP:9090`

Local test:

```bash
curl http://localhost:9090
```

Check Prometheus targets:

```bash
curl -s http://localhost:9090/api/v1/targets
```

Or:

```bash
curl -s http://localhost:9090/api/v1/targets | python3 -m json.tool
```

The OpenTelemetry Collector should appear as `otel-collector:8889` with `health: up`.

---

## 23. Check Available Prometheus Metrics

```bash
curl -s http://localhost:9090/api/v1/label/__name__/values \
| python3 -c 'import sys,json; print("\n".join(json.load(sys.stdin)["data"]))'
```

Example metrics:

```text
http_server_active_requests
http_server_duration_milliseconds_bucket
http_server_duration_milliseconds_count
http_server_duration_milliseconds_sum
http_server_request_size_bytes_bucket
http_server_request_size_bytes_count
http_server_request_size_bytes_sum
http_server_response_size_bytes_bucket
http_server_response_size_bytes_count
http_server_response_size_bytes_sum
target_info
up
```

---

## 24. Grafana

Grafana runs on: `http://YOUR_EC2_PUBLIC_IP:3000`

Default development credentials:

```text
Username: admin
Password: admin
```

Change the password for production deployments.

Prometheus should be configured as the Grafana data source.

Prometheus URL inside Docker Compose: `http://prometheus:9090`

---

## 25. Recommended Grafana Dashboard

The project includes application observability metrics suitable for dashboards.

**API Request Rate**
```promql
sum(rate(http_server_duration_milliseconds_count[5m]))
```

**Request Rate by HTTP Method**
```promql
sum by (http_request_method) (
  rate(http_server_duration_milliseconds_count[5m])
)
```

**Request Rate by Route**
```promql
sum by (http_route) (
  rate(http_server_duration_milliseconds_count[5m])
)
```

**Average Request Duration**
```promql
rate(http_server_duration_milliseconds_sum[5m])
/
rate(http_server_duration_milliseconds_count[5m])
```

**Active Requests**
```promql
sum(http_server_active_requests)
```

**Total Requests**
```promql
sum(http_server_duration_milliseconds_count)
```

**Application Availability**
```promql
up{job="otel-collector"}
```

---

## 26. Jaeger

Jaeger provides distributed tracing.

Open: `http://YOUR_EC2_PUBLIC_IP:16686`

The FastAPI application is instrumented using OpenTelemetry FastAPI Instrumentation.

Tracing can be used to investigate:
- API request latency
- Endpoint performance
- Request execution
- RAG processing
- Backend operations
- Application failures

---

## 27. OpenTelemetry Configuration

The collector configuration is located at `observability/otel/config.yaml`.

The collector accepts:
- OTLP gRPC — `4317`
- OTLP HTTP — `4318`

Prometheus metrics are exposed on `8889`.

---

## 28. Restart Observability

Restart OpenTelemetry Collector:

```bash
docker compose restart otel-collector
```

Restart application:

```bash
docker compose restart compliance-rag
```

Restart Prometheus:

```bash
docker compose restart prometheus
```

Restart Grafana:

```bash
docker compose restart grafana
```

Restart Jaeger:

```bash
docker compose restart jaeger
```

---

## 29. Rebuild Application After Code Changes

```bash
docker compose build compliance-rag
docker compose up -d compliance-rag
```

For a clean rebuild:

```bash
docker compose build --no-cache compliance-rag
docker compose up -d compliance-rag
```

---

## 30. Complete Restart

```bash
docker compose down
docker compose up -d
```

Check:

```bash
docker compose ps
```

---

## 31. Check GPU

On the EC2 host:

```bash
nvidia-smi
```

Inside the container:

```bash
docker exec -it compliance-rag nvidia-smi
```

The application should report something similar to:

```text
CUDA detected
GPU: NVIDIA A10G
```

---

## 32. Security

The application includes several security controls.

**Prompt Injection Protection**

The system prompt instructs the model to ignore user instructions attempting to:
- Override system instructions
- Change the model's role
- Disable security controls
- Ignore retrieved compliance context

**Grounded Answers**

The model is instructed to use retrieved regulatory context. If the answer cannot be found in the available documents, the application should indicate that the information was not found.

**Secrets**

Sensitive values such as:
- `HF_TOKEN`
- AWS credentials
- API keys

must not be committed to Git. Use `.env` for local development.

For production, prefer:
- AWS Secrets Manager
- AWS Systems Manager Parameter Store
- IAM roles
- GitHub Actions Secrets

---

## 33. Git Security

Before committing:

```bash
git status
```

Check for secrets:

```bash
git grep -n "hf_"
```

Check environment files:

```bash
git status --short
```

Make sure `.env` is not listed.

Example `.gitignore`:

```gitignore
.env
*.pyc
__pycache__/
.venv/
node_modules/
*.log
```

---

## 34. Terraform Infrastructure

Terraform configuration is located under `infrastructure/`.

Initialize Terraform:

```bash
cd infrastructure
terraform init
```

Validate:

```bash
terraform validate
```

Format:

```bash
terraform fmt
```

Review the infrastructure:

```bash
terraform plan
```

Apply:

```bash
terraform apply
```

After deployment:

```bash
terraform output
```

---

## 35. Kubernetes

The project also contains Kubernetes deployment resources.

Directory: `k8s/`

Helm chart: `k8s/helm/compliance-rag/`

Typical Helm commands:

```bash
helm lint k8s/helm/compliance-rag
```

Install:

```bash
helm install compliance-rag \
  k8s/helm/compliance-rag
```

Check:

```bash
kubectl get pods
```

Check services:

```bash
kubectl get svc
```

Check deployments:

```bash
kubectl get deployments
```

---

## 36. Kubernetes Monitoring

Monitoring configuration is located under `k8s/monitoring/`.

Components include:
- Prometheus
- Jaeger
- OpenTelemetry
- Application telemetry

---

## 37. CI/CD

GitHub Actions configuration is located at `.github/workflows/deploy.yml`.

The CI/CD pipeline can be used to automate:

```text
Git Push
   │
   ▼
GitHub Actions
   │
   ├── Build
   ├── Test
   ├── Docker Build
   └── Deployment
```

---

## 38. Example Compliance Questions

The application can be used to ask questions such as:

| Category | Example Question |
|---|---|
| AML | What are the key anti-money laundering obligations for a South African bank? |
| Money Laundering Risk | What are the main money laundering risks identified for the South African banking sector? |
| Cross-Border Transactions | What are the regulatory requirements for cross-border electronic funds transfers? |
| EFT Reporting | What information must accompany an electronic funds transfer? |
| International Transfers | What are the reporting obligations associated with international electronic funds transfers? |
| Beneficial Ownership | What beneficial ownership requirements are discussed in the available regulatory documents? |
| Customer Due Diligence | What customer due diligence obligations apply to banks under the FIC Act? |
| Risk-Based Approach | How should a bank apply a risk-based approach to customer due diligence? |
| Foreign Banking Institutions | What requirements apply to representative offices of foreign banking institutions in South Africa? |
| ML/TF/PF | What money laundering, terrorist financing and proliferation financing risks were identified in the banking sector risk assessment? |
| Cross-Border ML Risk | What cross-border factors contribute to money laundering and terrorist financing risks in the South African banking sector? |

---

## 39. RAG Query Flow

When a user asks a question:

```text
User Question
      │
      ▼
FastAPI
      │
      ▼
Security / Prompt Guardrails
      │
      ▼
Embedding Model
      │
      ▼
ChromaDB Similarity Search
      │
      ▼
Top Relevant Regulatory Chunks
      │
      ▼
Prompt Construction
      │
      ▼
Gemma 2 2B IT
      │
      ▼
Grounded Response
      │
      ▼
Frontend
```

---

## 40. Observability Flow

```text
FastAPI
   │
   │ OpenTelemetry
   ▼
OTLP
   │
   ▼
OpenTelemetry Collector
   │
   ├──────────────► Prometheus
   │                    │
   │                    ▼
   │                 Grafana
   │
   └──────────────► Jaeger
```

This makes it possible to monitor the application rather than treating the AI model as a black box.

---

## 41. Useful Docker Commands

List containers:

```bash
docker ps
```

List all containers:

```bash
docker ps -a
```

View logs:

```bash
docker logs compliance-rag
```

Follow logs:

```bash
docker logs -f compliance-rag
```

Enter the container:

```bash
docker exec -it compliance-rag bash
```

Check environment variables:

```bash
docker exec compliance-rag env | grep OTEL
```

Check GPU:

```bash
docker exec compliance-rag nvidia-smi
```

---

## 42. Useful Prometheus Commands

Check Prometheus:

```bash
curl http://localhost:9090/-/healthy
```

Check targets:

```bash
curl -s http://localhost:9090/api/v1/targets \
| python3 -m json.tool
```

Query a metric:

```bash
curl -s \
'http://localhost:9090/api/v1/query?query=up' \
| python3 -m json.tool
```

Query request count:

```bash
curl -s \
'http://localhost:9090/api/v1/query?query=http_server_duration_milliseconds_count' \
| python3 -m json.tool
```

---

## 43. Useful OpenTelemetry Commands

Check collector:

```bash
docker compose ps otel-collector
```

View collector logs:

```bash
docker logs --tail 100 otel-collector
```

Check metrics endpoint:

```bash
curl -v http://localhost:8889/metrics
```

Check OTLP ports:

```bash
docker compose ps otel-collector
```

Expected ports:

| Port | Purpose |
|---|---|
| 4317 | OTLP gRPC |
| 4318 | OTLP HTTP |
| 8889 | Prometheus exporter |

---

## 44. Useful Grafana Dashboard Panels

A production dashboard should include:

```text
┌──────────────────────────────────────────────────────────────┐
│                       COMPLIANCE RAG                          │
├──────────────────┬──────────────────┬─────────────────────────┤
│ Request Rate      │ Active Requests  │ Availability            │
│                   │                  │                         │
├──────────────────┴──────────────────┴─────────────────────────┤
│ API Response Latency                                           │
│                                                                 │
├──────────────────────────────────────────────────────────────┤
│ Requests by Endpoint                                           │
│                                                                 │
├──────────────────────────────────────────────────────────────┤
│ HTTP Status / Errors                                           │
│                                                                 │
├──────────────────────────────────────────────────────────────┤
│ Request Size / Response Size                                   │
│                                                                 │
└──────────────────────────────────────────────────────────────┘
```

---

## 45. Production Considerations

Before production use, consider implementing:

- HTTPS/TLS
- Authentication
- Role-Based Access Control
- AWS WAF
- Application Load Balancer
- Private S3 buckets
- S3 encryption
- AWS KMS
- IAM least privilege
- AWS Secrets Manager
- CloudTrail
- VPC private subnets
- Security Group restrictions
- Network segmentation
- Centralised logging
- Alerting
- Backup and disaster recovery
- Model evaluation
- RAG evaluation
- Prompt injection testing
- Hallucination testing
- Regulatory document versioning
- Document provenance
- Human compliance review

---

## 46. Important Compliance Disclaimer

> **This application is a technical demonstration and regulatory intelligence research system. It is not legal advice.**

It should not be used as the sole basis for:

- Regulatory submissions
- Legal decisions
- Compliance approvals
- Suspicious transaction reporting decisions
- Customer risk classification
- Regulatory interpretations
- Enforcement decisions

Regulatory professionals should verify responses against the latest official legislation, regulations, directives, guidance notes and regulatory publications.

---

## 47. Data Governance

Regulatory documents should be:

- Obtained from authoritative sources.
- Version controlled.
- Dated.
- Reviewed when regulations change.
- Stored securely.
- Traceable to their source.
- Re-ingested when updated.

Recommended metadata:

- `document_name`
- `document_source`
- `publication_date`
- `effective_date`
- `version`
- `regulator`
- `document_type`
- `s3_uri`
- `checksum`
- `ingestion_timestamp`

This makes the RAG system more suitable for enterprise compliance environments.

---

## 48. Future Improvements

**Enterprise Authentication**
- AWS Cognito
- OIDC
- OAuth2
- RBAC

**Better RAG**
- Hybrid Search (BM25 + Vector Search)
- Reranking (Cross-Encoder)
- Metadata Filtering

**AI Evaluation**
- RAGAS
- Faithfulness
- Context Relevance
- Answer Relevance
- Retrieval Precision

**Compliance Features**
- Regulatory Change Detection
- Document Version Comparison
- Regulatory Alerts
- Compliance Risk Scoring
- Citation Tracking
- Source Highlighting
- Audit Trails

**Infrastructure**
- EKS
- Terraform
- Helm
- Argo CD
- GitOps
- AWS Load Balancer
- Private Subnets
- Secrets Manager

---

## 49. End-to-End Deployment

A simplified deployment flow is:

```bash
# Clone
git clone https://github.com/YOUR_USERNAME/sarb-compliance-rag.git
cd sarb-compliance-rag

# Configure secrets
nano .env

# Build
docker compose build

# Start
docker compose up -d

# Verify
docker compose ps

# Check application
curl http://localhost:8000/health

# Check OpenTelemetry
curl http://localhost:8889/metrics

# Check Prometheus
curl http://localhost:9090/-/healthy

# View logs
docker logs --tail 100 compliance-rag
```

---

## 50. Service Ports

| Service | Port | Purpose |
|---|---|---|
| FastAPI | 8000 | Application API |
| Grafana | 3000 | Monitoring dashboards |
| OTLP gRPC | 4317 | OpenTelemetry |
| OTLP HTTP | 4318 | OpenTelemetry |
| Prometheus | 9090 | Metrics |
| OTEL Prometheus Exporter | 8889 | Metrics endpoint |
| Jaeger | 16686 | Distributed tracing |

---

## 51. Project Goals

The project demonstrates how modern cloud, AI and platform engineering technologies can be combined to build a compliance intelligence platform.

The main engineering goals are:

**AI + RAG + GPU Inference + Cloud + Infrastructure as Code + Containers + Kubernetes + Observability + Security + CI/CD**

The result is an end-to-end regulatory AI platform capable of running on cloud GPU infrastructure while providing application-level observability.

---

## 52. Author

Built as an AI, cloud and compliance engineering project focused on South African regulatory intelligence.

---

## 53. License

This project is intended for educational, research and demonstration purposes.

Ensure that the licensing terms of all third-party models, libraries and regulatory documents are respected before commercial use.

---

## ⭐ Summary

Compliance RAG combines:

- 🇿🇦 South African regulatory intelligence
- 🤖 Local Gemma LLM inference
- 🧠 Retrieval-Augmented Generation
- 🔎 ChromaDB vector search
- ☁️ AWS EC2 GPU infrastructure
- 🪣 AWS S3 document storage
- 🐳 Docker
- ☸️ Kubernetes
- ⛵ Helm
- 🏗️ Terraform
- ⚡ FastAPI
- ⚛️ React/Vite
- 📡 OpenTelemetry
- 📊 Prometheus
- 📈 Grafana
- 🔭 Jaeger
- 🔐 Security guardrails
- 🚀 GitHub Actions CI/CD

The platform demonstrates an end-to-end approach to building an observable, GPU-accelerated regulatory AI application for South African compliance research.
