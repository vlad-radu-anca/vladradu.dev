terraform {
  required_version = ">= 1.10"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  # In the website account's own state bucket, created by the landing zone.
  # Bucket and region come from backend.hcl, which CI writes from a secret.
  backend "s3" {
    key          = "site/terraform.tfstate"
    use_lockfile = true
    encrypt      = true
  }
}

provider "aws" {
  region = var.region

  default_tags {
    tags = {
      Project   = "website"
      Terraform = "true"
      Repo      = "vladradu.dev"
    }
  }
}

# CloudFront only accepts certificates from us-east-1. The landing zone's region
# lock allows ACM there for exactly this reason, and nothing else.
provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"

  default_tags {
    tags = {
      Project   = "website"
      Terraform = "true"
      Repo      = "vladradu.dev"
    }
  }
}
