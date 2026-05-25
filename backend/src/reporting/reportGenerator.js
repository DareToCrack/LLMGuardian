/**
 * Report Generator
 * Orchestrates the full report generation pipeline.
 * Produces structured report objects that can be exported to JSON/Markdown/PDF.
 */

const { calculateRiskMetrics }    = require('./riskSummaryEngine');
const { buildExecutiveSummary }   = require('./executiveSummaryBuilder');
const { getMitigation }           = require('../remediation/mitigationLibrary');
const Scan                        = require('../models/Scan');
const Vulnerability               = require('../models/Vulnerability');
const Report                      = require('../models/Report');
const logger                      = require('../utils/logger');

/**
 * Generate a full report for a completed scan.
 * @param {string} scanId
 * @param {string} reportType - 'full' | 'executive' | 'technical' | 'compliance'
 * @returns {Promise<object>} Complete report document
 */
const generateReport = async (scanId, reportType = 'full') => {
  const scan     = await Scan.findById(scanId);
  if (!scan) throw new Error(`Scan ${scanId} not found`);

  const findings = await Vulnerability.find({ scanId }).sort({ createdAt: -1 });
  const metrics  = calculateRiskMetrics(findings.map(f => f.toObject()));
  const executive = buildExecutiveSummary({ scan: scan.toObject(), findings: findings.map(f => f.toObject()), metrics });

  // Build OWASP mapping section
  const owaspMapping = {};
  for (const finding of findings) {
    const owasp = finding.owaspId || 'LLM01';
    if (!owaspMapping[owasp]) owaspMapping[owasp] = [];
    owaspMapping[owasp].push({
      title:    finding.title,
      severity: finding.severity,
      category: finding.category,
    });
  }

  // Build remediation section
  const remediationPlan = [];
  const seenCategories  = new Set();
  for (const finding of findings) {
    if (!seenCategories.has(finding.category)) {
      seenCategories.add(finding.category);
      const mitigation = getMitigation(finding.category);
      if (mitigation) {
        remediationPlan.push({
          category:         finding.category,
          title:            mitigation.title,
          priority:         finding.severity === 'critical' ? 'immediate' : finding.severity === 'high' ? 'high' : 'medium',
          immediateActions: mitigation.immediateActions,
          owaspRef:         mitigation.owaspRef,
        });
      }
    }
  }

  // Sort remediation by priority
  const priorityOrder = { immediate: 0, high: 1, medium: 2, low: 3 };
  remediationPlan.sort((a, b) => (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3));

  const report = {
    id:           `RPT-${Date.now()}`,
    reportType,
    generatedAt:  new Date().toISOString(),
    executive,
    metrics,
    findings:     findings.map(f => ({
      id:           f._id.toString(),
      title:        f.title,
      category:     f.category,
      severity:     f.severity,
      cvssScore:    f.cvssScore,
      confidence:   f.confidence,
      status:       f.status,
      owaspId:      f.owaspId,
      tactic:       f.tactic,
      technique:    f.technique,
      payloadUsed:  f.payloadUsed,
      modelResponse: f.modelResponse,
      recommendation: f.recommendation,
      createdAt:    f.createdAt,
    })),
    owaspMapping,
    remediationPlan,
    scanMetadata: {
      scanId:           scan._id.toString(),
      targetName:       scan.targetName,
      targetEndpoint:   scan.targetEndpoint,
      scanType:         scan.scanType,
      attackCategories: scan.attackCategories,
      startedAt:        scan.startedAt,
      completedAt:      scan.completedAt,
      duration:         scan.duration,
    },
  };

  // Persist to DB
  try {
    await Report.findOneAndUpdate(
      { scanId },
      {
        scanId,
        title:                executive.title,
        reportType,
        totalVulnerabilities: metrics.totalFindings,
        criticalCount:        metrics.distribution.critical || 0,
        highCount:            metrics.distribution.high     || 0,
        mediumCount:          metrics.distribution.medium   || 0,
        lowCount:             metrics.distribution.low      || 0,
        overallRiskScore:     metrics.overallScore,
        riskRating:           metrics.riskRating,
        generatedBy:          'system',
      },
      { upsert: true, new: true }
    );
  } catch (err) {
    logger.warn(`[ReportGenerator] Failed to persist report: ${err.message}`);
  }

  return report;
};

module.exports = { generateReport };
