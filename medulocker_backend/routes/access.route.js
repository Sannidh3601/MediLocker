const express = require('express');
const router = express.Router();
const accessController = require('../controllers/accessController');

// Access management routes
router.post('/request', accessController.requestEHRAccess);
router.put('/request/:requestID/respond', accessController.respondToAccessRequest);
router.get('/check/:providerDID/:patientDID', accessController.checkEHRAccess);
router.get('/permissions/:patientDID', accessController.getPatientAccessPermissions);
router.get('/requests/:patientDID', accessController.getPatientAccessRequests);
router.delete('/permission/:permissionID', accessController.revokeEHRAccess);
router.get('/logs/:did', accessController.getAccessLogs);

module.exports = router;