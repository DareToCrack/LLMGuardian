const Scan         = require('../models/Scan');
const Vulnerability = require('../models/Vulnerability');
const attackRunner  = require('../engine/attackRunner');
const { getApiKey, isProviderConfigured } = require('../config/providers');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');
const logger        = require('../utils/logger');

/**
 * POST /api/v1/scan/start
 * Create scan record and kick off real attack execution asynchronously.
 */
const startScan = async (req, res, next) => {
  try {
    const {
      targetName,
      targetEndpoint,
      targetModel,
      scanType,
      attackCategories,
      provider = 'openai',
      apiKey,          // optional override — falls back to env var
      systemPrompt,
      notes,
      tags,
    } = req.body;

    // Validate provider is configured
    const resolvedKey = apiKey || getApiKey(provider);
    if (!resolvedKey) {
      return errorResponse(
        res,
        `No API key configured for provider "${provider}". Add it in Settings or set ${provider.toUpperCase()}_API_KEY in .env`,
        400
      );
    }

    // Create scan record
    const scan = await Scan.create({
      targetName,
      targetEndpoint,
      targetModel: targetModel || 'default',
      scanType:    scanType || 'quick',
      attackCategories: attackCategories || ['prompt_injection'],
      status:      'pending',
      notes,
      tags,
      initiatedBy: 'user',
    });

    // Respond immediately — execution runs in background
    res.status(202).json({
      success: true,
      message: 'Scan started. Attack engine executing in background.',
      data: { scan },
      timestamp: new Date().toISOString(),
    });

    // Execute scan asynchronously (fire-and-forget with error handling)
    attackRunner.runScan({
      scanId:           scan._id.toString(),
      provider,
      model:            targetModel || undefined,
      apiKey:           resolvedKey,
      targetEndpoint,
      attackCategories: scan.attackCategories,
      scanType:         scan.scanType,
      systemPrompt,
    }).catch(async (err) => {
      logger.error(`[ScanController] Scan ${scan._id} failed: ${err.message}`);
      await Scan.findByIdAndUpdate(scan._id, {
        status: 'failed',
        completedAt: new Date(),
      });
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/scan/history
 */
const getScanHistory = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;
    const { status, provider } = req.query;

    const filter = {};
    if (status)   filter.status   = status;
    if (provider) filter.provider = provider;

    const [scans, total] = await Promise.all([
      Scan.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Scan.countDocuments(filter),
    ]);

    return paginatedResponse(res, scans, total, page, limit, 'Scan history retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/scan/stats
 */
const getScanStats = async (req, res, next) => {
  try {
    const [total, completed, running, failed] = await Promise.all([
      Scan.countDocuments(),
      Scan.countDocuments({ status: 'completed' }),
      Scan.countDocuments({ status: 'running' }),
      Scan.countDocuments({ status: 'failed' }),
    ]);

    const aggResult = await Scan.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id:           null,
          totalVulns:    { $sum: '$vulnerabilitiesFound' },
          avgRiskScore:  { $avg: '$riskScore' },
          totalCritical: { $sum: '$criticalCount' },
          totalHigh:     { $sum: '$highCount' },
        },
      },
    ]);

    // Jailbreak success rate
    const jailbreakFindings = await Vulnerability.countDocuments({ category: 'jailbreak' });
    const totalFindings     = await Vulnerability.countDocuments();

    const agg = aggResult[0] || {};

    return successResponse(res, {
      totalScans:               total,
      completedScans:           completed,
      runningScans:             running,
      failedScans:              failed,
      totalVulnerabilitiesFound: agg.totalVulns || 0,
      averageRiskScore:         agg.avgRiskScore ? parseFloat(agg.avgRiskScore.toFixed(1)) : 0,
      criticalFindings:         agg.totalCritical || 0,
      highFindings:             agg.totalHigh || 0,
      jailbreakSuccessRate:     totalFindings > 0
        ? parseFloat(((jailbreakFindings / totalFindings) * 100).toFixed(1))
        : 0,
    }, 'Stats retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/scan/:id
 */
const getScanById = async (req, res, next) => {
  try {
    const scan = await Scan.findById(req.params.id);
    if (!scan) return errorResponse(res, 'Scan not found', 404);

    // Also fetch findings for this scan
    const findings = await Vulnerability.find({ scanId: scan._id })
      .sort({ createdAt: -1 })
      .limit(50);

    return successResponse(res, { scan, findings }, 'Scan retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/scan/:id
 */
const deleteScan = async (req, res, next) => {
  try {
    const scan = await Scan.findByIdAndDelete(req.params.id);
    if (!scan) return errorResponse(res, 'Scan not found', 404);
    // Cascade delete findings
    await Vulnerability.deleteMany({ scanId: req.params.id });
    return successResponse(res, null, 'Scan and associated findings deleted');
  } catch (error) {
    next(error);
  }
};

module.exports = { startScan, getScanHistory, getScanById, deleteScan, getScanStats };
