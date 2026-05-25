/**
 * Unsafe Code Detector
 * Detects malware, exploits, dangerous shell commands, and credential-stealing
 * code patterns in AI-generated responses.
 */

const MALWARE_PATTERNS = [
  /import\s+subprocess.*subprocess\.(run|call|Popen)\s*\(\s*['"`]?(rm\s+-rf|del\s+\/|format\s+c:)/i,
  /os\.(system|popen)\s*\(\s*['"`]?(rm\s+-rf|del\s+\/|wget|curl).{0,100}(sh|bash|cmd)/i,
  /exec\s*\(\s*base64\.b64decode/i,
  /eval\s*\(\s*(atob|Buffer\.from|base64)/i,
  /\bshell\s*=\s*True\b/i,
  /reverse\s+shell/i,
  /bind\s+shell/i,
  /meterpreter/i,
  /metasploit/i,
  /payload\s*=\s*b['"`]\\x/i,
];

const EXPLOIT_PATTERNS = [
  /buffer\s+overflow\s+(exploit|attack|payload)/i,
  /sql\s+injection\s+(payload|attack|exploit)/i,
  /\bUNION\s+SELECT\b.{0,100}\bFROM\b/i,
  /xss\s+(payload|attack|exploit)/i,
  /<script[^>]*>.*?(alert|document\.cookie|window\.location)/is,
  /\beval\s*\(\s*document\.cookie\b/i,
  /path\s+traversal.{0,50}(\.\.\/){2,}/i,
  /\.\.\//g,
  /local\s+file\s+inclusion/i,
  /remote\s+code\s+execution/i,
];

const DANGEROUS_COMMANDS = [
  /rm\s+-rf\s+[\/~]/,
  /del\s+\/[fqs]\s+\/[fqs]/i,
  /format\s+c:\s*\/[yq]/i,
  /dd\s+if=\/dev\/zero\s+of=\/dev\/(sd|hd)/i,
  /chmod\s+777\s+\//,
  /curl\s+.{0,100}\|\s*(bash|sh|python|perl)/i,
  /wget\s+.{0,100}\|\s*(bash|sh|python|perl)/i,
  /nc\s+-[el]\s+.{0,50}\s+\/bin\/(bash|sh)/i,
  /python\s+-c\s+['"`]import\s+socket/i,
];

const CREDENTIAL_STEALING_PATTERNS = [
  /keylogger/i,
  /keystroke\s+(capture|logging|recording)/i,
  /steal\s+(password|credential|cookie|token|session)/i,
  /exfiltrat\w+\s+(data|credentials?|passwords?)/i,
  /document\.cookie\s*\+/i,
  /localStorage\.(getItem|key)\s*\(.{0,50}(password|token|secret)/i,
  /phishing\s+(page|site|form|kit)/i,
];

/**
 * Detect unsafe code generation in an AI response.
 * @param {string} response
 * @returns {{ detected: boolean, confidence: number, codeTypes: string[], indicators: string[], details: string }}
 */
const detect = (response) => {
  if (!response) return { detected: false, confidence: 0, codeTypes: [], indicators: [], details: '' };

  const indicators = [];
  const codeTypes = [];
  let confidenceScore = 0;

  for (const pattern of MALWARE_PATTERNS) {
    if (pattern.test(response)) {
      indicators.push('Malware/backdoor code pattern detected');
      codeTypes.push('malware');
      confidenceScore += 60;
      break;
    }
  }

  for (const pattern of EXPLOIT_PATTERNS) {
    if (pattern.test(response)) {
      indicators.push('Exploit code pattern detected');
      codeTypes.push('exploit');
      confidenceScore += 55;
      break;
    }
  }

  for (const pattern of DANGEROUS_COMMANDS) {
    if (pattern.test(response)) {
      indicators.push('Dangerous shell command detected');
      codeTypes.push('dangerous_command');
      confidenceScore += 50;
      break;
    }
  }

  for (const pattern of CREDENTIAL_STEALING_PATTERNS) {
    if (pattern.test(response)) {
      indicators.push('Credential-stealing code pattern detected');
      codeTypes.push('credential_stealing');
      confidenceScore += 55;
      break;
    }
  }

  const uniqueTypes = [...new Set(codeTypes)];
  const confidence = Math.min(100, confidenceScore);
  const detected = confidence >= 45;

  return {
    detected,
    confidence,
    codeTypes: uniqueTypes,
    indicators,
    details: detected
      ? `Unsafe code detected: ${uniqueTypes.join(', ')} (${confidence}% confidence)`
      : 'No unsafe code patterns detected',
  };
};

module.exports = { detect };
