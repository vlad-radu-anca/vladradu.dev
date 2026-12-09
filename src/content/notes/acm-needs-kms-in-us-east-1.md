---
title: My own region lock blocked my own CloudFront certificate, through KMS
date: 2026-12-09
tags: [aws, organizations, scp, cloudfront]
summary: ACM in us-east-1 calls KMS on the caller's behalf, and the region lock only exempted ACM.
project: aws-landing-zone
---

## Symptom

The first deploy of this site failed while requesting its certificate, although the deploy role is an administrator in its account:

```text
AccessDeniedException: User: *** is not authorized to perform kms:DescribeKey
on resource arn:aws:kms:us-east-1:***:key/...
```

## Cause

CloudFront only accepts certificates from ACM in us-east-1, so the organization's region lock (EU only) already exempted ACM there. But ACM protects the certificate's private key with KMS, and calls KMS **with the caller's credentials** (a forward access session). That KMS call is a us-east-1 request too, and KMS was not exempt. An administrator role can only be stopped by a service control policy, which pointed straight at the region lock.

## Fix

Exempt KMS only when ACM makes the call, not KMS in us-east-1 in general:

```json
"Condition": {
  "StringNotEquals": { "aws:RequestedRegion": ["eu-central-1", "eu-west-1"] },
  "StringNotLike":   { "kms:ViaService": "acm.*.amazonaws.com" }
}
```

For any other request `kms:ViaService` is absent, the `StringNotLike` condition holds, and the lock applies exactly as before.

## Lesson

"Allow service X in region Y" is rarely just service X: services call other services on your behalf. When an administrator is denied, read the action and the region in the error, not only the service you were using. And prefer a condition that names the path (`kms:ViaService`) over opening the whole service.
