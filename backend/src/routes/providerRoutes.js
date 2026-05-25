const express = require('express');
const router  = express.Router();
const { getProviders, validateKey } = require('../controllers/providerController');

router.get('/',          getProviders);
router.post('/validate', validateKey);

module.exports = router;
