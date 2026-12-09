---
title: The root user cannot switch roles into another account
date: 2026-12-09
tags: [aws, iam, identity-center]
summary: The switch-role form failed with a permission error, and the role was fine. The session was root.
project: aws-landing-zone
---

## Symptom

From the management account, switching to `OrganizationAccountAccessRole` in a member account failed:

```text
The selected session doesn't have permission to switch to that role
```

The role existed and trusted the management account.

## Cause

The console session was the management account's **root user**. Root cannot assume roles in other accounts, whatever the role's trust policy says.

## Fix

- Immediately: the AWS CLI with an IAM user's credentials and a profile that assumes the role (`role_arn` plus `source_profile`).
- Properly: an Identity Center user with MFA, in a group that is assigned to every vended account. One sign-in at the access portal, temporary credentials, no switching.

## Lesson

If you can only reach an account as root, you are using root for daily work. Keep root for the few tasks that need it, and give yourself the same path into every account that you would give a team.
