const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const {
  startScan,
  getScanHistory,
  getScanById,
  deleteScan,
  getScanStats,
} = require('../controllers/scanController');

// GET /api/v1/scan/stats
router.get('/stats', getScanStats);

// GET /api/v1/scan/history
router.get('/history', getScanHistory);

// GET /api/v1/scan/:id
router.get('/:id', getScanById);

// POST /api/v1/scan/start
router.post(
  '/start',
  [
    body('targetName').notEmpty().withMessage('Target name is required'),
    body('targetEndpoint').isURL().withMessage('Valid target endpoint URL is required'),
    body('attackCategories').isArray({ min: 1 }).withMessage('Select at least one attack category'),
  ],
  validate,
  startScan
);

// DELETE /api/v1/scan/:id
router.delete('/:id', deleteScan);

module.exports = router;
