import requests
import json

# Example EHR data
example_ehr = {
    "ehr_id": "ehr-2025-85timr4lf",
    "timestamp": "2025-06-28T03:41:42.665Z",
    "patient": {
        "uhid": "did:patient:test123",
        "name": "",
        "dob": "",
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
            "onset_age": None,
            "genetic_condition": "",
            "test_date": "",
            "report_reference": ""
        }
    },
    "sdoh": {
        "housing_status": "",
        "food_insecurity": False,
        "education_level": "",
        "employment_status": "",
        "income_bracket": "",
        "primary_language": ""
    },
    "advance_directives": {
        "dnr": False,
        "organ_donor": False,
        "directive_document": "",
        "witness_signature": "",
        "effective_date": "",
        "revocation_date": None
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
        "pregnancy_status": False,
        "death_outcome": False,
        "location": {
            "state": "",
            "coordinates": ""
        },
        "notifiable_disease": False,
        "contact_tracing_initiated": False
    },
    "legal_compliance": {
        "pndt_consent": False,
        "pndt_report_reference": "",
        "imaging_purpose": "",
        "facility_registration": "",
        "establishment_type": "",
        "ayush_data_present": False,
        "practitioner_registration_id": "",
        "imaging_tags_present": False,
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

def test_health_check():
    """Test health check endpoint"""
    response = requests.get("http://localhost:8000/health")
    print("Health Check:", response.json())
    return response.status_code == 200

def test_supported_fields():
    """Test supported fields endpoint"""
    response = requests.get("http://localhost:8000/supported-fields")
    print("Supported Fields:", response.json())
    return response.status_code == 200

def test_extract_text(file_path):
    """Test text extraction endpoint"""
    with open(file_path, 'rb') as f:
        files = {'file': f}
        response = requests.post("http://localhost:8000/extract-text", files=files)
        print("Extract Text Response:", response.json())
        return response.status_code == 200

def test_process_document(file_path, specific_fields=None):
    """Test document processing endpoint"""
    with open(file_path, 'rb') as f:
        files = {'file': f}
        data = {
            'existing_ehr': json.dumps(example_ehr)
        }
        
        if specific_fields:
            data['extraction_fields'] = json.dumps(specific_fields)
        
        response = requests.post("http://localhost:8000/process-document", files=files, data=data)
        print("Process Document Response:", response.json())
        return response.status_code == 200

if __name__ == "__main__":
    print("Testing Medical Document Processing API...")
    
    # Test health check
    print("\n1. Testing health check...")
    test_health_check()
    
    # Test supported fields
    print("\n2. Testing supported fields...")
    test_supported_fields()
    
    # Note: For file testing, you would need actual image or PDF files
    print("\n3. To test file processing, use:")
    print("test_extract_text('path/to/your/document.pdf')")
    print("test_process_document('path/to/your/document.pdf', ['patient.name', 'patient.dob'])")
    
    print("\nExample curl commands:")
    print("curl -X GET http://localhost:8000/health")
    print("curl -X GET http://localhost:8000/supported-fields")
    print("curl -X POST http://localhost:8000/extract-text -F 'file=@document.pdf'")
    
    example_curl = f"""curl -X POST "http://localhost:8000/process-document" \\
  -F "file=@document.pdf" \\
  -F "existing_ehr='{json.dumps(example_ehr)}'" \\
  -F "extraction_fields=['patient.name','patient.dob']" """
    
    print(f"\n{example_curl}")
