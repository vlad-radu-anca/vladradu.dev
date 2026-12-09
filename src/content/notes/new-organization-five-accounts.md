---
title: A new AWS organization has room for only five accounts
date: 2026-12-09
tags: [aws, organizations, quotas]
summary: Account vending created three accounts and refused four, with a quota no plan could show.
project: aws-landing-zone
---

## Symptom

A pull request added seven accounts. The plan was clean, the apply created three of them, then:

```text
ConstraintViolationException: You have exceeded the allowed number of AWS accounts.
```

The portal also showed none of the three new accounts, although they existed.

## Cause

A young organization may hold only a few accounts (five here, including the management account) until AWS raises the quota. `terraform plan` cannot see quotas, so it promised all seven. And the Identity Center assignments were computed from the whole list of accounts: with four of them missing, Terraform skipped the assignments for all of them.

## Fix

- Request "Maximum number of accounts" through Service Quotas (us-east-1, service `organizations`). For a young organization a person reviews it, which takes hours to days.
- Leave the failed run as it is. Once the quota is raised, rerunning its failed job creates the missing accounts and their assignments, with no code change.

## Lesson

New accounts and new organizations start with conservative limits: GPU vCPUs, accounts, sometimes more. Request quotas before the project needs them, and know that a clean plan says nothing about limits.
