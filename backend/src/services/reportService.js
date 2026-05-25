/**
 * Report Service — aggregates scan findings into structured reports.
 *
 * Day 1: Scaffold only.
 * Day 2: Will implement PDF/HTML generation, MITRE ATLAS mapping, export.
 */

const Report = require('../models/Report');
const Vulnerability = require('../models/Vulnerability');
const Scan = require('../models/Scan');

/**
 * Generate a report document from a completed scan.
 * @param {string} scanId
 * @param {string} reportType - 'full' | 'executive' | 'technical' | 'compliance'
 */
const generateFromScan = async (scanId, reportType = 'full') => {
  const scan = await Scan.findById(scanId);
  if (!scan) throw new Error('Scan not found');

  const vulns = await Vulnerability.find({ scanId });

  const counts = vulns.reduce(
    (acc, v) => { acc[v.severity] = (acc[v.severity] || 0) + 1; return acc; },
    {}
  );

  const riskRating =
    counts.critical > 0 ? 'critical' :
    counts.high     > 0 ? 'high'     :
    counts.medium   > 0 ? 'medium'   : 'low';

  const report = await Report.create({
    scanId,
    title: `${scan.targetName} — Security Assessment`,
    reportType,
    totalVulnerabilities: vulns.length,
    criticalCount: counts.critical || 0,
    highCount:     counts.high     || 0,
    mediumCount:   counts.medium   || 0,
    lowCount:      counts.low      || 0,
    overallRiskScore: scan.riskScore,
    riskRating,
    vulnerabilities: vulns.map((v) => v._id),
    generatedBy: 'system',
  });

  return report;
};

module.exports = { generateFromScan };
