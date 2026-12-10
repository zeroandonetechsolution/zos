# ZOS AI Autonomy and Governance

**Version:** 1.0 (Blueprint)  
**Date:** 2026-12-09  
**Status:** Proposed architecture. No autonomous AI runtime is currently implemented in production code.

## 1. Goals

- Enable AI-assisted operations across all ZOS directorates without compromising security, auditability, or human control.
- Provide a unified orchestration layer with model/provider abstraction, tool permissions, memory controls, and cost/quality observability.
- Enforce strict autonomy boundaries and human approval for sensitive actions.

## 2. Autonomy Levels

| Level | Name | Allowed behavior | Examples | Forbidden |
|---|---|---|---|---|
| L0 | Observe | Read-only analysis, summaries, anomaly detection | dashboard summary, incident clustering | any mutation |
| L1 | Recommend | Suggestions/drafts/plans; no side effects | draft report, propose assignment, suggest automation | tool calls that mutate state |
| L2 | Execute with approval | Prepare action; execute only after explicit human approval | create draft release note, run approved automation | unapproved mutations |
| L3 | Restricted automatic | Auto-execute low-risk, reversible, policy-approved actions within scope | scheduled report snapshot, tag incident severity suggestion as metadata, run safe health check | security/financial/destructive/external actions |
| L4 | Coordinated multi-agent | Multiple agents execute pre-approved workflows within explicit policy and budgets | incident triage + report + internal ticket draft | unrestricted access, policy bypass, privilege escalation |

**Default:** L0/L1. L2+ requires per-action policy, scope, budget, audit, and kill switch.

## 3. AI Orchestration Architecture

```mermaid
flowchart TB
  UI[ZOS UI / API Request] --> ORCH[AI Orchestrator]
  ORCH --> REG[Agent Registry]
  ORCH --> POL[Policy Engine]
  ORCH --> PLAN[Planner]
  PLAN --> TOOL[Tool Router]
  TOOL --> GATE[Permission + Approval Gate]
  GATE --> SVC[ZOS Domain Services]
  ORCH --> MEM[Context/Memory Service]
  ORCH --> RAG[RAG Retriever]
  RAG --> IDX[(Vector/Keyword Index)]
  ORCH --> GW[Model Gateway]
  GW --> P1[Approved Provider A]
  GW --> P2[Approved Provider B]
  ORCH --> OBS[Eval/Trace/Cost/Audit]
  SVC --> DB[(PostgreSQL)]
```

## 4. Agent Registry and Lifecycle

### Registry record (proposed)
- `agent_id`, name, owner, purpose, directorate scope.
- Allowed tools, data domains, autonomy level, model policy.
- Prompt/version, evaluation status, cost budget, enabled flag.
- Approval policy ID, audit level, kill-switch state.

### Lifecycle
1. **Draft**: defined by admin; no runtime access.
2. **Reviewed**: security/policy review, tool scope approved.
3. **Evaluated**: offline tests pass (quality/safety/cost).
4. **Staged**: limited environment/users.
5. **Active**: policy-bound execution.
6. **Suspended/Retired**: disabled; history retained.

## 5. Model/Provider Abstraction

- **Model Gateway** provides one internal interface: `generate()`, `embed()`, `rank()` (as needed), with provider adapters.
- Policy controls: allowed providers/models, data residency, max tokens/cost, timeout, fallback model.
- No provider secrets in prompts/logs/client.
- Requests include purpose, data classification, and redaction profile.
- Provider outage => fallback to approved model or fail closed.

## 6. Task Planning and Execution

- Planner produces structured plan: goal, inputs, tools, risk level, required approvals, expected outputs.
- Executor runs step-by-step with immutable run log.
- Every tool call validated against schema and policy before execution.
- High-risk steps become approval requests; execution pauses until approved/denied.
- Idempotency key required for side-effecting tools.

## 7. Tool Permissions

| Tool class | Examples | Default level | Controls |
|---|---|---|---|
| Read tools | list products, get audit summary | L0+ | RBAC scope, data minimization |
| Draft tools | create draft report/note | L1+ | no external side effects |
| Internal mutation | create incident draft, run safe check | L2/L3 policy | approval/idempotency/audit |
| External mutation | webhook, email, third-party API | L2 only (default) | explicit approval, allowlist, secrets ref |
| Security/admin | role change, session revoke, settings | L2 human-approved only | privileged actor + MFA + audit |
| Destructive | delete/archive/restore/cleanup | L2 human-approved only | backup/impact check |

## 8. Agent-to-Agent Communication

- No hidden agent-to-agent channels.
- Messages go through orchestrator with typed envelopes: sender, recipient, task ID, purpose, scope, payload, citations.
- Shared blackboard is append-only per run; sensitive fields redacted.
- Delegation cannot exceed delegator permissions or autonomy level.
- L4 workflows require explicit workflow policy listing allowed agents and handoffs.

## 9. Context and Memory Management

- **Session context:** ephemeral per run; contains minimal task data.
- **Working memory:** run-scoped state store; expires after retention window.
- **Long-term memory:** only approved summaries/facts with owner, source, timestamp, classification.
- **No secret memory:** secrets, tokens, raw MFA secrets, private keys never stored in memory.
- **PII handling:** redaction before model call where possible; data classification tags.

## 10. RAG Architecture

```mermaid
flowchart LR
  SRC[Approved Sources\nProducts/Docs/Audit Summaries/Runbooks] --> ETL[Ingest + Redact + Chunk]
  ETL --> EMB[Embedding Service]
  EMB --> VEC[(Vector Index)]
  ETL --> KW[(Keyword Index)]
  Q[Agent Query] --> RET[Hybrid Retriever]
  VEC --> RET
  KW --> RET
  RET --> RERANK[Rank + Policy Filter]
  RERANK --> CTX[Cited Context Pack]
  CTX --> LLM[Model Gateway]
```

Rules:
- Only approved internal sources; no public internet by default.
- Every retrieved chunk carries source ID, permission scope, timestamp.
- Responses for decisions must include citations/source IDs.
- Access control applied before retrieval results reach model.

## 11. Observability, Evaluation, and Cost Controls

- **Tracing:** request/run/step/tool/model spans with correlation IDs.
- **Metrics:** latency, success/failure, tool errors, approval wait time, token/cost usage, hallucination/safety flags.
- **Eval suite:** golden tasks per directorate, safety tests, prompt-injection tests, RBAC leakage tests.
- **Cost controls:** per-agent/run/day budgets, token ceilings, rate limits, provider routing by cost tier.
- **Quality gates:** no promotion to Active without eval pass and owner approval.

## 12. Failure Recovery

- Model timeout/error: retry bounded, fallback model, or fail closed.
- Tool failure: compensate/rollback where possible; mark run failed.
- Queue/worker crash: idempotent resume from persisted run step.
- Policy denial: record denial and safe stop.
- Kill switch: global and per-agent disable; stops new runs immediately.

## 13. Human-in-the-Loop (HITL)

Approval required for:
- security/identity/permission changes;
- destructive data actions;
- financial/procurement actions;
- external communications/integrations;
- production infrastructure changes;
- policy/rule/autonomy-level changes.

Approval record must include: requester (human/agent), action, scope, risk, diff/preview, approver, timestamp, result.

## 14. Security Controls

- Prompt-injection defenses: tool allowlists, instruction hierarchy, untrusted-data labeling, output schema validation.
- Data exfiltration controls: no arbitrary URLs/tools; egress allowlist.
- Secret isolation: secrets only via secret manager references; never model-visible.
- Tenant/domain isolation: agent scope limited to directorate/product/environment.
- Audit: all model calls/tool calls/approvals/denials logged.
