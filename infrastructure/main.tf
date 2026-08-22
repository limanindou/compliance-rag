# ==============================================================================
# PROVIDER CONFIGURATION
# ==============================================================================
provider "aws" {
  region = "us-east-1"
}

# ==============================================================================
# DATA SOURCE: OFFICIAL UBUNTU AMI LOOKUP
# ==============================================================================
data "aws_ami" "ubuntu" {
  most_recent = true

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }

  owners = ["099720109477"] # Canonical
}

data "aws_caller_identity" "current" {}

# ==============================================================================
# S3 BUCKET & IAM INSTANCE PROFILE FOR COMPLIANCE DOCS
# ==============================================================================
resource "aws_s3_bucket" "compliance_docs_bucket" {
  bucket        = "enterprise-compliance-vault-${data.aws_caller_identity.current.account_id}"
  force_destroy = true
}

resource "aws_iam_role" "ec2_s3_reader_role" {
  name = "ec2-s3-compliance-reader-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ec2.amazonaws.com"
        }
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "s3_read_attach" {
  role       = aws_iam_role.ec2_s3_reader_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess"
}

resource "aws_iam_instance_profile" "ec2_profile" {
  name = "ai_platform_instance_profile"
  role = aws_iam_role.ec2_s3_reader_role.name
}

# ==============================================================================
# SECURITY GROUP (FIREWALL RULES)
# ==============================================================================
resource "aws_security_group" "ai_platform_sg" {
  name        = "ai-platform-ec2-sg"
  description = "Allow inbound traffic for Kubernetes workloads, APIs, and observability dashboards"

  ingress {
    description = "SSH Administration"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "FastAPI RAG Application"
    from_port   = 8000
    to_port     = 8000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "Grafana Dashboards"
    from_port   = 3000
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "Jaeger UI"
    from_port   = 16686
    to_port     = 16686
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    description = "Allow all outbound traffic"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# ==============================================================================
# EC2 INSTANCE PROVISIONING
# ==============================================================================
resource "aws_instance" "ai_platform_host" {
  ami                  = data.aws_ami.ubuntu.id
  instance_type        = "t3.xlarge"
  security_groups      = [aws_security_group.ai_platform_sg.name]
  key_name             = "compliance-rag-key"
  iam_instance_profile = aws_iam_instance_profile.ec2_profile.name

  root_block_device {
    volume_size           = 40
    volume_type           = "gp3"
    delete_on_termination = true
  }

  user_data = file("${path.module}/user-data.sh")

  tags = {
    Name        = "AI-Platform-Node"
    Environment = "Development"
  }
}

# ==============================================================================
# OUTPUTS
# ==============================================================================
output "ec2_public_ip" {
  description = "Public IP address of the AI Platform Host"
  value       = aws_instance.ai_platform_host.public_ip
}

output "s3_bucket_name" {
  description = "Name of the S3 compliance vault bucket"
  value       = aws_s3_bucket.compliance_docs_bucket.id
}