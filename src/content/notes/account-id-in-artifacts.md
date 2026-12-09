---
title: GitHub masks the AWS account ID in logs, not in artifacts
date: 2026-11-23
tags: [github-actions, security, aws]
summary: The scan before making a repository public found the account ID in an evidence artifact and in an old log.
project: private-clinical-ai
---

## Symptom

Before making a repository public, a scan of every run found my AWS account ID in two places: a Kubernetes `events.txt` file inside an evidence artifact, and the log of an early plan run. Every other log showed `***`.

## Cause

`aws-actions/configure-aws-credentials` registers the account ID as a secret, so GitHub replaces it with `***` **in logs**. Artifacts are files, uploaded as they are: ECR image names in the Kubernetes events carried the ID in full. The early log came from a run where the role ARN was still a repository variable rather than a secret, and variables are never masked.

## Fix

- Replace the account ID in every evidence file before upload: `sed -i "s/${account}/<account>/g" evidence/*`.
- Mask other identifiers yourself, as soon as they exist: `echo "::add-mask::$reservation_id"`.
- Keep role ARNs and bucket names as secrets, not variables.
- Delete the old logs through the API, then check: the API must answer 404. `gh run view --log` reads a local cache and still showed them after they were gone.

## Lesson

Masking is a convenience of the log viewer, not data loss prevention. Before anything goes public, scan what people can download, not only what they can read on the page.
