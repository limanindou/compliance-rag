# Regulatory Document Vault

The regulatory source documents used by SARB Compliance RAG are stored
in an AWS S3 compliance document vault.

The PDFs are intentionally not committed to this Git repository.

The ingestion pipeline processes the regulatory documents and generates
embeddings for retrieval.

Documents used during development include:

- ML/TF/PF Sector Risk Assessment – Banking Sector
- Guidance Note 7B – Implementation of various aspects of the FIC Act
- Guidance Note 8 – Electronic Fund Transfers and Directive 1
- Representative Offices – Foreign Banking Institutions

The application should always use the latest official versions of
South African regulatory publications.

Source organisations include:

- South African Reserve Bank (SARB)
- Prudential Authority
- Financial Intelligence Centre (FIC)

Users should verify regulatory documents against their official
publication sources before relying on them for compliance decisions.
