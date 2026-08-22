#!/bin/bash
# Exit immediately if any command fails, and print commands as they execute
set -ex

# 1. Update package lists and perform system upgrade
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get upgrade -y

# 2. Install Docker container runtime engine
apt-get install -y docker.io
systemctl start docker
systemctl enable docker
usermod -aG docker ubuntu

# 3. Install conntrack (Mandatory kernel dependency required by Minikube network routing)
apt-get install -y conntrack

# 4. Download and install kubectl (Kubernetes CLI utility)
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

# 5. Download and install Minikube (Local single-node Kubernetes orchestrator)
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
install minikube-linux-amd64 /usr/local/bin/minikube

# 6. Initialize Minikube as the non-root 'ubuntu' user using the Docker driver
su - ubuntu -c "minikube start --driver=docker --ports=8000:8000,3000:3000,16686:16686"

echo "EC2 Infrastructure Bootstrap and Minikube Installation Complete Successfully!"