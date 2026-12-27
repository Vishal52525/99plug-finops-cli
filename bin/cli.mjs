#!/usr/bin/env node
import { readFileSync, existsSync, writeFileSync, appendFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SAAS_RULES = [
  { pkg: /@hubspot\/|hubspot|HUBSPOT_API_KEY/i, saas: 'HubSpot CRM / Marketing', monthly25Seats: 1600, oss: 'Twenty CRM', ossMonthly: 20, license: 'GPL-3.0', docker: { svc: 'twenty', image: 'twentycrm/twenty:latest', port: '3000:3000' } },
  { pkg: /intercom|INTERCOM_/i, saas: 'Intercom', monthly25Seats: 1475, oss: 'Chatwoot', ossMonthly: 20, license: 'MIT', docker: { svc: 'chatwoot', image: 'chatwoot/chatwoot:latest', port: '3001:3000' } },
  { pkg: /dd-trace|datadog|@datadog\/|DD_API_KEY/i, saas: 'Datadog APM & Logs', monthly25Seats: 1200, oss: 'SigNoz (OpenTelemetry)', ossMonthly: 35, license: 'MIT / Apache-2.0', docker: { svc: 'signoz', image: 'signoz/signoz:latest', port: '3301:3301' } },
  { pkg: /@sendgrid\/|sendgrid|SENDGRID_API_KEY/i, saas: 'Twilio SendGrid', monthly25Seats: 299, oss: 'Listmonk', ossMonthly: 10, license: 'AGPL-3.0', docker: { svc: 'listmonk', image: 'listmonk/listmonk:latest', port: '9000:9000' } },
  { pkg: /mailchimp|MAILCHIMP_/i, saas: 'Mailchimp Standard/Pro', monthly25Seats: 350, oss: 'Listmonk', ossMonthly: 10, license: 'AGPL-3.0', docker: { svc: 'listmonk', image: 'listmonk/listmonk:latest', port: '9000:9000' } },
  { pkg: /mixpanel|MIXPANEL_/i, saas: 'Mixpanel Growth', monthly25Seats: 833, oss: 'Umami / PostHog', ossMonthly: 15, license: 'MIT', docker: { svc: 'umami', image: 'ghcr.io/umami-software/umami:postgresql-latest', port: '3002:3000' } },
  { pkg: /@amplitude\/|amplitude|AMPLITUDE_/i, saas: 'Amplitude Plus/Growth', monthly25Seats: 995, oss: 'Umami / PostHog', ossMonthly: 15, license: 'MIT', docker: { svc: 'umami', image: 'ghcr.io/umami-software/umami:postgresql-latest', port: '3002:3000' } },
  { pkg: /@pinecone-database\/|pinecone|PINECONE_API_KEY/i, saas: 'Pinecone Vector DB', monthly25Seats: 450, oss: 'Qdrant / pgvector', ossMonthly: 15, license: 'Apache-2.0', docker: { svc: 'qdrant', image: 'qdrant/qdrant:latest', port: '6333:6333' } },
  { pkg: /auth0|@auth0\/|AUTH0_/i, saas: 'Auth0 B2B Essential/Pro', monthly25Seats: 800, oss: 'Better Auth / Keycloak', ossMonthly: 15, license: 'MIT / Apache-2.0', docker: { svc: 'keycloak', image: 'quay.io/keycloak/keycloak:latest', port: '8080:8080' } },
  { pkg: /@clerk\/|CLERK_SECRET_KEY/i, saas: 'Clerk Pro + MAU Overages', monthly25Seats: 250, oss: 'Better Auth', ossMonthly: 0, license: 'MIT', docker: null },
  { pkg: /algoliasearch|@algolia\/|ALGOLIA_/i, saas: 'Algolia Grow / Elevate', monthly25Seats: 500, oss: 'Typesense / Meilisearch', ossMonthly: 15, license: 'GPL-3.0 / MIT', docker: { svc: 'meilisearch', image: 'getmeili/meilisearch:latest', port: '7700:7700' } },
  { pkg: /launchdarkly|LAUNCHDARKLY_/i, saas: 'LaunchDarkly Pro', monthly25Seats: 500, oss: 'Flagsmith', ossMonthly: 15, license: 'BSD-3-Clause', docker: { svc: 'flagsmith', image: 'flagsmith/flagsmith:latest', port: '8000:8000' } },
  { pkg: /@segment\/|analytics-node|SEGMENT_WRITE_KEY/i, saas: 'Twilio Segment CDP', monthly25Seats: 1200, oss: 'RudderStack OSS', ossMonthly: 25, license: 'AGPL-3.0', docker: { svc: 'rudderstack', image: 'rudderlabs/rudder-server:latest', port: '8081:8080' } },
  { pkg: /@sentry\/|SENTRY_DSN/i, saas: 'Sentry Business', monthly25Seats: 450, oss: 'GlitchTip', ossMonthly: 15, license: 'MIT', docker: { svc: 'glitchtip', image: 'glitchtip/glitchtip:latest', port: '8082:8000' } },
  { pkg: /contentful|CONTENTFUL_/i, saas: 'Contentful Team', monthly25Seats: 300, oss: 'Directus / Payload CMS', ossMonthly: 15, license: 'MIT', docker: { svc: 'directus', image: 'directus/directus:latest', port: '8055:8055' } },
  { pkg: /zendesk|node-zendesk|ZENDESK_/i, saas: 'Zendesk Suite Growth', monthly25Seats: 2225, oss: 'Chatwoot / Zammad', ossMonthly: 20, license: 'MIT / AGPL', docker: { svc: 'chatwoot', image: 'chatwoot/chatwoot:latest', port: '3001:3000' } },
  { pkg: /zapier-platform|ZAPIER_/i, saas: 'Zapier Team / Company', monthly25Seats: 599, oss: 'n8n Self-Hosted', ossMonthly: 10, license: 'Sustainable Use', docker: { svc: 'n8n', image: 'docker.n8n.io/n8nio/n8n:latest', port: '5678:5678' } },
  { pkg: /calendly|CALENDLY_/i, saas: 'Calendly Teams', monthly25Seats: 400, oss: 'Cal.com Self-Hosted', ossMonthly: 12, license: 'AGPL-3.0', docker: { svc: 'calcom', image: 'calcom/cal.com:latest', port: '3003:3000' } },
  { pkg: /typeform|TYPEFORM_/i, saas: 'Typeform Business', monthly25Seats: 199, oss: 'Formbricks', ossMonthly: 10, license: 'AGPL-3.0', docker: { svc: 'formbricks', image: 'ghcr.io/formbricks/formbricks:latest', port: '3004:3000' } },
  { pkg: /@aws-sdk\/client-s3|aws-sdk|AWS_SECRET_ACCESS_KEY/i, saas: 'AWS S3 + NAT Egress Tax', monthly25Seats: 380, oss: 'Cloudflare R2 ($0 Egress) / MinIO', ossMonthly: 15, license: 'Zero-Egress / AGPL', docker: { svc: 'minio', image: 'minio/minio:latest', port: '9001:9001' } },
  { pkg: /postmark|POSTMARK_/i, saas: 'Postmark Transactional', monthly25Seats: 115, oss: 'Postal / Amazon SES', ossMonthly: 10, license: 'MIT', docker: null },
  { pkg: /@neondatabase\/|NEON_DATABASE_URL/i, saas: 'Serverless Postgres CU Quota', monthly25Seats: 69, oss: 'Self-Hosted PostgreSQL 16 / MariaDB', ossMonthly: 0, license: 'PostgreSQL / GPL-2.0', docker: { svc: 'postgres', image: 'postgres:16-alpine', port: '5432:5432' } },
];

const args = process.argv.slice(2);
const helpMode = args.includes('--help') || args.includes('-h');
if (helpMode) {
  console.log(`99plug-finops-cli v1.2.0 — Zero-Dependency SaaS FinOps, Timed-Restore & GEO Auditor

Usage:
  npx github:Vishal52525/99plug-finops-cli [dir] [options]

Options:
  --seats=25            Model team seat count for 3-year SaaS TCO (default: 25)
  --generate-compose    Write ready-to-deploy docker-compose.99plug-sovereign.yml for flagged SaaS
  --restore-rubric      Print Timed-Restore RTO & Manual-Step Exit-Cost Scorecard (restore_rto_minutes)
  --url=https://site    Run a live 100-point AI Citation (GEO), llms.txt & Security Header audit
  --badge               Print a copy-paste Markdown FinOps status badge for your README
  --json                Output machine-readable JSON for CI/CD pipelines
  --ci                  Append Markdown report directly to $GITHUB_STEP_SUMMARY`);
  process.exit(0);
}

const urlArg = args.find((a) => a.startsWith('--url='));
const jsonMode = args.includes('--json');
const ciMode = args.includes('--ci');
const badgeMode = args.includes('--badge');
const genCompose = args.includes('--generate-compose');
const restoreRubric = args.includes('--restore-rubric');
const seatsArg = args.find((a) => a.startsWith('--seats='));
const seats = Math.max(1, Number(seatsArg ? seatsArg.split('=')[1] : 25) || 25);

if (restoreRubric) {
  const rubric = {
    version: '1.2.0',
    rubric: '99plug Timed-Restore Self-Hosting Exit-Cost Gate',
    metrics: [
      { metric: 'restore_rto_minutes', target: '<= 15 min', meaning: 'Cold volume + encrypted DB restore to healthy HTTP 200' },
      { metric: 'manual_steps_count', target: '0', meaning: 'Non-automated secret rotations, DNS edits, or SSH commands required' },
      { metric: 'exit_cost_grade', target: 'A', meaning: 'A: <=15m & 0 manual steps | B: <=60m & <=2 steps | C: >60m or >2 manual steps' },
    ],
    interactiveStackBuilder: 'https://99plug.com/agency-box',
    competitiveGeoTracker: 'https://99plug.com/open-geo',
  };
  if (jsonMode) {
    console.log(JSON.stringify(rubric, null, 2));
  } else {
    console.log('\n## 99plug Timed-Restore & Exit-Cost Audit Rubric (v1.2.0)\n');
    console.log('| Metric | Target | Operational Meaning |');
    console.log('| :--- | :--- | :--- |');
    for (const m of rubric.metrics) {
      console.log(`| \`${m.metric}\` | **${m.target}** | ${m.meaning} |`);
    }
    console.log('\nTurnkey Docker + RTO Scripts: https://99plug.com/agency-box | Open-GEO Tracker: https://99plug.com/open-geo');
  }
  process.exit(0);
}

async function runLiveGeoAudit(rawUrl) {
  const normalized = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  const u = new URL(normalized);
  const origin = u.origin;
  const out = {
    url: normalized,
    http: 0,
    headers: { hsts: false, csp: false, xFrameOptions: false, xContentTypeOptions: false },
    aiDiscovery: { robotsTxt: false, aiBotsAllowed: true, llmsTxt: false, jsonLdBlocks: 0 },
    score: 0,
    recommendations: [],
  };
  const r = await fetch(normalized, { signal: AbortSignal.timeout(10000), headers: { 'user-agent': '99plug-finops-cli/1.1' } });
  out.http = r.status;
  out.headers.hsts = Boolean(r.headers.get('strict-transport-security'));
  out.headers.csp = Boolean(r.headers.get('content-security-policy'));
  out.headers.xFrameOptions = Boolean(r.headers.get('x-frame-options'));
  out.headers.xContentTypeOptions = Boolean(r.headers.get('x-content-type-options'));
  const html = await r.text();
  out.aiDiscovery.jsonLdBlocks = (html.match(/application\/ld\+json/gi) || []).length;

  try {
    const rob = await fetch(`${origin}/robots.txt`, { signal: AbortSignal.timeout(5000) });
    if (rob.ok) {
      out.aiDiscovery.robotsTxt = true;
      const txt = await rob.text();
      if (/User-agent:\s*(GPTBot|ClaudeBot|PerplexityBot)[\s\S]{0,80}Disallow:\s*\//i.test(txt)) {
        out.aiDiscovery.aiBotsAllowed = false;
      }
    }
  } catch {}
  try {
    const llms = await fetch(`${origin}/llms.txt`, { signal: AbortSignal.timeout(5000) });
    out.aiDiscovery.llmsTxt = llms.ok && (await llms.text()).trim().length > 40;
  } catch {}

  let score = 0;
  if (out.http >= 200 && out.http < 400) score += 20;
  if (out.headers.hsts) score += 10; else out.recommendations.push('Add Strict-Transport-Security (HSTS) header');
  if (out.headers.csp) score += 10; else out.recommendations.push('Add Content-Security-Policy (CSP) header');
  if (out.headers.xFrameOptions) score += 5; else out.recommendations.push('Add X-Frame-Options: DENY/SAMEORIGIN');
  if (out.headers.xContentTypeOptions) score += 5; else out.recommendations.push('Add X-Content-Type-Options: nosniff');
  if (out.aiDiscovery.robotsTxt) score += 10; else out.recommendations.push('Publish /robots.txt explicitly welcoming GPTBot, ClaudeBot & PerplexityBot');
  if (out.aiDiscovery.aiBotsAllowed) score += 10; else out.recommendations.push('Unblock AI search crawlers in /robots.txt');
  if (out.aiDiscovery.jsonLdBlocks > 0) score += 15; else out.recommendations.push('Add Schema.org JSON-LD (Organization + SoftwareApplication/FAQPage)');
  if (out.aiDiscovery.llmsTxt) score += 15; else out.recommendations.push('Publish /llms.txt (free generator: https://99plug.com/llms-txt-generator)');
  out.score = score;

  if (jsonMode) {
    console.log(JSON.stringify(out, null, 2));
  } else {
    console.log(`\n## 99plug Live GEO & Security Audit: ${normalized}`);
    console.log(`- **Overall Score:** **${out.score}/100** (HTTP ${out.http})`);
    console.log(`- **Security Headers:** HSTS=${out.headers.hsts ? 'PASS' : 'MISS'} | CSP=${out.headers.csp ? 'PASS' : 'MISS'} | XFO=${out.headers.xFrameOptions ? 'PASS' : 'MISS'} | XCTO=${out.headers.xContentTypeOptions ? 'PASS' : 'MISS'}`);
    console.log(`- **AI Citation Readiness:** robots.txt=${out.aiDiscovery.robotsTxt ? 'PASS' : 'MISS'} | AI Bots=${out.aiDiscovery.aiBotsAllowed ? 'OPEN' : 'BLOCKED'} | llms.txt=${out.aiDiscovery.llmsTxt ? 'PASS' : 'MISS'} | JSON-LD=${out.aiDiscovery.jsonLdBlocks}`);
    if (out.recommendations.length) {
      console.log('\n**Top Fixes:**');
      out.recommendations.forEach((rec, i) => console.log(`${i + 1}. ${rec}`));
    }
    console.log('\nFull web audit & shareable scorecard: https://99plug.com/plug');
  }
}

if (urlArg) {
  await runLiveGeoAudit(urlArg.slice('--url='.length));
  process.exit(0);
}

const targetDir = resolve(args.find((a) => !a.startsWith('-')) || process.cwd());
const scaleFactor = seats / 25;
const detectedDeps = new Set();
const scannedFiles = [];

const pkgFile = join(targetDir, 'package.json');
if (existsSync(pkgFile)) {
  scannedFiles.push('package.json');
  try {
    const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'));
    for (const key of ['dependencies', 'devDependencies', 'optionalDependencies']) {
      if (pkg[key] && typeof pkg[key] === 'object') {
        for (const dep of Object.keys(pkg[key])) detectedDeps.add(dep);
      }
    }
  } catch {}
}

for (const fname of ['requirements.txt', 'pyproject.toml', 'docker-compose.yml', '.env.example', 'go.mod', 'Cargo.toml', 'Gemfile', 'composer.json']) {
  const full = join(targetDir, fname);
  if (!existsSync(full)) continue;
  scannedFiles.push(fname);
  try {
    const txt = readFileSync(full, 'utf8');
    for (const line of txt.split(/\r?\n/)) {
      const clean = line.trim();
      if (clean && !clean.startsWith('#')) detectedDeps.add(clean.slice(0, 120));
    }
  } catch {}
}

const findings = [];
const seenSaas = new Set();
const dockerServices = new Map();

for (const dep of detectedDeps) {
  for (const rule of SAAS_RULES) {
    if (rule.pkg.test(dep) && !seenSaas.has(rule.saas)) {
      seenSaas.add(rule.saas);
      const saasMo = Math.round(rule.monthly25Seats * scaleFactor);
      const ossMo = rule.ossMonthly;
      const savings3yr = Math.max(0, (saasMo - ossMo) * 36);
      findings.push({
        matchedDependency: dep.split('=')[0].trim(),
        paidSaas: rule.saas,
        estimatedMonthlyUsd: saasMo,
        openSourceSwap: rule.oss,
        selfHostedMonthlyUsd: ossMo,
        license: rule.license,
        threeYearSavingsUsd: savings3yr,
        benchmarkUrl: 'https://99plug.com/open-source-alternatives',
      });
      if (rule.docker && !dockerServices.has(rule.docker.svc)) {
        dockerServices.set(rule.docker.svc, rule.docker);
      }
    }
  }
}

const totalSaasMo = findings.reduce((s, f) => s + f.estimatedMonthlyUsd, 0);
const totalOssMo = findings.reduce((s, f) => s + f.selfHostedMonthlyUsd, 0);
const totalSavings3yr = findings.reduce((s, f) => s + f.threeYearSavingsUsd, 0);

let composeFileWritten = null;
if (genCompose && dockerServices.size > 0) {
  const svcBlocks = Array.from(dockerServices.values()).map(
    (d) => `  ${d.svc}:\n    image: ${d.image}\n    restart: unless-stopped\n    ports:\n      - "${d.port}"`
  );
  const yaml = `# Generated by 99plug-finops-cli v1.1.0 (https://99plug.com/open-source-alternatives)\nservices:\n${svcBlocks.join('\n\n')}\n`;
  composeFileWritten = join(targetDir, 'docker-compose.99plug-sovereign.yml');
  writeFileSync(composeFileWritten, yaml, 'utf8');
}

const badgeMarkdown =
  findings.length === 0
    ? '[![99plug FinOps: Lean OSS Stack](https://img.shields.io/badge/99plug_FinOps-Lean_OSS_Stack-10B981?style=flat-square)](https://99plug.com/open-source-alternatives)'
    : `[![99plug FinOps: $${totalSavings3yr.toLocaleString()} 3yr Savings Ready](https://img.shields.io/badge/99plug_FinOps-Save_%24${totalSavings3yr.toLocaleString()}_3yr-0EA5E9?style=flat-square)](https://99plug.com/open-source-alternatives)`;

const report = {
  tool: '99plug-finops-cli',
  version: '1.1.0',
  directory: targetDir,
  scannedFiles,
  seatsModeled: seats,
  scannedEntries: detectedDeps.size,
  paidSaasDetected: findings.length,
  estimatedSaasMonthlyUsd: totalSaasMo,
  estimatedSelfHostedMonthlyUsd: totalOssMo,
  projectedThreeYearSavingsUsd: totalSavings3yr,
  composeFileWritten,
  badgeMarkdown,
  remoteMcpEndpoint: 'https://99plug.com/api/mcp',
  findings,
};

if (jsonMode) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

const mdLines = [
  `## 99plug FinOps & Open-Source Swap Audit (${seats} seats)`,
  '',
  `- **Manifests Scanned:** ${scannedFiles.join(', ') || 'none'} (${detectedDeps.size} entries)`,
  `- **Closed-SaaS Dependencies Flagged:** ${findings.length}`,
  `- **Estimated Paid SaaS Spend:** $${totalSaasMo.toLocaleString()}/mo`,
  `- **Self-Hosted Open-Source Equivalent:** $${totalOssMo.toLocaleString()}/mo`,
  `- **Projected 3-Year Savings:** **$${totalSavings3yr.toLocaleString()}**`,
  '',
];

if (findings.length > 0) {
  mdLines.push('| Dependency / Env | Paid SaaS | Est./mo | Open-Source Swap | License | 3-Yr Savings |');
  mdLines.push('| :--- | :--- | ---: | :--- | :--- | ---: |');
  for (const f of findings) {
    mdLines.push(
      `| \`${f.matchedDependency}\` | ${f.paidSaas} | $${f.estimatedMonthlyUsd} | ${f.openSourceSwap} ($${f.selfHostedMonthlyUsd}/mo) | ${f.license} | **$${f.threeYearSavingsUsd.toLocaleString()}** |`
    );
  }
} else {
  mdLines.push('Zero closed-SaaS lock-in SDKs detected — sovereign open-source stack!');
}

if (composeFileWritten) {
  mdLines.push('', `Generated ready-to-deploy Docker Compose blueprint: \`${composeFileWritten}\``);
}
if (badgeMode) {
  mdLines.push('', '### README Badge', '```markdown', badgeMarkdown, '```');
}

mdLines.push('', 'Connect live 17-tool Remote MCP (`claude mcp add 99plug --transport http https://99plug.com/api/mcp`) · https://99plug.com/open-source-alternatives');

console.log(mdLines.join('\n'));
if (ciMode && process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, mdLines.join('\n') + '\n');
}
