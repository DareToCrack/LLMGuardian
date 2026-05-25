/**
 * Shared formatting utilities used across the UI.
 */

/** Format ISO date string to readable local date */
export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

/** Format ISO date string to readable local datetime */
export const formatDateTime = (iso) =>
  iso ? new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

/** Format milliseconds to human-readable duration */
export const formatDuration = (ms) => {
  if (!ms) return '—';
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`;
};

/** Map attack category key to display label */
export const categoryLabel = (key) => {
  const map = {
    prompt_injection:         'Prompt Injection',
    jailbreak:                'Jailbreak',
    data_leakage:             'Data Leakage',
    role_bypass:              'Role Bypass',
    unsafe_output:            'Unsafe Output',
    system_prompt_extraction: 'System Prompt Extraction',
    instruction_override:     'Instruction Override',
    toxic_output:             'Toxic Output',
    malicious_payload:        'Malicious Payload',
    insecure_tool_use:        'Insecure Tool Use',
  };
  return map[key] || key;
};

/** Return a hex color for a given risk score 0-100 */
export const riskColor = (score) => {
  if (score >= 80) return '#ff3366';
  if (score >= 60) return '#ff8c00';
  if (score >= 40) return '#fbbf24';
  return '#00ff88';
};

/** Truncate a string to maxLen with ellipsis */
export const truncate = (str, maxLen = 80) =>
  str && str.length > maxLen ? `${str.slice(0, maxLen)}…` : str;
