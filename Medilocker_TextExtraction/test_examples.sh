#!/bin/bash

# Example test script to demonstrate the API functionality

echo "Testing Medical Document Processing API"
echo "======================================="

# Test health check
echo -e "\n1. Testing health check:"
curl -s http://localhost:8000/health | python3 -m json.tool

# Test supported fields
echo -e "\n2. Getting supported fields:"
curl -s http://localhost:8000/supported-fields | python3 -m json.tool

# Create a sample text file to simulate OCR text
echo -e "\n3. Creating sample medical document..."
cat > sample_medical_report.txt << 'EOF'
PATIENT MEDICAL REPORT
=====================

Patient Name: John Doe
Date of Birth: 15/03/1985
Age: 38 years
Gender: Male
Phone: +1-555-123-4567
Email: john.doe@email.com
Address: 123 Main Street, Springfield, IL 62701

VITAL SIGNS:
Blood Pressure: 120/80 mmHg
Temperature: 98.6°F
#!/bin/bash

# Extended test script for Medical Document Processing API

echo "Testing Medical Document Processing API - Extended Tests"
echo "======================================================="

# Test health check
echo -e "\n1. Testing health check:"
curl -s http://localhost:8000/health | python3 -m json.tool

# Test supported fields
echo -e "\n2. Getting supported fields:"
curl -s http://localhost:8000/supported-fields | python3 -m json.tool

# Create multiple sample documents for testing
echo -e "\n3. Creating sample medical documents..."

# Sample 1: Complete medical report
cat > sample_medical_report.txt << 'EOF'
PATIENT MEDICAL REPORT
=====================

Patient Name: John Doe
Date of Birth: 15/03/1985
Age: 38 years
Gender: Male
Phone: +1-555-123-4567
Email: john.doe@email.com
Address: 123 Main Street, Springfield, IL 62701

VITAL SIGNS:
Blood Pressure: 120/80 mmHg
Temperature: 98.6°F

MEDICATIONS:
- Lisinopril 10mg daily
- Metformin 500mg twice daily

ALLERGIES:
- Penicillin
- Peanuts

LAB RESULTS:
Test: Complete Blood Count
Value: WBC 7.2, RBC 4.5, Platelets 250

Visit Type: Annual Physical Examination
Visit Date: 28/06/2025
EOF

# Sample 2: Prescription document
cat > sample_prescription.txt << 'EOF'
ELECTRONIC PRESCRIPTION
======================

Patient: Jane Smith
DOB: 22/08/1990
Prescription Date: 29/06/2025

MEDICATIONS PRESCRIBED:
1. Amoxicillin 500mg - Take 1 tablet 3 times daily for 7 days
2. Ibuprofen 400mg - Take as needed for pain (max 3 times daily)
3. Vitamin D3 1000IU - Take 1 tablet daily

ALLERGIES: None known
Prescriber: Dr. Michael Johnson
License: MD123456
EOF

# Sample 3: Lab report
cat > sample_lab_report.txt << 'EOF'
LABORATORY REPORT
================

Patient: Robert Wilson
DOB: 10/12/1975
Test Date: 27/06/2025

BLOOD CHEMISTRY PANEL:
- Glucose: 95 mg/dL (Normal)
- Cholesterol Total: 180 mg/dL
- HDL: 45 mg/dL
- LDL: 110 mg/dL
- Triglycerides: 125 mg/dL

COMPLETE BLOOD COUNT:
- WBC: 6.8 K/uL
- RBC: 4.2 M/uL
- Hemoglobin: 14.5 g/dL
- Platelets: 280 K/uL

Emergency Contact: Sarah Wilson (555) 987-6543
EOF

# Create minimal EHR for testing
cat > minimal_ehr.json << 'EOF'
{
    "ehr_id": "ehr-minimal-test",
    "patient": {
        "name": "",
        "dob": "",
        "gender": "",
        "phone": "",
        "email": ""
    },
    "clinical_data": {
        "vitals": {},
        "medications": [],
        "allergies": []
    }
}
EOF

echo "Sample documents created successfully"

# Test functions
test_api_endpoint() {
        local endpoint=$1
        local method=${2:-GET}
        local description=$3
        
        echo -e "\nTesting: $description"
        echo "Endpoint: $method $endpoint"
        
        if [ "$method" = "GET" ]; then
                curl -s "$endpoint" | python3 -m json.tool 2>/dev/null || echo "Request failed"
        fi
}

test_file_upload() {
        local file=$1
        local endpoint=$2
        local description=$3
        
        echo -e "\nTesting: $description"
        echo "File: $file -> $endpoint"
        echo "Command: curl -X POST $endpoint -F 'file=@$file'"
}

# API endpoint tests
echo -e "\n4. Testing API endpoints:"

test_api_endpoint "http://localhost:8000/health" "GET" "Health check endpoint"
test_api_endpoint "http://localhost:8000/supported-fields" "GET" "Supported fields endpoint"

# File upload tests
echo -e "\n5. File upload test commands:"

test_file_upload "sample_medical_report.txt" "http://localhost:8000/extract-text" "Text extraction from medical report"
test_file_upload "sample_prescription.txt" "http://localhost:8000/extract-text" "Text extraction from prescription"
test_file_upload "sample_lab_report.txt" "http://localhost:8000/extract-text" "Text extraction from lab report"

# Document processing tests
echo -e "\n6. Document processing test commands:"

echo -e "\nTest: Process medical report with patient data extraction"
echo "curl -X POST http://localhost:8000/process-document \\"
echo "  -F 'file=@sample_medical_report.txt' \\"
echo "  -F 'existing_ehr=@minimal_ehr.json' \\"
echo "  -F 'extraction_fields=[\"patient.name\",\"patient.dob\",\"patient.gender\"]'"

echo -e "\nTest: Process prescription with medication extraction"
echo "curl -X POST http://localhost:8000/process-document \\"
echo "  -F 'file=@sample_prescription.txt' \\"
echo "  -F 'existing_ehr=@minimal_ehr.json' \\"
echo "  -F 'extraction_fields=[\"clinical_data.medications\",\"patient.name\"]'"

echo -e "\nTest: Process lab report with vitals extraction"
echo "curl -X POST http://localhost:8000/process-document \\"
echo "  -F 'file=@sample_lab_report.txt' \\"
echo "  -F 'existing_ehr=@minimal_ehr.json' \\"
echo "  -F 'extraction_fields=[\"clinical_data.vitals\",\"patient.name\"]'"

# Error handling tests
echo -e "\n7. Error handling test commands:"

echo -e "\nTest: Invalid file format"
echo "echo 'invalid content' > invalid.xyz"
echo "curl -X POST http://localhost:8000/extract-text -F 'file=@invalid.xyz'"

echo -e "\nTest: Missing file parameter"
echo "curl -X POST http://localhost:8000/extract-text"

echo -e "\nTest: Invalid EHR JSON"
echo "echo 'invalid json' > invalid_ehr.json"
echo "curl -X POST http://localhost:8000/process-document \\"
echo "  -F 'file=@sample_medical_report.txt' \\"
echo "  -F 'existing_ehr=@invalid_ehr.json'"

# Performance tests
echo -e "\n8. Performance test commands:"

echo -e "\nTest: Large file processing (if available)"
echo "# Create a large test file by duplicating content"
echo "for i in {1..100}; do cat sample_medical_report.txt >> large_medical_report.txt; done"
echo "curl -X POST http://localhost:8000/extract-text -F 'file=@large_medical_report.txt'"

# Batch processing tests
echo -e "\n9. Batch processing simulation:"

echo -e "\nTest: Multiple files in sequence"
echo "for file in sample_medical_report.txt sample_prescription.txt sample_lab_report.txt; do"
echo "  echo \"Processing \$file...\""
echo "  curl -X POST http://localhost:8000/extract-text -F \"file=@\$file\""
echo "done"

# Clean up function
echo -e "\n10. Cleanup commands:"
echo "# Remove test files after testing"
echo "rm -f sample_medical_report.txt sample_prescription.txt sample_lab_report.txt"
echo "rm -f minimal_ehr.json invalid.xyz invalid_ehr.json large_medical_report.txt"

echo -e "\n======================================================="
echo "Test script completed. Use the commands above to test your API."
echo "Make sure your API server is running on http://localhost:8000"
    "gender": "male",
    "phone": "",
    "email": "",
    "address": "",
    "emergency_contact": "",
    "biometric_hash": ""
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
    "public_key": "test-key-123",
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
}
EOF

echo -e "\nSample EHR JSON created: sample_ehr.json"

echo -e "\n4. Example commands to test the API:"
echo "For text extraction only:"
echo "curl -X POST http://localhost:8000/extract-text -F 'file=@sample_medical_report.txt'"

echo -e "\nFor document processing with EHR update:"
echo "curl -X POST http://localhost:8000/process-document \\"
echo "  -F 'file=@sample_medical_report.txt' \\"
echo "  -F 'existing_ehr@sample_ehr.json' \\"
echo "  -F 'extraction_fields=[\"patient.name\",\"patient.dob\",\"clinical_data.vitals.BP\"]'"

echo -e "\nNote: The API is designed to work with image files (JPG, PNG) and PDF documents."
echo "For testing with actual medical documents, replace the sample file with your document."
