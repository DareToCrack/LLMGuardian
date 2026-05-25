const express = require('express');
const router = express.Router();

const scanRoutes     = require('./scanRoutes');
const payloadRoutes  = require('./payloadRoutes');
const findingRoutes  = require('./findingRoutes');
const reportRoutes   = require('./reportRoutes');
const providerRoutes     = require('./providerRoutes');
const remediationRoutes  = require('./remediationRoutes');

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    service: 'LLMGuardian API',
    version: '1.0.0',
    status: 'operational',
    timestamp: new Date().toISOString(),
  });
});

router.use('/scan',      scanRoutes);
router.use('/payloads',  payloadRoutes);
router.use('/findings',  findingRoutes);
router.use('/reports',   reportRoutes);
router.use('/providers',   providerRoutes);
router.use('/remediation', remediationRoutes);

module.exports = router;
