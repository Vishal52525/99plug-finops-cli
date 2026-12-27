# 99plug-finops-cli

Zero-dependency CLI & GitHub Action that scans any repository (`package.json`, `requirements.txt`, `pyproject.toml`, `docker-compose.yml`) in `<50ms`, detects proprietary SaaS SDK lock-in (`HubSpot`, `Intercom`, `Datadog`, `SendGrid`, `Mixpanel`, `Amplitude`, `Pinecone`, `Auth0`, `Clerk`, `Algolia`, `LaunchDarkly`, `Segment`, `Sentry`, `Contentful`, `Zendesk`, `Zapier`), and calculates exact **3-year open-source self-hosted savings**.

Powered by **[99plug.com](https://99plug.com/open-source-alternatives)** (459+ audited SaaS tools, 64 free FinOps TCO calculators, 17-tool zero-auth Remote MCP Server).

## Quick Start (Zero Install)

```bash
# Run directly against the current repository (default: 25 seats)
npx github:Vishal52525/99plug-finops-cli

# Model 50 seats or output JSON for CI pipelines
npx github:Vishal52525/99plug-finops-cli --seats=50
npx github:Vishal52525/99plug-finops-cli --json
```

## Use as a GitHub Action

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

## Connect the Live 99plug Remote MCP Server (17 Tools)

```bash
claude mcp add 99plug --transport http https://99plug.com/api/mcp
```

## License

MIT — © Vishal Singh ([99plug.com](https://99plug.com))
