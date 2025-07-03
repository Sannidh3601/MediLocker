const express = require('express');
const router = express.Router();
const ehrController = require('../controllers/ehrController');

// Standard EHR management routes
router.get('/:did', ehrController.getStandardEHR);
router.put('/:did', ehrController.updateStandardEHR);
router.get('/:did/history', ehrController.getEHRUpdateHistory);
router.get('/:patientDID/with-permission', ehrController.getStandardEHRWithPermission);

module.exports = router;