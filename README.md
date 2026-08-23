
sarb-compliance-rag/
├── .github/
│   └── workflows/                          # CI/CD pipelines (GitHub Actions)
│       └── deploy.yml
├── infrastructure/                         # Terraform to provision AWS EC2 & IAM
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   └── user-data.sh                        # Bash script to auto-install Docker, Minikube, kubectl
├── data/
│   └── sarb_compliance_vault/              # Official South African regulatory PDFs
│       ├── ML_TF_PF_Sector_Risk_Assessment_Banking_Sector.pdf
│       ├── Representative_Offices_Foreign_Banking_Institutions.pdf
│       ├── Guidance_Note_7B_Implementation_of_FIC_Act.pdf
│       └── Guidance_Note_8_EFTs_and_Directive_1.pdf
├── src/                                    # Python FastAPI & LangChain Backend
│   ├── Dockerfile                          # Multi-stage build for the API
│   ├── requirements.txt                    # Dependencies (LangChain, HuggingFace, FastAPI)
│   ├── ingest.py                           # PDF parser and ChromaDB embedder
│   └── main.py                             # FastAPI app with OTEL tracing & security guardrails
├── frontend/                               # Vite React UI
│   ├── Dockerfile
│   ├── package.json
│   ├── nginx.conf
│   └── src/
│       ├── App.jsx                         # Dark-themed dashboard & chat interface
│       └── main.jsx
├── k8s/                                    # Kubernetes Manifests & Helm Charts
│   ├── helm/
│   │   └── compliance-rag/                 # Custom Helm chart for deployment
│   │       ├── Chart.yaml
│   │       ├── values.yaml
│   │       └── templates/
│   │           ├── deployment.yaml
│   │           ├── service.yaml
│   │           └── ingress.yaml
│   └── monitoring/                         # Observability values
│       ├── prometheus-values.yaml
│       └── jaeger-collector.yaml
└── README.md
