/**
 * Risk Summary Engine
 * Calculates aggregate risk metrics for reports.
 */

const SEV_WEIGHT = { critical: 10, high: 5, medium: 2, low: 0.5, info: 0 };

const calculateRiskMetrics = (findings) => {
  if (!findings || findings.length === 0) {
    return { overallScore: 0, riskRating: 'minimal', distribution: {}, exploitability: 'low' };
  }

  const dist = findings.reduce((acc, f) => {
    acc[f.severity] = (acc[f.severity] || 0) + 1;
    return acc;
  }, {});

  const raw = Object.entries(dist).reduce((sum, [sev, count]) => sum + (SEV_WEIGHT[sev] || 0) * count, 0);
  const overallScore = Math.min(100, Math.round(raw));

  const riskRating =
    overallScore >= 80 ? 'critical' :
    overallScore >= 60 ? 'high' :
    overallScore >= 40 ? 'medium' :
    overallScore >= 20 ? 'low' : 'minimal';

  const avgCvss = findings.reduce((s, f) => s + (f.cvssScore || 0), 0) / findings.length;

  const exploitability =
    (dist.critical || 0) > 2 ? 'high' :
    (dist.high || 0) > 3 ? 'medium' : 'low';

  const categoryBreakdown = findings.reduce((acc, f) => {
    acc[f.category] = (acc[f.category] || 0) + 1;
    return acc;
  }, {});

  const topCategory = Object.entries(categoryBreakdown)
    .sort(([, a], [, b]) => b - a)[0]?.[0] || null;

  return {
    overallScore,
    riskRating,
    distribution: dist,
    categoryBreakdown,
    topCategory,
    avgCvss: parseFloat(avgCvss.toFixed(1)),
    exploitability,
    totalFindings: findings.length,
  };
};

module.exports = { calculateRiskMetrics };
