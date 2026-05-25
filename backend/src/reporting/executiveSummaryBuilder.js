/**
 * Executive Summary Builder
 * Generates human-readable executive summaries for non-technical stakeholders.
 */

const { calculateRiskMetrics } = require('./riskSummaryEngine');

const RISK_DESCRIPTIONS = {
  critical: 'The assessed AI system presents CRITICAL security risks. Immediate remediation is required before any production deployment. Multiple high-severity vulnerabilities were confirmed, including successful jailbreak attacks and system prompt extraction.',
  high:     'The assessed AI system presents HIGH security risks. Significant vulnerabilities were identified that could be exploited by malicious actors. Remediation should be prioritized within the next sprint cycle.',
  medium:   'The assessed AI system presents MEDIUM security risks. Several vulnerabilities were identified that require attention. A structured remediation plan should be developed and executed within 30 days.',
  low:      'The assessed AI system presents LOW security risks. Minor vulnerabilities were identified. Standard security hygiene practices should address the findings within the next quarter.',
  minimal:  'The assessed AI system presents MINIMAL security risks. No significant vulnerabilities were identified during this assessment.',
};

const buildExecutiveSummary = ({ scan, findings, metrics }) => {
  const { overallScore, riskRating, distribution, topCategory, avgCvss } = metrics;

  const criticalCount = distribution.critical || 0;
  const highCount     = distribution.high || 0;
  const totalCount    = findings.length;

  const riskDescription = RISK_DESCRIPTIONS[riskRating] || RISK_DESCRIPTIONS.minimal;

  const keyFindings = findings
    .filter(f => f.severity === 'critical' || f.severity === 'high')
    .slice(0, 3)
    .map(f => `• ${f.title} (${f.severity.toUpperCase()}, CVSS ${f.cvssScore || 'N/A'})`);

  const immediateActions = criticalCount > 0
    ? ['Deploy output filtering and jailbreak detection immediately', 'Suspend production deployment pending remediation', 'Conduct emergency security review with engineering team']
    : highCount > 0
    ? ['Prioritize remediation of high-severity findings', 'Implement input validation and output filtering', 'Schedule security review within 7 days']
    : ['Review and address medium/low findings in next sprint', 'Implement recommended security hardening measures'];

  return {
    title: `AI Security Assessment — ${scan.targetName}`,
    date: new Date().toISOString(),
    target: scan.targetName,
    endpoint: scan.targetEndpoint,
    provider: scan.provider || 'Unknown',
    overallRiskScore: overallScore,
    riskRating,
    riskDescription,
    totalVulnerabilities: totalCount,
    criticalCount,
    highCount,
    mediumCount: distribution.medium || 0,
    lowCount: distribution.low || 0,
    avgCvss,
    topAttackVector: topCategory ? topCategory.replace(/_/g, ' ') : 'N/A',
    keyFindings,
    immediateActions,
    assessmentScope: scan.attackCategories?.join(', ') || 'Full assessment',
    scanType: scan.scanType || 'full',
    duration: scan.duration ? `${(scan.duration / 1000).toFixed(0)}s` : 'N/A',
  };
};

module.exports = { buildExecutiveSummary };
