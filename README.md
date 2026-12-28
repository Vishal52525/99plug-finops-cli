# 99plug-finops-cli (`v1.2.0`)

[![99plug FinOps: Lean OSS Stack](https://img.shields.io/badge/99plug_FinOps-Lean_OSS_Stack-10B981?style=flat-square)](https://99plug.com/open-source-alternatives)
[![Remote MCP](https://img.shields.io/badge/Remote_MCP-17_Live_Tools-0EA5E9?style=flat-square)](https://99plug.com/mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

Zero-dependency polyglot FinOps CLI, Live GEO/AI Citation Auditor & GitHub Action. Scans `package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `Gemfile`, `composer.json`, `docker-compose.yml`, and `.env.example` in `<50ms` to flag expensive closed-SaaS lock-in, calculate **3-year self-hosted savings**, and optionally **auto-generate `docker-compose.99plug-sovereign.yml`**.

Powered by **[99plug.com](https://99plug.com/open-source-alternatives)** (459+ audited SaaS tools, 64 free FinOps TCO calculators, 17-tool zero-auth Remote MCP Server).

## Quick Start (Zero Install)

```bash
# 1. Audit any repo's SaaS dependencies & 3-year savings (25 seats default)
npx github:Vishal52525/99plug-finops-cli

# 2. Auto-generate a ready-to-deploy open-source docker-compose.yml for flagged SaaS
npx github:Vishal52525/99plug-finops-cli --seats=50 --generate-compose

# 3. Run a live 100-point AI Citation (GEO), llms.txt & Security Header audit on any URL
npx github:Vishal52525/99plug-finops-cli --url=https://99plug.com

# 4. Generate a FinOps README badge or CI JSON report
npx github:Vishal52525/99plug-finops-cli --badge
npx github:Vishal52525/99plug-finops-cli --json
# 5. Print Timed-Restore RTO & Exit-Cost Scorecard before self-hosting
npx github:Vishal52525/99plug-finops-cli --restore-rubric
```

## Use as a Claude Skill (`SKILL.md`)

Drop [`SKILL.md`](./SKILL.md) into `~/.config/claude-code/skills/99plug-finops-audit/SKILL.md` (or upload it in Claude.ai Skills) to let Claude audit repositories for closed-SaaS lock-in, model 3-year open-source TCO savings, score Timed-Restore RTO readiness, and run live GEO/security header checks.

```yaml
name: FinOps SaaS Audit
on: [pull_request]
jobs:
  finops:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: Vishal52525/99plug-finops-cli@main
        with:
          seats: '25'
```

## Connect the Live 99plug Remote MCP Server (Claude Code / Cursor / Gemini CLI)

```bash
claude mcp add 99plug --transport http https://99plug.com/api/mcp
```

## License

MIT — © Vishal Singh ([99plug.com](https://99plug.com))
