variable "region" {
  description = "Region of the site bucket. CloudFront and its certificate are global (us-east-1)."
  type        = string
  default     = "eu-central-1"
}

variable "domain" {
  description = "The site's domain. DNS stays at Cloudflare; this only names the certificate and the CloudFront alias."
  type        = string
  default     = "vladradu.dev"
}

variable "custom_domain" {
  description = <<-EOT
    Attach the domain to CloudFront. False on the first apply: the certificate is requested and its DNS
    validation records are an output, to be added at Cloudflare. True once they are: the certificate is
    validated and the domain attached. Until then the site answers on its cloudfront.net address.
  EOT
  type        = bool
  default     = false
}
