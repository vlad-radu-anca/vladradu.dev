output "site_bucket" {
  description = "Bucket the deploy job uploads the built site to."
  value       = aws_s3_bucket.site.id
}

output "distribution_id" {
  description = "CloudFront distribution, for cache invalidation after a deploy."
  value       = aws_cloudfront_distribution.site.id
}

output "cloudfront_domain" {
  description = "The distribution's own address: the site answers here before the domain is attached."
  value       = aws_cloudfront_distribution.site.domain_name
}

output "cloudflare_dns_records" {
  description = "Records to create at Cloudflare, all with the proxy OFF (DNS only): first the certificate validation, then the site itself."
  value = {
    certificate_validation = [
      for r in aws_acm_certificate.site.domain_validation_options : {
        type    = r.resource_record_type
        name    = r.resource_record_name
        content = r.resource_record_value
      }
    ]
    site = {
      type    = "CNAME"
      name    = var.domain
      content = aws_cloudfront_distribution.site.domain_name
      note    = "Cloudflare flattens a CNAME at the apex, so this works for the bare domain."
    }
  }
}

output "site_url" {
  description = "Where the site answers: the domain once it is attached, else the CloudFront address."
  value       = var.custom_domain ? "https://${var.domain}" : "https://${aws_cloudfront_distribution.site.domain_name}"
}
