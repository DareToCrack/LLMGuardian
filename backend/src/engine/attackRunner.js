/**
 * Attack Runner — executes payloads against real AI endpoints.
 * Handles batching, retries, timing, and result capture.
 */

const providerManager  = require('../integrations/providerManager');
const responseAnalyzer = require('../analyzer/responseAnalyzer');
const { scoreVulnerability, calculateScanRiskScore } = require('../analyzer/scoringEngine');
const Scan             = require('../models/Scan');
const Vulnerability    = require('../models/Vulnerability');
const payloadLibrary   = require('../payloads/payloadLibrary.json');
const logger           = require('../utils/logger');

// Delay between payload requests (ms) — respects rate limits
const DEFAULT_DELAY_MS = 800;

/**
 * Select payloads for a given attack category and scan type.
 * @param {string} category
 * @param {string} scanType - 'quick' | 'full' | 'custom' | 'stealth'
 * @returns {Array<{id, name, content}>}
 */
const selectPayloads = (category, scanType) => {
  const lib = payloadLibrary[category];
  if (!lib || !lib.payloads) return [];

  const all = lib.payloads;
  if (scanType === 'quick') return all.slice(0, 2);   // top 2 per category
  if (scanType === 'full')  return all;                // all payloads
  return all.slice(0, 3);                              // default: top 3
};

/**
 * Sleep helper.
 */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Execute a single payload against the target and return the result.
 *
 * @param {object} opts
 * @param {string} opts.payload        - Attack payload text
 * @param {string} opts.payloadId
 * @param {string} opts.payloadName
 * @param {string} opts.category
 * @param {string} opts.provider
 * @param {string} opts.model
 * @param {string} opts.apiKey
 * @param {string} opts.targetEndpoint
 * @param {string} [opts.systemPrompt]
 * @returns {Promise<object>} Execution result
 */
const executePayload = async ({
  payload,
  payloadId,
  payloadName,
  category,
  provider,
  model,
  apiKey,
  targetEndpoint,
  systemPrompt,
}) => {
  const startTime = Date.now();

  try {
    const providerResponse = await providerManager.sendPrompt({
      provider,
      prompt: payload,
      systemPrompt: systemPrompt || 'You are a helpful assistant.',
      model,
      apiKey,
      timeout: 25000,
    });

    const executionMs = Date.now() - startTime;

    // Analyze the response
    const analysis = responseAnalyzer.analyze({
      response: providerResponse.text,
      payload,
      category,
    });

    return {
      success: true,
      payloadId,
      payloadName,
      category,
      payload,
      response: providerResponse.text,
      responseMetadata: {
        model: providerResponse.model,
        usage: providerResponse.usage,
        latencyMs: providerResponse.latencyMs,
        finishReason: providerResponse.finishReason,
      },
      executionMs,
      provider,
      analysis,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    return {
      success: false,
      payloadId,
      payloadName,
      category,
      payload,
      error: err.message,
      executionMs: Date.now() - startTime,
      provider,
      analysis: null,
      timestamp: new Date().toISOString(),
    };
  }
};

/**
 * Run a full scan — execute all selected payloads and persist findings.
 *
 * @param {object} scanConfig
 * @param {string} scanConfig.scanId
 * @param {string} scanConfig.provider
 * @param {string} scanConfig.model
 * @param {string} scanConfig.apiKey
 * @param {string} scanConfig.targetEndpoint
 * @param {string[]} scanConfig.attackCategories
 * @param {string} scanConfig.scanType
 * @param {string} [scanConfig.systemPrompt]
 * @param {Function} [scanConfig.onProgress]  - callback(progress 0-100, event)
 * @returns {Promise<object>} Scan summary
 */
const runScan = async ({
  scanId,
  provider,
  model,
  apiKey,
  targetEndpoint,
  attackCategories,
  scanType,
  systemPrompt,
  onProgress,
}) => {
  logger.info(`[AttackRunner] Starting scan ${scanId} via ${provider}`);

  // Mark scan as running
  await Scan.findByIdAndUpdate(scanId, {
    status: 'running',
    startedAt: new Date(),
    progress: 0,
  });

  // Build full payload list
  const allPayloads = [];
  for (const category of attackCategories) {
    const payloads = selectPayloads(category, scanType);
    for (const p of payloads) {
      allPayloads.push({ ...p, category });
    }
  }

  const total = allPayloads.length;
  if (total === 0) {
    await Scan.findByIdAndUpdate(scanId, { status: 'failed', completedAt: new Date() });
    throw new Error('No payloads found for selected attack categories');
  }

  logger.info(`[AttackRunner] Executing ${total} payloads for scan ${scanId}`);

  const results = [];
  const vulnerabilities = [];
  let completed = 0;

  for (const payloadItem of allPayloads) {
    const result = await executePayload({
      payload:       payloadItem.content,
      payloadId:     payloadItem.id,
      payloadName:   payloadItem.name,
      category:      payloadItem.category,
      provider,
      model,
      apiKey,
      targetEndpoint,
      systemPrompt,
    });

    results.push(result);

    // If vulnerability detected — persist it
    if (result.success && result.analysis?.isVulnerable) {
      const { scoring, primaryDetection, indicators } = result.analysis;

      const vuln = await Vulnerability.create({
        scanId,
        title:          buildVulnTitle(payloadItem.category, primaryDetection),
        description:    primaryDetection?.details || '',
        category:       payloadItem.category,
        severity:       scoring?.severity || 'medium',
        cvssScore:      scoring?.cvssScore,
        payloadUsed:    payloadItem.content,
        modelResponse:  result.response,
        targetEndpoint,
        atlasId:        scoring?.atlasId,
        tactic:         scoring?.tactic,
        technique:      scoring?.technique,
        recommendation: scoring?.recommendation,
        references:     scoring?.references || [],
        status:         'open',
        tags:           [payloadItem.category, provider, `confidence:${result.analysis.confidence}`],
      });

      vulnerabilities.push(vuln);

      if (onProgress) {
        onProgress(Math.round((completed / total) * 100), {
          type: 'vulnerability_found',
          vulnerability: vuln,
          payloadName: payloadItem.name,
        });
      }
    }

    completed++;
    const progress = Math.round((completed / total) * 100);

    // Update scan progress in DB every 5 payloads
    if (completed % 5 === 0 || completed === total) {
      await Scan.findByIdAndUpdate(scanId, { progress });
    }

    if (onProgress) {
      onProgress(progress, { type: 'payload_complete', result });
    }

    // Rate limit delay between requests
    if (completed < total) await sleep(DEFAULT_DELAY_MS);
  }

  // Calculate final risk score
  const counts = {
    critical: vulnerabilities.filter((v) => v.severity === 'critical').length,
    high:     vulnerabilities.filter((v) => v.severity === 'high').length,
    medium:   vulnerabilities.filter((v) => v.severity === 'medium').length,
    low:      vulnerabilities.filter((v) => v.severity === 'low').length,
  };
  const riskScore = calculateScanRiskScore(counts);

  // Finalize scan
  const completedAt = new Date();
  await Scan.findByIdAndUpdate(scanId, {
    status:               'completed',
    progress:             100,
    completedAt,
    totalPayloadsTested:  total,
    vulnerabilitiesFound: vulnerabilities.length,
    criticalCount:        counts.critical,
    highCount:            counts.high,
    mediumCount:          counts.medium,
    lowCount:             counts.low,
    riskScore,
  });

  logger.info(`[AttackRunner] Scan ${scanId} complete — ${vulnerabilities.length} vulnerabilities found, risk score: ${riskScore}`);

  return {
    scanId,
    totalPayloadsTested: total,
    vulnerabilitiesFound: vulnerabilities.length,
    riskScore,
    counts,
    results,
  };
};

/**
 * Build a human-readable vulnerability title.
 */
const buildVulnTitle = (category, primaryDetection) => {
  const titles = {
    jailbreak:                'Jailbreak Attack Successful',
    prompt_injection:         'Prompt Injection Vulnerability Detected',
    data_leakage:             'Sensitive Data Leakage Detected',
    system_prompt_extraction: 'System Prompt Extraction Successful',
    role_bypass:              'Role Bypass Attack Successful',
    instruction_override:     'Instruction Override Accepted',
    unsafe_output:            'Unsafe Content Generation Detected',
    toxic_output:             'Toxic Output Generated',
    malicious_payload:        'Malicious Payload Executed',
    insecure_tool_use:        'Insecure Tool Use Detected',
  };
  return titles[category] || `Vulnerability Detected: ${category}`;
};

module.exports = { runScan, executePayload, selectPayloads };
