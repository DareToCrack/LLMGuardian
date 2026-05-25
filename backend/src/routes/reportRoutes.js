const express = require('express');
const router = express.Router();
const { getReports, getReportById, generateReport, exportReport } = require('../controllers/reportController');

router.get('/', getReports);
router.get('/:id', getReportById);
router.post('/generate', generateReport);
router.get('/:scanId/export', exportReport);

module.exports = router;
