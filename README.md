# vladradu.dev

My personal site, built as a small production system that reports on itself. The home page is a terminal (every page is also a command), projects are shown as a status page, and **NoteToSelf** collects things production taught me, written as runbook entries: symptom, cause, fix, lesson.

The footer of every page says which commit built it, which pipeline run deployed it and which CloudFront edge served it.

## How it runs

![Architecture of vladradu.dev: GitHub Actions deploys through OIDC into the website's own AWS account, where a private S3 bucket is served by CloudFront; Cloudflare holds DNS](docs/architecture.svg)

Amber is the deploy path (1 to 3), teal a visitor's request (4 to 6). The editable source is [docs/architecture.drawio](docs/architecture.drawio): open it in draw.io or app.diagrams.net and export it over `docs/architecture.svg`.

- **Static site:** [Astro](https://astro.build) renders every page to plain HTML at build time. Visitors download HTML, CSS, self-hosted fonts and two small scripts (the terminal and the page filters). No framework runtime, no cookies, no trackers.
- **Hosting:** a private S3 bucket that only CloudFront can read (origin access control), served over HTTP/2 and HTTP/3. A CloudFront Function maps clean URLs (`/notes/some-note/`) to their files.
- **Security headers on every response:** HSTS with preload, a Content Security Policy that allows nothing from other origins and no inline scripts, no framing, a tight permissions policy. The build fails if a page ever contains an inline script the CSP would block.
- **Its own AWS account,** created by my [aws-landing-zone](https://github.com/vlad-radu-anca/aws-landing-zone) like every project account: EU regions only (plus ACM in us-east-1, which CloudFront requires), its own state bucket, OIDC roles for this repository and a budget alert.
- **DNS** stays at Cloudflare, which also routes the domain's email.

Cost: CloudFront, S3 and the function stay within the AWS free tier at personal-site traffic. The account's budget alerts at 10 USD a month.

## Pipeline

| Job | When | AWS access |
| --- | --- | --- |
| build | every push and pull request | none |
| terraform plan | every push and pull request | read-only role; the pull request comment lists resources, never their attributes |
| deploy | main, after approval of the `production` environment | deploy role, usable only from that environment |

Deploy applies the Terraform, uploads the build (HTML revalidated on every visit, hashed assets cached for a year) and invalidates the CloudFront cache. Role ARNs and the state bucket are repository secrets; no AWS key exists anywhere.

## Writing a note

Add a Markdown file to [`src/content/notes/`](src/content/notes/):

```markdown
---
title: What happened, in one line
date: 2026-12-09
tags: [kubernetes, aws]
summary: One sentence for the list and the terminal.
project: the-repository-it-came-from
---

## Symptom
## Cause
## Fix
## Lesson
```

Open a pull request, merge, approve the deploy. The note appears on the site, in the list, and in the terminal (`ls notes`, `cat notes/<file>.md`).

## Running it locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in dist/
```

## Going live on the domain

The certificate for CloudFront is validated by DNS records at Cloudflare, which Terraform does not manage, so the domain is attached in two steps:

1. The first deploy serves the site on its `cloudfront.net` address and outputs the records to create (`terraform output cloudflare_dns_records`).
2. After adding the validation record at Cloudflare (DNS only, proxy off), set `custom_domain = true`. The next deploy validates the certificate and attaches the domain; then the site's own record points the domain at CloudFront.

## Next

- A Lambda that reads the GitHub API, so the status page is live rather than refreshed on each deploy.
- The month's AWS cost in the footer, from Cost Explorer, once a day.
- A contact form: API Gateway, Lambda and SES.
