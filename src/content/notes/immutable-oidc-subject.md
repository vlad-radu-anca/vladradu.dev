---
title: GitHub OIDC tokens carry an immutable subject with numeric IDs
date: 2026-11-23
tags: [github-actions, aws, iam]
summary: A trust policy written for repo:OWNER/REPO never matched, because the token said repo:OWNER@ID/REPO@ID.
project: private-clinical-ai
---

## Symptom

The first pull request plan failed before Terraform started:

```text
Not authorized to perform sts:AssumeRoleWithWebIdentity
```

The role, the provider and the audience were all correct.

## Cause

The role trusted `repo:vlad-radu-anca/private-clinical-ai:pull_request`, the form most examples show. GitHub sent the immutable form instead, with the owner's and the repository's numeric IDs:

```text
repo:vlad-radu-anca@87801278/private-clinical-ai@1457026145:pull_request
```

## Fix

Read the real prefix from the repository, then trust exactly that:

```bash
gh api repos/OWNER/REPO/actions/oidc/customization/sub --jq .sub_claim_prefix
```

Every role in my landing zone now takes this prefix as an input, validated with a regular expression, so the old form cannot slip back in.

## Lesson

The immutable form is the better one: a renamed repository keeps its access, and a new repository that takes over an old name gets none. But a trust policy is only as good as the claim it matches. Check the claim GitHub actually sends, not the one in the tutorial.
