const pinataSDK = require('@pinata/sdk');
const { extractFromDocument } = require('../services/textExtractionService');
const { updateStandardEHRFields, uploadUpdatedEHR, getStandardEHRFromIPFS } = require('../services/standardEHRService');
const { connectToNetwork } = require('../fabricUtils');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');
const FormData = require('form-data');

const pinata = new pinataSDK({
  pinataApiKey: process.env.PINATA_API_KEY,
  pinataSecretApiKey: process.env.PINATA_SECRET_API_KEY
});

/**
 * Upload document and optionally update EHR
 */
exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No document provided'
      });
    }

    const {
      patientDID,
      uploaderDID,
      documentType = 'medical_document',
      description = '',
      updateEHR = 'false',
      org = 'Org1'
    } = req.body;

    if (!patientDID || !uploaderDID) {
      return res.status(400).json({
        success: false,
        message: 'patientDID and uploaderDID are required'
      });
    }

    // Generate document hash
    const documentHash = crypto
      .createHash('sha256')
      .update(req.file.buffer)
      .digest('hex');

    // Upload to IPFS
    const tempFilePath = path.join(os.tmpdir(), `${uuidv4()}-${req.file.originalname}`);
    fs.writeFileSync(tempFilePath, req.file.buffer);

    const pinataOptions = {
      pinataMetadata: {
        name: `${documentType}-${req.file.originalname}`,
        keyvalues: {
          patientDID,
          uploaderDID,
          documentType,
          documentHash
        }
      }
    };

    const fileResult = await pinata.pinFromFS(tempFilePath, pinataOptions);
    fs.unlinkSync(tempFilePath);

    // Extract medical data
    const extractedData = await extractFromDocument(req.file.buffer, req.file.mimetype);

    let ehrUpdateResult = null;
    if (updateEHR === 'true' && Object.keys(extractedData).length > 0) {
      try {
        // Get current EHR
        const { contract: getContract, gateway: getGateway } = await connectToNetwork(org, uploaderDID);
        const currentEHRResult = await getContract.evaluateTransaction('GetStandardEHR', patientDID);
        await getGateway.disconnect();

        const currentEHRInfo = JSON.parse(currentEHRResult.toString());
        const currentEHR = await getStandardEHRFromIPFS(currentEHRInfo.ipfsHash);

        // Update EHR with extracted data
        const updatedEHR = updateStandardEHRFields(currentEHR, extractedData);
        const { ipfsHash: newIPFSHash } = await uploadUpdatedEHR(updatedEHR, patientDID);

        // Update blockchain
        const { contract: updateContract, gateway: updateGateway } = await connectToNetwork(org, uploaderDID);
        const updateResult = await updateContract.submitTransaction(
          'UpdateStandardEHR',
          patientDID,
          newIPFSHash,
          uploaderDID,
          `Document upload: ${req.file.originalname}`,
          new Date().toISOString()
        );
        await updateGateway.disconnect();

        ehrUpdateResult = {
          updated: true,
          newIPFSHash,
          result: updateResult.toString()
        };
      } catch (error) {
        console.error('EHR update failed:', error);
        ehrUpdateResult = {
          updated: false,
          error: error.message
        };
      }
    }

    const metadata = {
      filename: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      documentType,
      description,
      documentHash,
      ipfsHash: fileResult.IpfsHash,
      fileUrl: `https://gateway.pinata.cloud/ipfs/${fileResult.IpfsHash}`,
      uploadTimestamp: new Date().toISOString(),
      patientDID,
      uploaderDID,
      extractedData
    };

    res.status(200).json({
      success: true,
      message: 'Document uploaded successfully',
      data: {
        metadata,
        ehrUpdate: ehrUpdateResult
      }
    });

  } catch (error) {
    console.error('Document upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload document',
      error: error.message
    });
  }
};

/**
 * Process document with AI and update patient's EHR
 */
exports.processDocumentAndUpdateEHR = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No document provided'
      });
    }

    const {
      patientDID,
      uploaderDID,
      documentType = 'medical_document',
      org = 'Org1',
      requestorId = 'admin',
      aiServiceUrl = 'http://localhost:8000/process-document',
      updateReason = 'Document processing and EHR update'
    } = req.body;

    if (!patientDID) {
      return res.status(400).json({
        success: false,
        message: 'patientDID is required'
      });
    }

    console.log('🏥 Starting document processing workflow for:', patientDID);

    // Step 1: Get current EHR from blockchain
    console.log('📋 Step 1: Retrieving current EHR from blockchain...');
    const { contract, gateway } = await connectToNetwork(org, requestorId);
    const ehrResult = await contract.evaluateTransaction('GetStandardEHR', patientDID);
    const ehrInfo = JSON.parse(ehrResult.toString());
    console.log('📄 Current EHR info:', ehrInfo);
    if (!ehrInfo.ipfsHash) {
      await gateway.disconnect();
      return res.status(400).json({
        success: false,
        message: 'No EHR found for patient. Please create EHR first.'
      });
    }

    // Step 2: Get existing EHR from IPFS
    console.log('🔗 Step 2: Retrieving EHR from IPFS:', ehrInfo.ipfsHash);
    const existingEHR = await getStandardEHRFromIPFS(ehrInfo.ipfsHash);

    // Step 3: Determine extraction fields based on document type
    const extractionFields = getExtractionFieldsByDocumentType(documentType);
    console.log('🎯 Step 3: Extraction fields for', documentType, ':', extractionFields);

    // Step 4: Process document with AI service
    console.log('🤖 Step 4: Processing document with AI service...');
    const aiResponse = await processDocumentWithAI(
      req.file,
      existingEHR,
      extractionFields,
      aiServiceUrl
    );

    if (!aiResponse.success) {
      await gateway.disconnect();
      return res.status(500).json({
        success: false,
        message: 'AI document processing failed',
        error: aiResponse.error
      });
    }

    // Step 5: Upload updated EHR to IPFS
    console.log('📤 Step 5: Uploading updated EHR to IPFS...');
    console.log(aiResponse.updated_ehr,
      patientDID);
    const newIPFSHash = await uploadUpdatedEHR(
      aiResponse.updated_ehr,
      patientDID
    );

    console.log('⛓️ Step 6: Updating blockchain with new IPFS hash...');
    let updateResult=null;
try {
  console.log('Transaction parameters:');
  console.log('- patientDID:', patientDID);
  console.log('- newIPFSHash:', newIPFSHash);
  console.log('- uploaderDID:', uploaderDID || requestorId);
  console.log('- updateReason:', updateReason);
  console.log('- timestamp:', new Date().toISOString());

  // Validate parameters before submission
  if (!patientDID || !newIPFSHash) {
    throw new Error('Missing required parameters for blockchain update');
  }

   updateResult = await contract.submitTransaction(
    'UpdateStandardEHR',
    patientDID,
    newIPFSHash,
    uploaderDID || requestorId,
    updateReason,
    new Date().toISOString()
  );

  console.log('✅ Blockchain update successful');
  
  
} catch (blockchainError) {
  console.error('❌ Blockchain update failed:', blockchainError);
  
  // Disconnect gateway in case of error
  try {
    await gateway.disconnect();
  } catch (disconnectError) {
    console.error('Gateway disconnect error:', disconnectError);
  }

  // Return error but indicate IPFS upload was successful
  return res.status(500).json({
    success: false,
    message: 'Document processed and uploaded to IPFS, but blockchain update failed',
    error: blockchainError.message,
    data: {
      patientDID,
      documentType,
      workflow: {
        step1_ehrRetrieval: { success: true, currentIPFSHash: ehrInfo.ipfsHash },
        step2_ipfsRetrieval: { success: true, ehrVersion: existingEHR.version || 'unknown' },
        step3_fieldMapping: { success: true, fieldsIdentified: extractionFields.length },
        step4_aiProcessing: { 
          success: true, 
          fieldsExtracted: Object.keys(aiResponse.extracted_fields).length,
          confidence: aiResponse.processing_info?.overall_confidence || 0
        },
        step5_ipfsUpload: { success: true, newIPFSHash },
        step6_blockchainUpdate: { success: false, error: blockchainError.message }
      },
      extractedData: aiResponse.extracted_fields,
      newIPFSHash: newIPFSHash,
      note: "Document processed and stored in IPFS. Manual blockchain update may be required."
    }
  });
}

    await gateway.disconnect();

    // Step 7: Create audit trail
    const auditEntry = {
      timestamp: new Date().toISOString(),
      action: 'document_processed_and_ehr_updated',
      documentType,
      fieldsExtracted: aiResponse.extracted_fields,
      extractionConfidence: aiResponse.processing_info?.overall_confidence || 0,
      oldIPFSHash: ehrInfo.ipfsHash,
      newIPFSHash,
      uploaderDID: uploaderDID || requestorId,
      aiExplanation: aiResponse.xai_explanation
    };

    console.log('✅ Document processing workflow completed successfully!');

    res.status(200).json({
      success: true,
      message: 'Document processed and EHR updated successfully',
      data: {
        patientDID,
        documentType,
        workflow: {
          step1_ehrRetrieval: { success: true, currentIPFSHash: ehrInfo.ipfsHash },
          step2_ipfsRetrieval: { success: true, ehrVersion: existingEHR.version || 'unknown' },
          step3_fieldMapping: { success: true, fieldsIdentified: extractionFields.length },
          step4_aiProcessing: { 
            success: true, 
            fieldsExtracted: Object.keys(aiResponse.extracted_fields).length,
            confidence: aiResponse.processing_info?.overall_confidence || 0
          },
          step5_ipfsUpload: { success: true, newIPFSHash },
          step6_blockchainUpdate: { success: true, updateResult: updateResult.toString() }
        },
        extractedData: aiResponse.extracted_fields,
        updatedEHR: {
          ipfsHash: newIPFSHash,
          version: ehrInfo.version + 1,
          lastUpdated: new Date().toISOString()
        },
        aiInsights: {
          overallConfidence: aiResponse.processing_info?.overall_confidence || 0,
          fieldsProcessed: aiResponse.xai_explanation?.total_fields_attempted || 0,
          fieldsExtracted: aiResponse.xai_explanation?.total_fields_extracted || 0,
          recommendations: aiResponse.xai_explanation?.recommendations || [],
          riskFlags: aiResponse.xai_explanation?.risk_flags || []
        },
        auditTrail: auditEntry
      }
    });

  } catch (error) {
    console.error('❌ Document processing workflow failed:', error);
    res.status(500).json({
      success: false,
      message: 'Document processing workflow failed',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

/**
 * Get document from IPFS
 */
exports.getDocument = async (req, res) => {
  try {
    const { ipfsHash } = req.params;
    
    const fileUrl = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
    
    res.status(200).json({
      success: true,
      data: {
        ipfsHash,
        fileUrl
      }
    });

  } catch (error) {
    console.error('Error retrieving document:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve document',
      error: error.message
    });
  }
};

/**
 * Get all documents for a specific user
 */
exports.getUserDocuments = async (req, res) => {
  try {
    const { did } = req.params;
    const { org = 'Org1', page = 1, limit = 10 } = req.query;

    // Mock documents for now - replace with actual database/blockchain query
    const mockDocuments = [
      {
        documentId: `doc-${Date.now()}-1`,
        filename: 'lab_report_2025.pdf',
        documentType: 'lab_report',
        ipfsHash: 'QmExampleHash1',
        uploadedAt: new Date().toISOString(),
        uploaderDID: did,
        patientDID: did,
        fileUrl: `https://gateway.pinata.cloud/ipfs/QmExampleHash1`,
        description: 'Blood test results'
      },
      {
        documentId: `doc-${Date.now()}-2`,
        filename: 'prescription_2025.pdf',
        documentType: 'prescription',
        ipfsHash: 'QmExampleHash2',
        uploadedAt: new Date().toISOString(),
        uploaderDID: did,
        patientDID: did,
        fileUrl: `https://gateway.pinata.cloud/ipfs/QmExampleHash2`,
        description: 'Monthly prescription'
      }
    ];

    res.status(200).json({
      success: true,
      message: `Documents retrieved for user ${did}`,
      data: {
        documents: mockDocuments,
        pagination: {
          currentPage: parseInt(page),
          totalPages: 1,
          totalDocuments: mockDocuments.length,
          hasNext: false,
          hasPrev: false
        }
      }
    });

  } catch (error) {
    console.error('Error retrieving user documents:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user documents',
      error: error.message
    });
  }
};

/**
 * Get all documents for a specific patient
 */
exports.getPatientDocuments = async (req, res) => {
  try {
    const { patientDID } = req.params;
    const { 
      org = 'Org1', 
      requesterDID,
      documentType,
      startDate,
      endDate,
      page = 1,
      limit = 10 
    } = req.query;

    if (!requesterDID) {
      return res.status(400).json({
        success: false,
        message: 'requesterDID is required to access patient documents'
      });
    }

    // Check if requester has permission to access patient documents
    const hasPermission = await checkDocumentAccess(requesterDID, patientDID);
    
    if (!hasPermission && requesterDID !== patientDID) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: No permission to view patient documents'
      });
    }

    // Mock patient documents with filtering
    let mockDocuments = [
      {
        documentId: `patient-doc-${Date.now()}-1`,
        filename: 'mri_scan_2025.dcm',
        documentType: 'imaging',
        ipfsHash: 'QmPatientHash1',
        uploadedAt: '2025-06-27T08:00:00.000Z',
        uploaderDID: 'did:doctor:radiologist123',
        patientDID: patientDID,
        fileUrl: `https://gateway.pinata.cloud/ipfs/QmPatientHash1`,
        description: 'Brain MRI scan',
        extractedData: {
          findings: 'Normal brain structure',
          recommendations: 'Follow-up in 6 months'
        }
      },
      {
        documentId: `patient-doc-${Date.now()}-2`,
        filename: 'blood_work_2025.pdf',
        documentType: 'lab_report',
        ipfsHash: 'QmPatientHash2',
        uploadedAt: '2025-06-26T14:30:00.000Z',
        uploaderDID: 'did:lab:technician456',
        patientDID: patientDID,
        fileUrl: `https://gateway.pinata.cloud/ipfs/QmPatientHash2`,
        description: 'Complete blood count',
        extractedData: {
          results: {
            hemoglobin: '14.2 g/dL',
            wbc_count: '6800/μL',
            platelet_count: '285000/μL'
          }
        }
      }
    ];

    // Apply filters
    if (documentType) {
      mockDocuments = mockDocuments.filter(doc => doc.documentType === documentType);
    }

    if (startDate) {
      mockDocuments = mockDocuments.filter(doc => new Date(doc.uploadedAt) >= new Date(startDate));
    }

    if (endDate) {
      mockDocuments = mockDocuments.filter(doc => new Date(doc.uploadedAt) <= new Date(endDate));
    }

    res.status(200).json({
      success: true,
      message: `Documents retrieved for patient ${patientDID}`,
      data: {
        patientDID,
        requesterDID,
        documents: mockDocuments,
        filters: {
          documentType,
          startDate,
          endDate
        },
        pagination: {
          currentPage: parseInt(page),
          totalPages: 1,
          totalDocuments: mockDocuments.length,
          hasNext: false,
          hasPrev: false
        }
      }
    });

  } catch (error) {
    console.error('Error retrieving patient documents:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve patient documents',
      error: error.message
    });
  }
};

// Helper function to determine extraction fields based on document type
function getExtractionFieldsByDocumentType(documentType) {
  const fieldMappings = {
    'blood_pressure_report': [
      'clinical_data.vitals.BP',
      'patient.name',
      'patient.dob',
      'clinical_data.vitals.Temperature'
    ],
    'lab_report': [
      'multimodal_data.structured.lab_results.test_name',
      'multimodal_data.structured.lab_results.value',
      'multimodal_data.structured.lab_results.date',
      'patient.name',
      'patient.dob'
    ],
    'prescription': [
      'eprescription.drug',
      'eprescription.dosage',
      'eprescription.duration',
      'eprescription.prescriber_id',
      'patient.name'
    ],
    'radiology_report': [
      'multimodal_data.unstructured.radiology_reports',
      'multimodal_data.structured.reports',
      'patient.name',
      'patient.dob'
    ],
    'discharge_summary': [
      'multimodal_data.unstructured.clinical_notes',
      'clinical_data.medications',
      'clinical_data.procedures',
      'care_plan.goal',
      'patient.name'
    ],
    'medical_document': [
      'patient.name',
      'patient.dob',
      'clinical_data.vitals.BP',
      'clinical_data.vitals.Temperature',
      'multimodal_data.unstructured.clinical_notes'
    ]
  };

  return fieldMappings[documentType] || fieldMappings['medical_document'];
}

// Helper function to process document with AI service
async function processDocumentWithAI(file, existingEHR, extractionFields, aiServiceUrl) {
  try {
    const formData = new FormData();
    
    // Add file
    formData.append('file', file.buffer, {
      filename: file.originalname,
      contentType: file.mimetype
    });
    
    // Add existing EHR as JSON string
    formData.append('existing_ehr', JSON.stringify(existingEHR));
    
    // Add extraction fields as JSON array string
    formData.append('extraction_fields', JSON.stringify(extractionFields));
    
    // Add explanation flag
    formData.append('include_explanation', 'true');

    console.log('🚀 Sending request to AI service:', aiServiceUrl);
    console.log('📄 File:', file.originalname, '(', file.size, 'bytes)');
    console.log('🎯 Extraction fields:', extractionFields);

    const response = await axios.post(aiServiceUrl, formData, {
      headers: {
        ...formData.getHeaders(),
        'Accept': 'application/json'
      },
      timeout: 60000, // 60 seconds timeout
      maxContentLength: 50 * 1024 * 1024, // 50MB max
      maxBodyLength: 50 * 1024 * 1024
    });

    console.log('✅ AI service response received');
    return {
      success: true,
      ...response.data
    };

  } catch (error) {
    console.error('❌ AI service error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    
    return {
      success: false,
      error: error.message,
      details: error.response?.data || null
    };
  }
}

// Helper function (mock implementation)
async function checkDocumentAccess(requesterDID, patientDID) {
  // This would integrate with your blockchain access control system
  // For now, return true for testing
  return true;
}

module.exports = exports;