#!/usr/bin/env node
import { readFileSync, existsSync, appendFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SAAS_RULES = [
  { pkg: /@hubspot\/|hubspot/i, saas: 'HubSpot CRM / Marketing', monthly25Seats: 1600, oss: 'Twenty CRM + Mautic', ossMonthly: 20, license: 'GPL-3.0 / AGPL', slug: 'twenty' },
  { pkg: /intercom/i, saas: 'Intercom', monthly25Seats: 1475, oss: 'Chatwoot', ossMonthly: 20, license: 'MIT', slug: 'chatwoot' },
  { pkg: /dd-trace|datadog|@datadog\//i, saas: 'Datadog APM & Logs', monthly25Seats: 1200, oss: 'SigNoz (OpenTelemetry)', ossMonthly: 35, license: 'MIT / Apache-2.0', slug: 'signoz' },
  { pkg: /@sendgrid\/|sendgrid/i, saas: 'Twilio SendGrid', monthly25Seats: 299, oss: 'Listmonk + Postal / Amazon SES', ossMonthly: 15, license: 'AGPL-3.0 / MIT', slug: 'listmonk' },
  { pkg: /mailchimp/i, saas: 'Mailchimp Standard/Pro', monthly25Seats: 350, oss: 'Listmonk', ossMonthly: 10, license: 'AGPL-3.0', slug: 'listmonk' },
  { pkg: /mixpanel/i, saas: 'Mixpanel Growth', monthly25Seats: 833, oss: 'PostHog / Umami', ossMonthly: 25, license: 'MIT', slug: 'posthog' },
  { pkg: /@amplitude\/|amplitude/i, saas: 'Amplitude Plus/Growth', monthly25Seats: 995, oss: 'PostHog / Plausible', ossMonthly: 25, license: 'MIT / AGPL', slug: 'posthog' },
  { pkg: /@pinecone-database\/|pinecone/i, saas: 'Pinecone Vector DB', monthly25Seats: 450, oss: 'PostgreSQL pgvector / Qdrant', ossMonthly: 20, license: 'PostgreSQL / Apache-2.0', slug: 'qdrant' },
  { pkg: /auth0|@auth0\//i, saas: 'Auth0 B2B Essential/Pro', monthly25Seats: 800, oss: 'Better Auth / Keycloak', ossMonthly: 15, license: 'MIT / Apache-2.0', slug: 'better-auth' },
  { pkg: /@clerk\//i, saas: 'Clerk Pro + MAU Overages', monthly25Seats: 250, oss: 'Better Auth', ossMonthly: 0, license: 'MIT', slug: 'better-auth' },
  { pkg: /algoliasearch|@algolia\//i, saas: 'Algolia Grow / Elevate', monthly25Seats: 500, oss: 'Meilisearch / Typesense', ossMonthly: 15, license: 'MIT / GPL-3.0', slug: 'typesense' },
  { pkg: /launchdarkly/i, saas: 'LaunchDarkly Pro', monthly25Seats: 500, oss: 'Flagsmith / GrowthBook', ossMonthly: 15, license: 'BSD-3 / MIT', slug: 'flagsmith' },
  { pkg: /@segment\/|analytics-node/i, saas: 'Twilio Segment CDP', monthly25Seats: 1200, oss: 'RudderStack Open Source', ossMonthly: 30, license: 'AGPL-3.0', slug: 'rudderstack' },
  { pkg: /@sentry\//i, saas: 'Sentry Business', monthly25Seats: 450, oss: 'GlitchTip / Self-Hosted Sentry', ossMonthly: 20, license: 'MIT', slug: 'glitchtip' },
  { pkg: /contentful/i, saas: 'Contentful Team', monthly25Seats: 300, oss: 'Directus / Strapi / Payload', ossMonthly: 15, license: 'MIT', slug: 'payload' },
  { pkg: /zendesk|node-zendesk/i, saas: 'Zendesk Suite Growth', monthly25Seats: 2225, oss: 'Chatwoot / Zammad', ossMonthly: 25, license: 'MIT / AGPL', slug: 'chatwoot' },
  { pkg: /zapier-platform/i, saas: 'Zapier Team / Company', monthly25Seats: 599, oss: 'n8n Self-Hosted', ossMonthly: 12, license: 'Sustainable Use', slug: 'n8n' },
  { pkg: /calendly/i, saas: 'Calendly Teams', monthly25Seats: 400, oss: 'Cal.com Self-Hosted', ossMonthly: 12, license: 'AGPL-3.0', slug: 'cal-com' },
  { pkg: /typeform/i, saas: 'Typeform Business', monthly25Seats: 199, oss: 'Formbricks / HeyForm', ossMonthly: 10, license: 'AGPL-3.0', slug: 'formbricks' },
  { pkg: /@aws-sdk\/client-s3|aws-sdk/i, saas: 'AWS S3 + NAT Egress Tax', monthly25Seats: 380, oss: 'Cloudflare R2 ($0 Egress) / MinIO', ossMonthly: 15, license: 'Zero-Egress / AGPL', slug: 'cloudflare' },
  { pkg: /postmark/i, saas: 'Postmark Transactional', monthly25Seats: 115, oss: 'Postal / Amazon SES', ossMonthly: 10, license: 'MIT', slug: 'postal' },
  { pkg: /@neondatabase\//i, saas: 'Serverless Postgres CU Quota', monthly25Seats: 69, oss: 'Self-Hosted Postgres / Hostinger MariaDB', ossMonthly: 0, license: 'PostgreSQL / GPL-2.0', slug: 'postgresql' },
];

const args = process.argv.slice(2);
const targetDir = resolve(args.find((a) => !a.startsWith('-')) || process.cwd());
const jsonMode = args.includes('--json');
const ciMode = args.includes('--ci');
const seatsArg = args.find((a) => a.startsWith('--seats='));
const seats = Math.max(1, Number(seatsArg ? seatsArg.split('=')[1] : 25) || 25);
const scaleFactor = seats / 25;

const detectedDeps = new Set();

function scanPackageJson(dir) {
  const file = join(dir, 'package.json');
  if (!existsSync(file)) return;
  try {
    const pkg = JSON.parse(readFileSync(file, 'utf8'));
    for (const key of ['dependencies', 'devDependencies', 'optionalDependencies']) {
      if (pkg[key] && typeof pkg[key] === 'object') {
        for (const dep of Object.keys(pkg[key])) detectedDeps.add(dep);
      }
    }
  } catch {}
}

function scanTextFile(dir, filename) {
  const file = join(dir, filename);
  if (!existsSync(file)) return;
  try {
    const txt = readFileSync(file, 'utf8');
    for (const line of txt.split(/\r?\n/)) {
      const clean = line.trim();
      if (clean && !clean.startsWith('#')) detectedDeps.add(clean);
    }
  } catch {}
}

scanPackageJson(targetDir);
scanTextFile(targetDir, 'requirements.txt');
scanTextFile(targetDir, 'pyproject.toml');
scanTextFile(targetDir, 'docker-compose.yml');

const findings = [];
const seenSaas = new Set();

for (const dep of detectedDeps) {
  for (const rule of SAAS_RULES) {
    if (rule.pkg.test(dep) && !seenSaas.has(rule.saas)) {
      seenSaas.add(rule.saas);
      const saasMo = Math.round(rule.monthly25Seats * scaleFactor);
      const ossMo = rule.ossMonthly;
      const savings3yr = Math.max(0, (saasMo - ossMo) * 36);
      findings.push({
        matchedDependency: dep,
        paidSaas: rule.saas,
        estimatedMonthlyUsd: saasMo,
        openSourceSwap: rule.oss,
        selfHostedMonthlyUsd: ossMo,
        license: rule.license,
        threeYearSavingsUsd: savings3yr,
        benchmarkUrl: `https://99plug.com/open-source-alternatives`,
      });
    }
  }
}

const totalSaasMo = findings.reduce((s, f) => s + f.estimatedMonthlyUsd, 0);
const totalOssMo = findings.reduce((s, f) => s + f.selfHostedMonthlyUsd, 0);
const totalSavings3yr = findings.reduce((s, f) => s + f.threeYearSavingsUsd, 0);

const report = {
  tool: '99plug-finops-cli',
  version: '1.0.0',
  directory: targetDir,
  seatsModeled: seats,
  scannedDependencies: detectedDeps.size,
  paidSaasDetected: findings.length,
  estimatedSaasMonthlyUsd: totalSaasMo,
  estimatedSelfHostedMonthlyUsd: totalOssMo,
  projectedThreeYearSavingsUsd: totalSavings3yr,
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
  `- **Scanned Dependencies:** ${detectedDeps.size}`,
  `- **Closed-SaaS Dependencies Flagged:** ${findings.length}`,
  `- **Estimated Paid SaaS Spend:** $${totalSaasMo.toLocaleString()}/mo`,
  `- **Self-Hosted Open-Source Equivalent:** $${totalOssMo.toLocaleString()}/mo`,
  `- **Projected 3-Year Savings:** **$${totalSavings3yr.toLocaleString()}**`,
  '',
];

if (findings.length > 0) {
  mdLines.push('| Dependency | Paid SaaS | Est./mo | Open-Source Swap | License | 3-Yr Savings |');
  mdLines.push('| :--- | :--- | ---: | :--- | :--- | ---: |');
  for (const f of findings) {
    mdLines.push(
      `| \`${f.matchedDependency}\` | ${f.paidSaas} | $${f.estimatedMonthlyUsd} | ${f.openSourceSwap} ($${f.selfHostedMonthlyUsd}/mo) | ${f.license} | **$${f.threeYearSavingsUsd.toLocaleString()}** |`
    );
  }
} else {
  mdLines.push('Zero closed-SaaS lock-in SDKs detected in this repository — lean open-source stack!');
}

mdLines.push('', 'Full 459+ tool benchmarks & Remote MCP (`claude mcp add 99plug --transport http https://99plug.com/api/mcp`): https://99plug.com/open-source-alternatives');

console.log(mdLines.join('\n'));

if (ciMode && process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, mdLines.join('\n') + '\n');
}
