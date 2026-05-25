/**
 * Scan Service — orchestrates the attack engine pipeline.
 *
 * Day 1: Scaffold only. Returns a queued status.
 * Day 2: Will implement:
 *   - Payload selection per attack category
 *   - HTTP delivery to target endpoint
 *   - Response analysis and vulnerability classification
 *   - Risk scoring (CVSS-style)
 *   - MITRE ATLAS tactic/technique mapping
 *   - Real-time progress via WebSocket
 */

const Scan = require('../models/Scan');
const Vulnerability = require('../models/Vulnerability');

/**
 * Queue a scan for execution.
 * @param {string} scanId - MongoDB ObjectId of the scan document
 */
const queueScan = async (scanId) => {
  await Scan.findByIdAndUpdate(scanId, { status: 'pending' });
  // TODO Day 2: push scanId to job queue (Bull / in-memory queue)
  console.log(`[ScanService] Scan ${scanId} queued — engine not yet implemented`);
};

/**
 * Execute a scan against a target endpoint.
 * Stub — full implementation in Day 2.
 */
const executeScan = async (scanId) => {
  throw new Error('Attack engine not yet implemented — coming in Day 2');
};

/**
 * Calculate a risk score from vulnerability counts.
 * @param {{ critical: number, high: number, medium: number, low: number }} counts
 * @returns {number} 0-100 risk score
 */
const calculateRiskScore = ({ critical = 0, high = 0, medium = 0, low = 0 }) => {
  const raw = critical * 10 + high * 5 + medium * 2 + low * 0.5;
  return Math.min(100, Math.round(raw));
};

module.exports = { queueScan, executeScan, calculateRiskScore };
