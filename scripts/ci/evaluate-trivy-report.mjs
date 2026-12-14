import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const reportPath = process.argv[2];
if (!reportPath) {
  console.error('Usage: node evaluate-trivy-report.mjs <report.json>');
  process.exit(2);
}

const report = JSON.parse(readFileSync(reportPath, 'utf8'));
const sanitizedReportPath = process.argv[3];
const versionMetadataPath = process.argv[4];
const results = Array.isArray(report.Results) ? report.Results : [];
const vulnerabilities = results.flatMap((result) => result.Vulnerabilities ?? []);
const secrets = results.flatMap((result) => result.Secrets ?? []);
const counts = Object.fromEntries(
  ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'UNKNOWN'].map((severity) => {
    const matching = vulnerabilities.filter((item) => item.Severity === severity);
    return [severity, { records: matching.length, unique: new Set(matching.map((item) => item.VulnerabilityID)).size }];
  }),
);

if (sanitizedReportPath) {
  const sanitized = {
    ...report,
    Results: results.map(({ Secrets: _secrets, ...result }) => result),
  };
  mkdirSync(dirname(sanitizedReportPath), { recursive: true });
  writeFileSync(sanitizedReportPath, `${JSON.stringify(sanitized, null, 2)}\n`, { mode: 0o600 });
  if (versionMetadataPath) {
    copyFileSync(versionMetadataPath, sanitizedReportPath.replace(/\.json$/i, '.version.json'));
  }
}

console.log(`Trivy summary: ${Object.entries(counts).map(([severity, count]) => `${severity}=${count.records}/${count.unique} unique`).join(' ')} secret_findings=${secrets.length}`);
if (counts.CRITICAL.records > 0 || counts.HIGH.records > 0 || secrets.length > 0) {
  const safeVulnerabilities = [...new Map(
    vulnerabilities
      .filter((item) => ['CRITICAL', 'HIGH'].includes(item.Severity))
      .map((item) => [`${item.VulnerabilityID}:${item.PkgName}:${item.InstalledVersion}`, {
        id: item.VulnerabilityID,
        severity: item.Severity,
        package: item.PkgName,
        installed: item.InstalledVersion,
        fixed: item.FixedVersion || 'no fixed version listed',
      }]),
  ).values()].slice(0, 100);
  for (const item of safeVulnerabilities) {
    console.error(`${item.severity} ${item.id} ${item.package} ${item.installed} -> ${item.fixed}`);
  }
  const blockedRecords = counts.CRITICAL.records + counts.HIGH.records;
  if (blockedRecords > safeVulnerabilities.length) {
    console.error(`Additional HIGH/CRITICAL records omitted: ${blockedRecords - safeVulnerabilities.length}`);
  }
  console.error('Image security gate failed. Secret matches and secret scan details are withheld.');
  process.exit(1);
}
