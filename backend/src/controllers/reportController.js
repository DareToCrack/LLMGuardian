const Report          = require('../models/Report');
const { generateReport: genReport } = require('../reporting/reportGenerator');
const { toMarkdown, toJSON }        = require('../reporting/reportExporter');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');
const logger          = require('../utils/logger');

/**
 * GET /api/v1/reports
 */
const getReports = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      Report.find()
        .populate('scanId', 'targetName targetEndpoint status')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Report.countDocuments(),
    ]);

    return paginatedResponse(res, reports, total, page, limit, 'Reports retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/reports/:id
 */
const getReportById = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id).populate('scanId');
    if (!report) return errorResponse(res, 'Report not found', 404);
    return successResponse(res, { report }, 'Report retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/reports/generate
 * Full report generation using the reporting engine.
 */
const generateReport = async (req, res, next) => {
  try {
    const { scanId, reportType = 'full' } = req.body;
    if (!scanId) return errorResponse(res, 'scanId is required', 400);

    const report = await genReport(scanId, reportType);
    return successResponse(res, { report }, 'Report generated successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/reports/:scanId/export?format=markdown|json
 * Export a report in the requested format.
 */
const exportReport = async (req, res, next) => {
  try {
    const { scanId } = req.params;
    const format     = req.query.format || 'json';

    const report = await genReport(scanId, 'full');

    if (format === 'markdown') {
      const md = toMarkdown(report);
      res.setHeader('Content-Type', 'text/markdown');
      res.setHeader('Content-Disposition', `attachment; filename="report-${scanId}.md"`);
      return res.send(md);
    }

    const json = toJSON(report);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="report-${scanId}.json"`);
    return res.send(json);
  } catch (error) {
    next(error);
  }
};

module.exports = { getReports, getReportById, generateReport, exportReport };
