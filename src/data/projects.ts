// The portfolio, as services on a status page. Read at build time today; a
// Lambda reading the GitHub API will keep "last run" live later.
//
// Statuses are honest about lifecycle: most environments are ephemeral on
// purpose, so "Green" with nothing running is the healthy state.

export type Status = 'green' | 'deployed' | 'published' | 'destroyed';

export interface Project {
  name: string;
  status: Status;
  lastRun: string;
  evidence: string;
  what: string;
  stack: string;
}

export const statusLabel: Record<Status, string> = {
  green: 'Green',
  deployed: 'Deployed',
  published: 'Published',
  destroyed: 'Destroyed',
};

export const projects: Project[] = [
  {
    name: 'private-clinical-ai',
    status: 'green',
    lastRun: '2026-11-23',
    evidence: 'eval 132/136 (97%), then destroyed',
    what: 'A clinical assistant with a self-hosted model on EKS and a GPU. One pipeline run reserves the GPU, deploys, evaluates and destroys everything.',
    stack: 'EKS · vLLM · pgvector · HAPI FHIR · Terraform · OIDC',
  },
  {
    name: 'aws-landing-zone',
    status: 'deployed',
    lastRun: '2026-12-09',
    evidence: 'organization applied from CI',
    what: 'The AWS organization this site runs in: OUs, guardrails, Identity Center, and one account per project, each with its own state bucket and OIDC roles.',
    stack: 'Organizations · SCPs · Identity Center · account vending',
  },
  {
    name: 'gitops-platform',
    status: 'green',
    lastRun: '2026-12-07',
    evidence: 'whole platform up on kind, weekly',
    what: 'A Kubernetes platform delivered entirely by Argo CD, with Envoy Gateway, External Secrets and monitoring.',
    stack: 'Argo CD · Gateway API · kube-prometheus-stack',
  },
  {
    name: 'sre-reliability-lab',
    status: 'green',
    lastRun: '2026-10-05',
    evidence: 'game day passed in CI',
    what: 'SLOs as code with burn-rate alerts, proven in CI by injecting faults and checking which alerts page.',
    stack: 'Prometheus · Sloth · Chaos Mesh · promtool',
  },
  {
    name: 'helm-umbrella-platform',
    status: 'published',
    lastRun: '2026-10-05',
    evidence: 'charts released to GHCR',
    what: '29 Helm charts, 20 composed into one umbrella chart, unit tested and published as OCI artifacts.',
    stack: 'Helm · helm-unittest · kubeconform · GHCR',
  },
  {
    name: 'terraform-templates',
    status: 'published',
    lastRun: '2026-09-28',
    evidence: 'release v1.0.0',
    what: '23 reusable Terraform modules for AWS: VPC, EKS, RDS and Aurora, ECS, CloudFront, WAF and more.',
    stack: 'Terraform · AWS provider 6',
  },
  {
    name: 'agentcore-order-agent',
    status: 'destroyed',
    lastRun: '2026-10-05',
    evidence: 'recorded demo transcript',
    what: 'A support agent on Amazon Bedrock AgentCore with MCP tools, a knowledge base and guardrails.',
    stack: 'Bedrock AgentCore · S3 Vectors · Terraform',
  },
];

export const githubUrl = (name: string) => `https://github.com/vlad-radu-anca/${name}`;
