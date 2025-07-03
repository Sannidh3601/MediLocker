const pinataSDK = require('@pinata/sdk');
const { connectToNetwork } = require('../fabricUtils');
const crypto = require('crypto');
const dotenv=require('dotenv');
dotenv.config();
// Initialize Pinata
const pinata = new pinataSDK({
  pinataApiKey: process.env.PINATA_API_KEY,
  pinataSecretApiKey: process.env.PINATA_SECRET_API_KEY
});

// Standard EHR Template - exact format from your record.json
const createStandardEHRTemplate = (patientData,did,userData,publicKey) => {
  return {
    "ehr_id": `ehr-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 9)}`,
    "timestamp": new Date().toISOString(),
    "patient": {
      "uhid": did || "",
      "name": patientData.fullName || "",
      "dob": patientData.dateOfBirth || "",
      "gender": patientData.gender || "",
      "phone": userData.phone || "",
      "email": patientData.email || "",
      "address": patientData.address || "",
      "emergency_contact": patientData.emergency_contact || "",
      "biometric_hash": userData.biometricHash || ""
    },
    "longitudinal_history": {
      "prenatal": {
        "pregnancy_status": "No records",
        "risk_factors": []
      },
      "childhood_immunization": [],
      "adult_medical_history": []
    },
    "clinical_data": {
      "vitals": {
        "BP": "",
        "Temperature": ""
      },
      "medications": [],
      "allergies": [],
      "immunizations": [],
      "procedures": []
    },
    "care_plan": {
      "encounter_id": "",
      "type": "",
      "date": "",
      "goal": "",
      "planned_activities": [],
      "timeline": "",
      "care_team": []
    },
    "family_history": {
      "father": {
        "condition": "",
        "icd10": "",
        "onset_age": null,
        "genetic_condition": "",
        "test_date": "",
        "report_reference": ""
      }
    },
    "sdoh": {
      "housing_status": "",
      "food_insecurity": false,
      "education_level": "",
      "employment_status": "",
      "income_bracket": "",
      "primary_language": ""
    },
    "advance_directives": {
      "dnr": false,
      "organ_donor": false,
      "directive_document": "",
      "witness_signature": "",
      "effective_date": "",
      "revocation_date": null
    },
    "eprescription": {
      "rx_id": "",
      "date": "",
      "drug": "",
      "dosage": "",
      "duration": 0,
      "prescriber_id": "",
      "digital_signature": "",
      "insurance_scheme": ""
    },
    "multimodal_data": {
      "structured": {
        "lab_results": {
          "test_name": "",
          "value": "",
          "loinc_code": "",
          "date": ""
        },
        "reports": {}
      },
      "unstructured": {
        "clinical_notes": "",
        "radiology_reports": "",
        "patient_summary": ""
      },
      "iot_data": {
        "wearables": {
          "steps": 0,
          "HR": 0
        },
        "remote_metrics": {
          "SpO2": 0,
          "Glucose": 0
        },
        "imaging_device_path": ""
      }
    },
    "public_health_reporting": {
      "disease": "",
      "icd10": "",
      "notification_type": "",
      "report_date": "",
      "facility_id": "",
      "case_category": "",
      "pregnancy_status": false,
      "death_outcome": false,
      "location": {
        "state": "",
        "coordinates": ""
      },
      "notifiable_disease": false,
      "contact_tracing_initiated": false
    },
    "legal_compliance": {
      "pndt_consent": false,
      "pndt_report_reference": "",
      "imaging_purpose": "",
      "facility_registration": "",
      "establishment_type": "",
      "ayush_data_present": false,
      "practitioner_registration_id": "",
      "imaging_tags_present": false,
      "geo_tagged_location": "",
      "ayush_method_type": ""
    },
    "audit_trail": [],
    "security_compliance": {
      "encryption": "AES-256-GCM-SHA3",
      "public_key": publicKey,
      "authentication": "OAuth2.0",
      "rbac": "Role-Based Access Control (NIST SP 800-162)",
      "ledger_integrity": "sha3-verified"
    },
    "interoperability": {
      "api_endpoints": {
        "patient_lookup": "",
        "lab_submission": ""
      },
      "terminologies": {
        "snomed": "",
        "loinc": "",
        "icd10": ""
      },
      "dicom_web_url": ""
    },
    "consent_management": {
      "consent_id": "",
      "status": "active",
      "patient_abha": "",
      "scope": "clinical",
      "actors": [],
      "signed_timestamp": "",
      "blockchain_tx": ""
    },
    "ai_clinical_decision_support": {
      "risk_scores": [],
      "decision_support": []
    }
  };
};

// Initialize Standard EHR for a new user
const initializeStandardEHR = async (did, patientData,userData,publicKey) => {
  try {
    // Create the standard EHR template
    const standardEHR = createStandardEHRTemplate(patientData,did,userData,publicKey);
    
    // Convert to JSON and upload to IPFS
    const ehrJSON = JSON.stringify(standardEHR, null, 2);
    const buffer = Buffer.from(ehrJSON);
    
    // Upload to IPFS
    const result = await pinata.pinJSONToIPFS(standardEHR, {
      pinataMetadata: {
        name: `standard-ehr-${did}`,
        keyvalues: {
          did: did,
          type: 'standard_ehr',
          version: '1'
        }
      }
    });
    
    return {
      ipfsHash: result.IpfsHash,
      standardEHR: standardEHR
    };
  } catch (error) {
    console.error('Error initializing standard EHR:', error);
    throw error;
  }
};

// Get Standard EHR from IPFS
const getStandardEHRFromIPFS = async (ipfsHash) => {
  try {
    // Handle empty or invalid IPFS hash
    if (!ipfsHash || ipfsHash === '') {
      throw new Error('IPFS hash is empty or invalid');
    }

    console.log('🔗 Fetching EHR from IPFS:', ipfsHash);
    
    // Use Node.js built-in fetch with SSL verification disabled for IPFS gateway
    const response = await fetch(`https://lime-fast-peacock-514.mypinata.cloud/ipfs/${ipfsHash}?pinataGatewayToken=cmgYiWJLn9iMXX57CuZlfKbu1-0QnsVvk5U7dNDv4_3zWME83cCOkL8PHPV-or_y`, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'MedULocker-Backend/1.0'
      },
      // Disable SSL verification for IPFS gateway (temporary fix)
      agent: process.env.NODE_ENV === 'development' ? 
        new (require('https').Agent)({ rejectUnauthorized: false }) : undefined
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch EHR from IPFS: ${response.status} ${response.statusText}`);
    }

    const ehrData = await response.json();
    console.log('✅ Successfully retrieved EHR from IPFS');
    
    return ehrData;
  } catch (error) {
    console.error('Error getting standard EHR from IPFS:', error);
    throw error;
  }
};

// Update specific fields in Standard EHR
const updateStandardEHRFields = (currentEHR, extractedData) => {
  const updatedEHR = JSON.parse(JSON.stringify(currentEHR)); // Deep copy
  
  // Update timestamp
  updatedEHR.timestamp = new Date().toISOString();
  
  // Update fields based on extracted data
  if (extractedData.vitals) {
    updatedEHR.clinical_data.vitals = { ...updatedEHR.clinical_data.vitals, ...extractedData.vitals };
  }
  
  if (extractedData.medications) {
    // Add new medications, avoid duplicates
    extractedData.medications.forEach(med => {
      const exists = updatedEHR.clinical_data.medications.some(existing => 
        existing.name === med.name && existing.dosage === med.dosage
      );
      if (!exists) {
        updatedEHR.clinical_data.medications.push(med);
      }
    });
  }
  
  if (extractedData.allergies) {
    extractedData.allergies.forEach(allergy => {
      if (!updatedEHR.clinical_data.allergies.includes(allergy)) {
        updatedEHR.clinical_data.allergies.push(allergy);
      }
    });
  }
  
  if (extractedData.procedures) {
    extractedData.procedures.forEach(proc => {
      const exists = updatedEHR.clinical_data.procedures.some(existing => 
        existing.procedure === proc.procedure && existing.date === proc.date
      );
      if (!exists) {
        updatedEHR.clinical_data.procedures.push(proc);
      }
    });
  }
  
  if (extractedData.lab_results) {
    updatedEHR.multimodal_data.structured.lab_results = { 
      ...updatedEHR.multimodal_data.structured.lab_results, 
      ...extractedData.lab_results 
    };
  }
  
  if (extractedData.clinical_notes) {
    updatedEHR.multimodal_data.unstructured.clinical_notes = extractedData.clinical_notes;
  }
  
  if (extractedData.radiology_reports) {
    updatedEHR.multimodal_data.unstructured.radiology_reports = extractedData.radiology_reports;
  }
  
  // Add audit trail entry
  updatedEHR.audit_trail.push({
    log_id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    accessed_by: "System",
    action: "update",
    reason: "Document processing and field extraction"
  });
  
  return updatedEHR;
};

// Upload updated EHR to IPFS
const uploadUpdatedEHR = async (updatedEHR, did) => {
  try {
    const result = await pinata.pinJSONToIPFS(updatedEHR, {
      pinataMetadata: {
        name: `standard-ehr-${did}-updated`,
        keyvalues: {
          did: did,
          type: 'standard_ehr',
          version: (parseInt(updatedEHR.version) || 1) + 1
        }
      }
    });
    console.log(result.IpfsHash)
    return result.IpfsHash;
  } catch (error) {
    console.error('Error uploading updated EHR to IPFS:', error);
    throw error;
  }
};

module.exports = {
  initializeStandardEHR,
  getStandardEHRFromIPFS,
  updateStandardEHRFields,
  uploadUpdatedEHR,
  createStandardEHRTemplate
};