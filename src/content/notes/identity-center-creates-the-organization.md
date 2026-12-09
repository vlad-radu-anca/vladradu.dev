---
title: Enabling Identity Center created the organization my Terraform was meant to create
date: 2026-12-09
tags: [aws, organizations, identity-center, terraform]
summary: Identity Center can only be enabled in the console, and doing so creates the organization as a side effect.
project: aws-landing-zone
---

## Symptom

The landing zone was written to create the AWS organization. Identity Center has no API to enable it, so it had to be switched on in the console first, and its setup page said: "This account will be the management account of your organization." After clicking Enable, the organization existed, and Terraform's first plan would have tried to create a second one.

## Cause

Enabling Identity Center "with AWS Organizations" creates an organization when there is none. It is a convenience in the console and a conflict for infrastructure as code.

## Fix

Adopt instead of create, with an import block, so Terraform still manages every setting (policy types, trusted services, OUs) from then on:

```hcl
import {
  to = module.organization.aws_organizations_organization.this[0]
  id = var.organization_id
}
```

The organization ID comes from a secret in CI.

## Lesson

Some AWS services still need one click in the console. Find those steps before the first apply, do them first, and adopt what they create, rather than fighting the console from Terraform.
