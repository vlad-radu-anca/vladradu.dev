---
title: Prometheus 3 stores the histogram bucket le="250" as le="250.0"
date: 2026-10-05
tags: [prometheus, observability]
summary: A latency query that matched a bucket by its exact label silently matched nothing.
project: sre-reliability-lab
---

## Symptom

A latency SLO query selected one histogram bucket by its label, `le="250"`, and returned no data, although Envoy clearly exported that bucket.

## Cause

Prometheus 3 normalises the `le` label of classic histograms to a float when it ingests them. Envoy writes `le="250"`; Prometheus stores `le="250.0"`. An exact match on the old string finds nothing.

## Fix

Select the bucket as Prometheus stores it, `le="250.0"`, and cover the query with a promtool unit test so a future change in either direction fails in CI instead of in production.

## Lesson

"No data" is not "no errors". A query that matches nothing looks exactly like a healthy service, so every SLO query needs a test that proves it can see a failure.
