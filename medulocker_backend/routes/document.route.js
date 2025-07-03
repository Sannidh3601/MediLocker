const express = require('express');
const router = express.Router();
const multer = require('multer');
const documentController = require('../controllers/documentController');

// Configure multer for file upload
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Document management routes
router.post('/upload', upload.single('file'), documentController.uploadDocument);
router.get('/:ipfsHash', documentController.getDocument);

// NEW: Document processing and EHR update route
router.post('/process-and-update-ehr', upload.single('file'), documentController.processDocumentAndUpdateEHR);

// User and patient document routes
router.get('/user/:did', documentController.getUserDocuments);
router.get('/patient/:patientDID', documentController.getPatientDocuments);

module.exports = router;