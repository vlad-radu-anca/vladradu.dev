---
title: A CloudFront certificate behind Cloudflare DNS has to be validated with the proxy off
date: 2026-12-09
tags: [dns, cloudflare, aws, cloudfront]
summary: The deploy waited for a certificate whose validation record Cloudflare would not save as proxied.
project: vladradu.dev
---

## Symptom

The deploy waited in `aws_acm_certificate_validation` for many minutes. The validation record was not visible at Cloudflare's own nameserver, and saving it showed:

```text
Target _xxxx.acm-validations.aws. is not allowed for a proxied record.
```

## Cause

Cloudflare creates new records as **proxied** by default. A proxied record answers with Cloudflare's addresses instead of the CNAME, so ACM could never have seen the value it asked for; Cloudflare refuses to save it that way. The same applies to the site's own record: proxied, Cloudflare would end TLS with its own certificate in front of CloudFront.

## Fix

Both records as **DNS only**:

| Record | Points to |
| --- | --- |
| the ACM validation CNAME | `_xxxx.acm-validations.aws.` |
| the apex `@` | the distribution's `dxxxx.cloudfront.net` (Cloudflare flattens a CNAME at the apex) |

Terraform keeps polling, so the waiting deploy continued by itself once the record existed.

## Lesson

When DNS and the CDN belong to different companies, decide which one terminates TLS before adding records. Proxying can be added later, deliberately: full TLS to the origin, and a secret header so nobody bypasses it.
