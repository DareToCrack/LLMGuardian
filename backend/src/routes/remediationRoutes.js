const express = require('express');
const router = express.Router();
const { getLibrary, getByCategory, getForFinding, getForScan } = require('../controllers/remediationController');

router.get('/library',           getLibrary);
router.get('/category/:category', getByCategory);
router.get('/finding/:id',       getForFinding);
router.get('/scan/:scanId',      getForScan);

module.exports = router;
