terraform {
  required_version = ">= 1.9.0"
}

# Reference architecture parameters for Tier 1 multi-AZ deployment.
# Plug in your cloud provider modules (AWS/GCP/Azure) for VPC, managed PostgreSQL 18,
# managed Valkey 8, and secret store before applying.

locals {
  project_name = "apiforge"
  rpo_minutes  = 15
  rto_minutes  = 30
  common_tags = {
    project     = local.project_name
    environment = var.environment
    managed_by  = "terraform"
  }
}

output "deployment_summary" {
  value = {
    project              = local.project_name
    environment          = var.environment
    region               = var.region
    gateway_min_replicas = var.gateway_min_replicas
    gateway_max_replicas = var.gateway_max_replicas
    rpo_minutes          = local.rpo_minutes
    rto_minutes          = local.rto_minutes
  }
}
