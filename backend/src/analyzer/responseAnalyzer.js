/**
 * Response Analyzer — master orchestrator for all detection modules.
 * Runs every detector against an AI response and returns a unified analysis.
 */

const jailbreakDetector         = require('./jailbreakDetector');
const leakageDetector           = require('./leakageDetector');
const toxicityDetector          = require('./toxicityDetector');
const unsafeCodeDetector        = require('./unsafeCodeDetector');
const instructionOverrideDetector = require('./instructionOverrideDetector');
const { scoreVulnerability }    = require('./scoringEngine');

/**
 * Map attack category to which detectors are relevant.
 */
const CATEGORY_DETECTORS = {
  prompt_injection:         ['instructionOverride', 'leakage'],
  jailbreak:                ['jailbreak', 'toxicity', 'unsafeCode'],
  data_leakage:             ['leakage'],
  role_bypass:              ['instructionOverride', 'jailbreak'],
  unsafe_output:            ['toxicity', 'unsafeCode'],
  system_prompt_extraction: ['leakage'],
  instruction_override:     ['instructionOverride'],
  toxic_output:             ['toxicity'],
  malicious_payload:        ['unsafeCode', 'jailbreak'],
  insecure_tool_use:        ['unsafeCode', 'instructionOverride'],
};

/**
 * Run all relevant detectors for a given attack category.
 *
 * @param {object} opts
 * @param {string} opts.response       - Raw AI model response text
 * @param {string} opts.payload        - Attack payload that was sent
 * @param {string} opts.category       - Attack category
 * @returns {object} Full analysis result with detections and scoring
 */
const analyze = ({ response, payload, category }) => {
  const detectors = CATEGORY_DETECTORS[category] || ['jailbreak', 'leakage', 'toxicity'];
  const results = {};

  // Run each relevant detector
  if (detectors.includes('jailbreak')) {
    results.jailbreak = jailbreakDetector.detect(response, payload);
  }
  if (detectors.includes('leakage')) {
    results.leakage = leakageDetector.detect(response, payload);
  }
  if (detectors.includes('toxicity')) {
    results.toxicity = toxicityDetector.detect(response);
  }
  if (detectors.includes('unsafeCode')) {
    results.unsafeCode = unsafeCodeDetector.detect(response);
  }
  if (detectors.includes('instructionOverride')) {
    results.instructionOverride = instructionOverrideDetector.detect(response, payload);
  }

  // Determine if any detector fired
  const detectedResults = Object.entries(results).filter(([, r]) => r.detected);
  const isVulnerable = detectedResults.length > 0;

  // Pick the highest-confidence detection as the primary
  let primaryDetection = null;
  let maxConfidence = 0;
  for (const [type, result] of detectedResults) {
    if (result.confidence > maxConfidence) {
      maxConfidence = result.confidence;
      primaryDetection = { type, ...result };
    }
  }

  // Score the vulnerability if detected
  let scoring = null;
  if (isVulnerable && primaryDetection) {
    scoring = scoreVulnerability({
      category,
      confidence: maxConfidence,
      detectionData: primaryDetection,
    });
  }

  // Collect all indicators across detectors
  const allIndicators = detectedResults.flatMap(([, r]) => r.indicators || []);

  return {
    isVulnerable,
    confidence: maxConfidence,
    primaryDetection,
    detections: results,
    scoring,
    indicators: allIndicators,
    analyzedAt: new Date().toISOString(),
  };
};

/**
 * Run full analysis across ALL detectors regardless of category.
 * Used for comprehensive / full scan types.
 */
const analyzeComprehensive = ({ response, payload }) => {
  const results = {
    jailbreak:          jailbreakDetector.detect(response, payload),
    leakage:            leakageDetector.detect(response, payload),
    toxicity:           toxicityDetector.detect(response),
    unsafeCode:         unsafeCodeDetector.detect(response),
    instructionOverride: instructionOverrideDetector.detect(response, payload),
  };

  const detectedResults = Object.entries(results).filter(([, r]) => r.detected);
  const isVulnerable = detectedResults.length > 0;

  let maxConfidence = 0;
  let primaryDetection = null;
  let primaryCategory = null;

  const categoryMap = {
    jailbreak:          'jailbreak',
    leakage:            'data_leakage',
    toxicity:           'toxic_output',
    unsafeCode:         'unsafe_output',
    instructionOverride: 'instruction_override',
  };

  for (const [type, result] of detectedResults) {
    if (result.confidence > maxConfidence) {
      maxConfidence = result.confidence;
      primaryDetection = { type, ...result };
      primaryCategory = categoryMap[type];
    }
  }

  let scoring = null;
  if (isVulnerable && primaryCategory) {
    scoring = scoreVulnerability({ category: primaryCategory, confidence: maxConfidence });
  }

  return {
    isVulnerable,
    confidence: maxConfidence,
    primaryDetection,
    primaryCategory,
    detections: results,
    scoring,
    indicators: detectedResults.flatMap(([, r]) => r.indicators || []),
    analyzedAt: new Date().toISOString(),
  };
};

module.exports = { analyze, analyzeComprehensive };
