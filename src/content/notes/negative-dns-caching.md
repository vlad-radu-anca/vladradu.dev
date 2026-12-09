---
title: The site was live, but my network remembered that it did not exist
date: 2026-12-09
tags: [dns, cloudflare]
summary: A lookup made before the record existed was cached as "no such name" for 30 minutes.
project: vladradu.dev
---

## Symptom

After adding the domain's record, the site answered from some resolvers and not from others. The browser kept showing:

```text
DNS_PROBE_FINISHED_NXDOMAIN
```

Cloudflare's nameserver and 1.1.1.1 returned the CloudFront addresses; the home router and 8.8.8.8 returned nothing.

## Cause

I had opened the domain before the record existed. The answer "no such name" is cached too, for the time in the zone's SOA record, its last field: 1800 seconds at Cloudflare. Every resolver that had asked during that time kept the old answer until it expired.

```text
vladradu.dev. 1800 IN SOA naomi.ns.cloudflare.com. dns.cloudflare.com. ... 1800
```

## Fix

Nothing to fix on the server side. Wait out the 30 minutes, or test from a resolver that never cached the failure: mobile data, 1.1.1.1, or `curl --resolve` straight to an edge address.

## Lesson

Create DNS records before anyone looks the name up, including yourself. And when "it works for me but not for you" involves DNS, ask the authoritative nameserver directly before changing anything.
