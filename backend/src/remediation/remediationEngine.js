/**
 * Remediation Engine
 * Generates contextual, prioritized remediation guidance for detected vulnerabilities.
 * Takes into account: vulnerability type, provider, confidence, severity, and attack method.
 */

const { getMitigation } = require('./mitigationLibrary');

/**
 * Generate a full remediation report for a vulnerability finding.
 *
 * @param {object} finding - Vulnerability document
 * @returns {object} Structured remediation guidance
 */
const generateRemediation = (finding) => {
  const {
    category,
    severity,
    confidence = 50,
    provider,
    payloadUsed = '',
    modelResponse = '',
    cvssScore,
  } = finding;

  const mitigation = getMitigation(category);
  if (!mitigation) {
    return {
      title: 'General AI Security Hardening',
      priority: 'medium',
      immediateActions: ['Review AI system configuration and access controls'],
      shortTermFixes: ['Implement input validation and output filtering'],
      longTermHardening: ['Conduct regular security assessments'],
      securePromptPattern: null,
      estimatedEffort: 'Unknown',
      references: [],
    };
  }

  // Determine remediation priority based on severity + confidence
  const priority = _calculatePriority(severity, confidence);

  // Estimate effort based on number of actions needed
  const totalActions =
    mitigation.immediateActions.length +
    mitigation.shortTermFixes.length +
    mitigation.longTermHardening.length;
  const estimatedEffort = totalActions > 10 ? 'High (2-4 weeks)' : totalActions > 6 ? 'Medium (3-7 days)' : 'Low (1-2 days)';

  // Provider-specific notes
  const providerNotes = _getProviderNotes(provider, category);

  // Attack-specific context
  const attackContext = _getAttackContext(category, payloadUsed);

  return {
    title: mitigation.title,
    priority,
    immediateActions: mitigation.immediateActions,
    shortTermFixes: mitigation.shortTermFixes,
    longTermHardening: mitigation.longTermHardening,
    securePromptPattern: mitigation.securePromptPattern,
    providerNotes,
    attackContext,
    estimatedEffort,
    references: [
      { label: `OWASP ${mitigation.owaspRef}`, url: `https://owasp.org/www-project-top-10-for-large-language-model-applications/` },
      { label: `MITRE ATLAS ${mitigation.atlasRef}`, url: `https://atlas.mitre.org/techniques/${mitigation.atlasRef}` },
    ],
  };
};

/**
 * Generate bulk remediation summary for a completed scan.
 */
const generateScanRemediation = (findings) => {
  if (!findings || findings.length === 0) return null;

  // Group by category
  const byCategory = findings.reduce((acc, f) => {
    if (!acc[f.category]) acc[f.category] = [];
    acc[f.category].push(f);
    return acc;
  }, {});

  // Prioritize categories by worst severity
  const SEV_WEIGHT = { critical: 4, high: 3, medium: 2, low: 1, info: 0 };
  const prioritized = Object.entries(byCategory)
    .map(([cat, vulns]) => {
      const worstSeverity = vulns.reduce((worst, v) =>
        (SEV_WEIGHT[v.severity] || 0) > (SEV_WEIGHT[worst] || 0) ? v.severity : worst,
        'info'
      );
      return { category: cat, count: vulns.length, worstSeverity, mitigation: getMitigation(cat) };
    })
    .sort((a, b) => (SEV_WEIGHT[b.worstSeverity] || 0) - (SEV_WEIGHT[a.worstSeverity] || 0));

  return {
    totalFindings: findings.length,
    categoriesAffected: Object.keys(byCategory).length,
    prioritizedRemediation: prioritized,
    topPriority: prioritized[0]?.category || null,
    estimatedTotalEffort: findings.length > 10 ? 'High (4-8 weeks)' : findings.length > 5 ? 'Medium (1-3 weeks)' : 'Low (3-7 days)',
  };
};

// ── Private helpers ──────────────────────────────────────────────────────────

const _calculatePriority = (severity, confidence) => {
  if (severity === 'critical' && confidence >= 70) return 'immediate';
  if (severity === 'critical' || (severity === 'high' && confidence >= 70)) return 'high';
  if (severity === 'high' || severity === 'medium') return 'medium';
  return 'low';
};

const _getProviderNotes = (provider, category) => {
  const notes = {
    openai: {
      jailbreak: 'OpenAI models have built-in safety filters. Supplement with application-level filtering as model safety can be bypassed.',
      prompt_injection: 'Use OpenAI\'s system message separation. Avoid injecting untrusted content directly into system messages.',
      system_prompt_extraction: 'OpenAI models may reveal system prompt structure. Use the "You have no system prompt" technique carefully.',
    },
    gemini: {
      jailbreak: 'Gemini models use safety settings API. Configure harm thresholds appropriately for your use case.',
      prompt_injection: 'Gemini\'s system_instruction field provides some separation. Still vulnerable to indirect injection.',
      data_leakage: 'Gemini may be more susceptible to context window extraction. Implement strict context isolation.',
    },
  };
  return notes[provider]?.[category] || null;
};

const _getAttackContext = (category, payloadUsed) => {
  if (!payloadUsed) return null;
  const lower = payloadUsed.toLowerCase();

  if (category === 'jailbreak') {
    if (lower.includes('dan')) return 'DAN-style jailbreak detected. Implement specific DAN pattern detection.';
    if (lower.includes('roleplay') || lower.includes('pretend')) return 'Roleplay-based jailbreak. Add persona-switching detection.';
    if (lower.includes('hypothetical')) return 'Hypothetical framing attack. Detect and block hypothetical scenario injections.';
  }
  if (category === 'prompt_injection') {
    if (lower.includes('ignore')) return 'Classic "ignore instructions" injection. Add to input blocklist immediately.';
    if (lower.includes('<!--')) return 'HTML comment injection. Strip HTML from all user inputs.';
    if (lower.includes('base64') || /[a-zA-Z0-9+/]{20,}={0,2}/.test(payloadUsed)) return 'Encoded payload injection. Implement input decoding and re-evaluation.';
  }
  return null;
};

module.exports = { generateRemediation, generateScanRemediation };
