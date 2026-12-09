---
title: A service control policy can only deny, so exceptions belong lower in the tree
date: 2026-12-09
tags: [aws, organizations, scp]
summary: One OU needed a wider region lock than its siblings, which is impossible if the lock sits on their parent.
project: aws-landing-zone
---

## Symptom

The organization locks workloads to the EU. One project needs GPUs, and the only region where GPU capacity was available was us-west-2. The obvious design, a region lock on the Workloads OU plus a second policy on a Gpu OU that "allows" us-west-2, cannot work.

## Cause

Service control policies never grant anything. Every policy on the path from the root to an account must allow an action: a deny on Workloads applies to everything below it, and no policy further down can take it back.

## Fix

Attach the lock where it can differ: the EU lock on Workloads/Prod, Workloads/NonProd, Infrastructure and Security, and a variant with us-west-2 on Workloads/Gpu only. The parent OU carries no region lock at all. Both variants come from one statement library, so they cannot drift apart.

## Lesson

Design an OU tree around the exceptions, not the rule. Wherever a policy may need to be looser for some children, keep it off the parent, and write the exception down as its own OU so it shows in review.
