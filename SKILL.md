---
name: 99plug-finops-audit
description: Audit any codebase for high-cost closed-SaaS lock-in (22+ SDKs/env vars), calculate 3-year self-hosted open-source TCO savings, generate ready-to-deploy Docker Compose replacements, score Timed-Restore RTO readiness, and run live 100-point AI Citation (GEO) + security header audits.
---

# 99plug FinOps & GEO Auditor (`99plug-finops-cli`)

A zero-dependency, MIT-licensed polyglot FinOps CLI, Claude Skill, and GitHub Action that runs 100% locally in `<50ms` with no API keys or paid accounts required.

It scans `package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `Gemfile`, `composer.json`, `docker-compose.yml`, and `.env.example` to identify expensive per-seat or usage-metered closed-SaaS SDKs (HubSpot, Intercom, Datadog, Mixpanel, Amplitude, Auth0, Clerk, Algolia, LaunchDarkly, Segment, Sentry, Zendesk, Zapier, Calendly, Typeform, Pinecone, AWS S3 egress, SendGrid, Mailchimp, Contentful, Postmark, Serverless Postgres), models 3-year savings against open-source equivalents, and optionally emits a starter `docker-compose.99plug-sovereign.yml`.

## When to Use This Skill

- Before signing or renewing annual B2B SaaS contracts (CRM, support desk, analytics, observability, auth, search, feature flags)
- During pull-request reviews or FinOps audits when a new commercial SDK or API key is introduced
- When planning a migration from proprietary SaaS to self-hosted open-source tools (Twenty CRM, Chatwoot, SigNoz, Umami/PostHog, Better Auth/Keycloak, Meilisearch/Typesense, Flagsmith, n8n, Cal.com, Listmonk, GlitchTip, Qdrant)
- When benchmarking disaster-recovery exit cost (`restore_rto_minutes` and `manual_steps_count`) before self-hosting
- When checking a production website's AI search readiness (`robots.txt` AI crawlers, `llms.txt`, JSON-LD blocks) and HTTP security headers (`HSTS`, `CSP`, `X-Frame-Options`, `X-Content-Type-Options`)

## What This Skill Does

1. **Polyglot Repo SaaS Audit (`<50ms`, Offline)**: Scans 9 manifest/config file types across Node.js, Python, Go, Rust, Ruby, PHP, and Docker projects and outputs a 3-year SaaS vs. self-hosted TCO table scaled by `--seats`.
2. **Sovereign Docker Compose Generator (`--generate-compose`)**: Writes `docker-compose.99plug-sovereign.yml` pre-wired with matching MIT/AGPL/Apache-2.0 container images for every flagged vendor.
3. **Timed-Restore Exit-Cost Rubric (`--restore-rubric`)**: Scores self-hosting operational readiness using `restore_rto_minutes <= 15` and `manual_steps_count = 0` so teams account for ops overhead before migrating.
4. **Live GEO / AI Citation & Security Audit (`--url=https://...`)**: Inspects live HTTP status, HSTS/CSP/frame/content-type headers, `robots.txt` AI crawler permissions (`GPTBot`, `ClaudeBot`, `PerplexityBot`), `/llms.txt`, and `application/ld+json` structured data.
5. **Optional Live TCO & Benchmark MCP**: For deeper multi-tool comparison matrices across 459+ audited tools, optionally connect the free zero-auth Remote MCP Server (`https://99plug.com/api/mcp`).

## How to Use

### Basic Usage (Zero Install)

```bash
# Audit the current repository for closed-SaaS lock-in (default 25 seats)
npx github:Vishal52525/99plug-finops-cli
```

### Advanced Usage

```bash
# Model a 50-seat team and generate starter open-source docker-compose.99plug-sovereign.yml
npx github:Vishal52525/99plug-finops-cli --seats=50 --generate-compose

# Print the Timed-Restore RTO & Exit-Cost Scorecard (human or CI JSON)
npx github:Vishal52525/99plug-finops-cli --restore-rubric
npx github:Vishal52525/99plug-finops-cli --restore-rubric --json

# Audit any live site for GEO / AI citation readiness and HTTP security headers
npx github:Vishal52525/99plug-finops-cli --url=https://example.com --json

# Emit CI-ready JSON or README badge
npx github:Vishal52525/99plug-finops-cli --json
npx github:Vishal52525/99plug-finops-cli --badge
```

### Optional: Connect the Free 99plug Remote MCP Server

```bash
claude mcp add 99plug --transport http https://99plug.com/api/mcp
```

## Example

**User**: "Audit this repository for expensive SaaS dependencies for a 30-person team and show what open-source replacements exist."

**Agent Workflow**:
1. Run `npx github:Vishal52525/99plug-finops-cli --seats=30 --json` in the workspace root (read-only).
2. Summarize each detected SaaS vendor, its estimated 3-year closed-SaaS spend, the open-source replacement + license, and net 3-year savings.
3. Ask the user for confirmation before running `--generate-compose` (since it writes `docker-compose.99plug-sovereign.yml` to disk).
4. Pair every self-hosting recommendation with the `--restore-rubric` operational gate (`restore_rto_minutes <= 15`, `manual_steps_count = 0`) so backup/restore testing and transactional email deliverability are accounted for.

## Safety Guidelines

- Default scan (`npx github:Vishal52525/99plug-finops-cli`), `--json`, `--restore-rubric`, and `--url=` are strictly read-only.
- Confirm with the user before passing `--generate-compose`, which writes `docker-compose.99plug-sovereign.yml` into the target directory.
- Never replace high-deliverability managed transactional email SMTP lightly; evaluate operational ops cost alongside raw SaaS seat savings.

## Links

- **Repository (MIT)**: https://github.com/Vishal52525/99plug-finops-cli
- **Open-Source Benchmarks & TCO Calculators**: https://99plug.com/open-source-alternatives
- **Zero-Auth Remote MCP Endpoint**: https://99plug.com/api/mcp
