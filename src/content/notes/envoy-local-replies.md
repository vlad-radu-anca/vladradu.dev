---
title: Envoy does not count its own local replies in per-cluster stats
date: 2026-10-05
tags: [envoy, observability, slo]
summary: Errors the gateway answers itself never reach the upstream cluster's counters.
project: sre-reliability-lab
---

## Symptom

During a game day the gateway answered clients with errors, but an availability signal built on Envoy's per-cluster (and per-virtual-host) statistics did not see them.

## Cause

Some responses never touch an upstream: "no healthy upstream", or a fault injected at the gateway. Envoy answers those itself, as local replies, and they are not counted in the per-cluster or per-virtual-host stats. Per-route cluster counters also reset when endpoints change.

## Fix

Measure availability where every response is counted: the listener-wide downstream counters, `envoy_http_downstream_rq_xx`. They include the replies Envoy writes itself.

## Lesson

Measure at the point the user experiences, not at the point that is easiest to label. Then prove it with a fault: an SLO that has never seen an injected failure has not been tested.
