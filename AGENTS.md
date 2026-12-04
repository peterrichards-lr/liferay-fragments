# Liferay Fragments — Agent Context & Skill Router

## Project Identity

- **Name**: Liferay Page & Form Fragments
- **Technology Stack**: HTML, CSS, Vanilla JavaScript (ES6+), FreeMarker (`.ftl`), JSON (`configuration.json`, `collection.json`)
- **Package / Target**: Liferay DXP (2026.Q1+, 2025.Q3+, legacy)
- **Documentation**: [`docs/`](./docs/)

---

## Conventions & Guardrails (Skill Router)

All operational rules live in dedicated skill modules under [`.agents/skills/`](./.agents/skills/).
When beginning any task, read the corresponding `SKILL.md` before taking action:

| Skill                            | Activate when…                                                                                                                       | Path                                                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| **Fragment Development**         | Creating, structuring, and mapping properties for page & form fragments                                                              | [`.agents/skills/liferay-fragment-development/SKILL.md`](./.agents/skills/liferay-fragment-development/SKILL.md)       |
| **Fragment Developer Workflows** | Auditing an existing fragment, deprecating one, or working the verification gate; also guest access, permissions and object batching | [`.agents/skills/liferay-fragment-developer/SKILL.md`](./.agents/skills/liferay-fragment-developer/SKILL.md)           |
| **Form Fragment Developer**      | Building form fragments — form field APIs, lifecycle, object integration, UI standards                                               | [`.agents/skills/liferay-form-fragment-developer/SKILL.md`](./.agents/skills/liferay-form-fragment-developer/SKILL.md) |
| **Fragment Quality Gate**        | Creating, modifying, or committing any fragment (localization, themes, docs)                                                         | [`.agents/skills/fragment-quality-gate/SKILL.md`](./.agents/skills/fragment-quality-gate/SKILL.md)                     |
| **Fragment Linting**             | Running and satisfying the fragment linter (`npm run lint`)                                                                          | [`.agents/skills/liferay-fragment-linting/SKILL.md`](./.agents/skills/liferay-fragment-linting/SKILL.md)               |
| **Backward-Compat Build**        | Packaging fragment ZIP collections across Liferay versions (3-target build)                                                          | [`.agents/skills/backward-compat-build/SKILL.md`](./.agents/skills/backward-compat-build/SKILL.md)                     |
| **Compat Transform**             | Extending build-time configuration compatibility transforms using `jq`                                                               | [`.agents/skills/liferay-compat-transform/SKILL.md`](./.agents/skills/liferay-compat-transform/SKILL.md)               |
| **E2E Verification**             | Running Playwright E2E tests, verifying rendering, or checking results                                                               | [`.agents/skills/e2e-verification/SKILL.md`](./.agents/skills/e2e-verification/SKILL.md)                               |
| **E2E Bootstrap**                | Zipping, seeding, and bootstrapping fragments and mock data for E2E                                                                  | [`.agents/skills/fragment-e2e-bootstrap/SKILL.md`](./.agents/skills/fragment-e2e-bootstrap/SKILL.md)                   |
| **Screenshot Creation**          | Capturing, verifying, and committing fragment screenshots                                                                            | [`.agents/skills/fragment-screenshot-creation/SKILL.md`](./.agents/skills/fragment-screenshot-creation/SKILL.md)       |
| **Visual Gallery**               | Updating responsive fragment visual gallery markdown                                                                                 | [`.agents/skills/liferay-visual-gallery/SKILL.md`](./.agents/skills/liferay-visual-gallery/SKILL.md)                   |
| **Fragment Orchestrator**        | Multi-phase fragment lifecycle routing                                                                                               | [`.agents/skills/fragment-orchestrator/SKILL.md`](./.agents/skills/fragment-orchestrator/SKILL.md)                     |
| **GitHub Workflow**              | Creating branches, PRs, auto-merge, or running `git` / `gh` CLI commands                                                             | [`.agents/skills/github-workflow/SKILL.md`](./.agents/skills/github-workflow/SKILL.md)                                 |
| **Issue Tracking**               | Planning work, creating/closing GitHub issues with `gh-issue-sync.cjs`                                                               | [`.agents/skills/issue-tracking/SKILL.md`](./.agents/skills/issue-tracking/SKILL.md)                                   |
| **Documentation Maintenance**    | Reviewing docs, keeping guides in sync, and updating timestamp footers                                                               | [`.agents/skills/docs-maintenance/SKILL.md`](./.agents/skills/docs-maintenance/SKILL.md)                               |
| **Sequential Workflows**         | Executing ordered multi-phase tasks (scaffold → lint → build → test → doc)                                                           | [`.agents/skills/sequential-workflows/SKILL.md`](./.agents/skills/sequential-workflows/SKILL.md)                       |
| **Multi-Agent Collaboration**    | Coordinating concurrent or hierarchical subagents                                                                                    | [`.agents/skills/multi-agent-collaboration/SKILL.md`](./.agents/skills/multi-agent-collaboration/SKILL.md)             |
| **Tech Debt**                    | Spotting and recording code smells, duplication, or over-complexity                                                                  | [`.agents/skills/tech-debt/SKILL.md`](./.agents/skills/tech-debt/SKILL.md)                                             |
| **No Assumptions**               | Always active — verifying code and configuration before answering                                                                    | [`.agents/skills/no-assumptions/SKILL.md`](./.agents/skills/no-assumptions/SKILL.md)                                   |

---

## Global Rules

> [!CAUTION]
> **No Assumptions (Anti-Hallucination Rule) — Always Active**
> Before making any technical statement about how code, a file, an API, or a configuration behaves, execute `view_file`, `grep_search`, or `run_command` to inspect the source. Do not formulate answers on assumption.

- **Mandatory Documentation Timestamps**: Every `.md` file created or modified must end with:
  ```markdown
  <!-- markdownlint-disable MD049 -->

  ---

  _Last Updated: YYYY-MM-DD_ | _Last Reviewed: YYYY-MM-DD_
  ```
- **DRY & Tech-Debt Recording**: Check for existing utilities before writing new helpers. If technical debt is identified, log it via the issue tracking workflow.

---

## Current Work State (Session Context)

- **Platform Target**: Liferay DXP `2026.q1` (latest update). LPD-91054 (Global auto-deploy silently dropped fragment sets) is fixed in `2026.Q1.12` and `2026.Q3.0`. Hosted E2E runs pass on both `2026.q1.12-lts` and `2026.q1.15-lts` (114 of 114 tests, 2026-12-04). An earlier run on `2026.q1.15-lts` registered no collections, but the cause was file permissions in the runner (fixed in `test-runner.sh`), not Liferay. If collections appear under Global but not Guest or the test site, compare LPP-65105.
- **E2E Runner**: CI E2E runs on GitHub-hosted runners with local LDM (`e2e-hosted.yml`). The EC2 nodes (`aws-1`, `aws-2`) are being retired; do not wake them or target them for new work. `e2e.yml` (EC2) remains for manual use only until retirement is complete.
- **E2E Scope**: The E2E suite tests curated core fragments only, as listed in [`core-fragments.json`](./core-fragments.json). It runs monthly and on demand. Fragments in [`deprecated/`](./deprecated/README.md) are never built, linted, tested or edited.
- **Active Session Scratchpad**: Transient, in-flight work state is maintained in `.agent-state.md` (gitignored).
  - **On Start / Resume**: Read `.agent-state.md` for the active objective, in-flight sub-steps, and blocker notes.
  - **Mid-Task Handoff**: Update `.agent-state.md` before pausing or switching AI providers.
  - **On Completion**: Reset `.agent-state.md` to `IDLE` once the PR is merged.

<!-- markdownlint-disable MD049 -->

---

_Last Updated: 2026-12-03_ | _Last Reviewed: 2026-12-03_
