sarb-compliance-rag/
│
├── .github/
│   └── workflows/                # CI/CD pipelines (GitHub Actions)
│       └── deploy.yml
│
├── infrastructure/               # Terraform to provision the AWS EC2 & IAM
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   └── user-data.sh              # Bash script to auto-install Docker, Minikube, kubectl
│
├── data/
│   └── sarb_compliance_vault/    # Your 4 downloaded official PDFs
│       ├── ML_TF_PF_Sector_Risk_Assessment_Banking_Sector.pdf
│       ├── Representative_Offices_Foreign_Banking_Institutions.pdf
│       ├── Guidance_Note_7B_Implementation_of_FIC_Act.pdf
│       └── Guidance_Note_8_EFTs_and_Directive_1.pdf
│
├── src/                          # Application Source Code (FastAPI + LangChain)
│   ├── Dockerfile                # Multi-stage build for the Python app
│   ├── requirements.txt          # Python dependencies (LangChain, HuggingFace, FastAPI)
│   ├── ingest.py                 # Script to parse PDFs and push to vector DB
│   └── main.py                   # FastAPI app handling query endpoints & OTEL tracing
│
├── k8s/                          # Kubernetes Manifests & Helm Charts
│   ├── helm/
│   │   └── compliance-rag/       # Custom Helm chart for your RAG application
│   │       ├── Chart.yaml
│   │       ├── values.yaml
│   │       └── templates/
│   │           ├── deployment.yaml
│   │           ├── service.yaml
│   │           └── ingress.yaml
│   │
│   └── monitoring/               # Observability manifests & values
│       ├── prometheus-values.yaml
│       └── jaeger-collector.yaml
│
└── README.md                     # Documentation and runbook