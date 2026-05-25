const express = require('express');
const router = express.Router();
const {
  getPayloads,
  getPayloadLibrary,
  getPayloadById,
  createPayload,
} = require('../controllers/payloadController');

router.get('/', getPayloads);
router.get('/library', getPayloadLibrary);
router.get('/:id', getPayloadById);
router.post('/', createPayload);

module.exports = router;
