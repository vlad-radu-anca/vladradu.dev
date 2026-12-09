---
title: A harmless settings change planned to replace every OU in my organization
date: 2026-12-09
tags: [terraform, aws, organizations]
summary: depends_on on a data source made the root ID unknown, and every OU looked like it was moving.
project: aws-landing-zone
---

## Symptom

A pull request that enabled one trusted service on the organization produced this plan:

```text
delete and create: aws_organizations_organizational_unit.top["Security"]
delete and create: aws_organizations_organizational_unit.top["Workloads"]
delete and create: aws_organizations_policy_attachment.this["root"]
... every OU and every policy attachment
```

Nothing in the pull request touched an OU.

## Cause

The organization module read the root ID from a data source with `depends_on` on the organization resource. When the organization itself has a change pending, Terraform defers that read to apply time. The root ID becomes "known after apply", every OU's `parent_id` might change, and a new `parent_id` forces a replacement.

The first apply never showed it, because everything was being created anyway.

## Fix

- Read the organization without `depends_on`. Its root ID never changes, so reading it at plan time is safe.
- Make the pipeline read the plan too: a step fails it whenever an organization, OU, policy, attachment or account would be deleted or replaced. A deliberate removal needs a repository variable for that one change, which the audit log records.

## Lesson

`depends_on` on a data source looks like safety and acts like a fuse: any change upstream turns known values unknown. And a plan is only reviewed if someone reads it. Put the most dangerous lines in front of a machine, not only in front of a person.
