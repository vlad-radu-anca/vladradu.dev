---
title: vLLM crashed on EKS because Kubernetes named an environment variable after my Service
date: 2026-11-19
tags: [kubernetes, eks, vllm]
summary: A Service called vllm made Kubernetes inject VLLM_PORT, which vLLM reads as its own setting.
project: private-clinical-ai
---

## Symptom

The vLLM pod exited with code 1 on EKS, again and again. The same image started fine on a laptop. The traceback pointed at `VLLM_PORT`: vLLM expected a port number and found a URL.

```text
$ kubectl -n clinical-ai exec deploy/rag -- env | grep VLLM
VLLM_PORT=tcp://10.x.x.x:8000
VLLM_SERVICE_HOST=10.x.x.x
```

## Cause

For every Service in a namespace, Kubernetes injects Docker-link style variables into each pod: `<NAME>_PORT=tcp://ip:port`. A Service called `vllm` produces `VLLM_PORT`, which is exactly the name vLLM reads for its own configuration. Locally there is no Service, so there is no variable.

## Fix

Turn service links off. Cluster DNS already gives every Service a name, so nothing needs these variables. I set it on every pod in the project, not only vLLM.

```yaml
spec:
  template:
    spec:
      enableServiceLinks: false   # no <SERVICE>_PORT variables
```

## Lesson

My first two guesses, memory and the attention backend, were wrong, and both changes had to be reverted. The traceback had the answer from the start. Read it fully before changing anything, and treat "works locally, fails in the cluster" as a question about what the cluster adds.
