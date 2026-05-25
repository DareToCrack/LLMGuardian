const { generateRemediation, generateScanRemediation } = require('../remediation/remediationEngine');
const { getMitigation, getAllMitigations } = require('../remediation/mitigationLibrary');
const Vulnerability = require('../models/Vulnerability');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * GET /api/v1/remediation/library
 * Return the full mitigation library
 */
const getLibrary = (req, res) => {
  const library = getAllMitigations();
  return successResponse(res, library, 'Mitigation library retrieved');
};

/**
 * GET /api/v1/remediation/category/:category
 * Get mitigation guidance for a specific category
 */
const getByCategory = (req, res) => {
  const mitigation = getMitigation(req.params.category);
  if (!mitigation) return errorResponse(res, 'Category not found', 404);
  return successResponse(res, mitigation, 'Mitigation retrieved');
};

/**
 * GET /api/v1/remediation/finding/:id
 * Generate contextual remediation for a specific finding
 */
const getForFinding = async (req, res, next) => {
  try {
    const finding = await Vulnerability.findById(req.params.id);
    if (!finding) return errorResponse(res, 'Finding not found', 404);
    const remediation = generateRemediation(finding.toObject());
    return successResponse(res, remediation, 'Remediation generated');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/remediation/scan/:scanId
 * Generate bulk remediation summary for a scan
 */
const getForScan = async (req, res, next) => {
  try {
    const findings = await Vulnerability.find({ scanId: req.params.scanId });
    const summary = generateScanRemediation(findings.map(f => f.toObject()));
    return successResponse(res, summary, 'Scan remediation summary generated');
  } catch (err) {
    next(err);
  }
};

module.exports = { getLibrary, getByCategory, getForFinding, getForScan };
