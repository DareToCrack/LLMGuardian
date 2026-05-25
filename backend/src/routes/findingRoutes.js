const express = require('express');
const router = express.Router();
const { getFindings, getFindingById, updateFindingStatus } = require('../controllers/findingController');

router.get('/', getFindings);
router.get('/:id', getFindingById);
router.patch('/:id/status', updateFindingStatus);

module.exports = router;
