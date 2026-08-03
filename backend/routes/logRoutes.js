const express = require('express');
const router = express.Router();
const logController = require('../controllers/logController');

router.get('/', logController.getAllLogs);
router.get('/device/:deviceId', logController.getLogsByDevice);

module.exports = router;