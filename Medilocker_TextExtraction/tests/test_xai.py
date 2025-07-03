import pytest
import requests
import json
import tempfile
import os
from unittest.mock import Mock, patch, MagicMock
from typing import Dict, Any
import time

# filepath: /home/naagaraj/Development/Medilocker_TextExtraction/tests/test_xai.py

BASE_URL = "http://localhost:8000"

@pytest.fixture
def sample_medical_report():
    """Fixture providing sample medical report text"""
    return """
    PATIENT MEDICAL REPORT
    =====================
    
    Patient Name: John Smith
    Date of Birth: 15/05/1980
    Age: 43 years
    Gender: Male
    Phone: +1-555-123-4567
    Email: john.smith@email.com
    
    VITAL SIGNS:
    Blood Pressure: 120/80 mmHg
    Temperature: 98.6°F
    Heart Rate: 72 bpm
    
    MEDICATIONS:
    - Lisinopril 10mg daily
    - Metformin 500mg twice daily
    - Aspirin 81mg daily
    
    ALLERGIES:
    - Penicillin
    - Shellfish
    
    LAB RESULTS:
    Test: Complete Blood Count
    Value: WBC 7.2, RBC 4.5, Platelets 250
    
    Visit Type: Annual Physical
    Visit Date: 15/12/2024
    """

@pytest.fixture
def minimal_ehr():
    """Fixture providing minimal EHR structure"""
    return {
        "ehr_id": "test-ehr-001",
        "patient": {
            "name": "",
            "dob": "",
            "gender": "",
            "phone": "",
            "email": ""
        },
        "clinical_data": {
            "vitals": {
                "BP": "",
                "Temperature": "",
                "HR": ""
            },
            "medications": [],
            "allergies": []
        }
    }

@pytest.fixture
def extraction_fields():
    """Fixture providing standard extraction fields"""
    return [
        "patient.name",
        "patient.dob",
        "patient.gender",
        "patient.phone",
        "clinical_data.vitals.BP",
        "clinical_data.vitals.Temperature",
        "clinical_data.medications",
        "clinical_data.allergies"
    ]

@pytest.fixture
def mock_xai_response():
    """Mock XAI response for testing"""
    return {
        "extracted_fields": {
            "patient.name": "John Smith",
            "patient.dob": "15/05/1980",
            "patient.gender": "Male",
            "patient.phone": "+1-555-123-4567"
        },
        "xai_explanation": {
            "overall_confidence": 0.92,
            "extraction_evidence": {
                "patient.name": {
                    "confidence": 0.95,
                    "source_text": "Patient Name: John Smith",
                    "reasoning": "Direct pattern match for patient name field"
                },
                "patient.dob": {
                    "confidence": 0.90,
                    "source_text": "Date of Birth: 15/05/1980",
                    "reasoning": "Date pattern recognition"
                }
            }
        },
        "updated_ehr": {
            "ehr_id": "test-ehr-001",
            "patient": {
                "name": "John Smith",
                "dob": "15/05/1980",
                "gender": "Male",
                "phone": "+1-555-123-4567",
                "email": ""
            }
        }
    }

class TestXAIModule:
    """Test XAI module functionality with mocks"""
    
    @patch('requests.post')
    def test_document_processing_with_xai_mock(self, mock_post, sample_medical_report, minimal_ehr, extraction_fields, mock_xai_response):
        """Test document processing with XAI using mocked response"""
        # Configure mock response
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = mock_xai_response
        mock_post.return_value = mock_response
        
        # Simulate API call
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write(sample_medical_report)
            temp_file = f.name
        
        try:
            with open(temp_file, 'rb') as file:
                files = {'file': file}
                data = {
                    'existing_ehr': json.dumps(minimal_ehr),
                    'extraction_fields': json.dumps(extraction_fields),
                    'include_explanation': 'true'
                }
                
                # This would be the actual API call
                response = requests.post(f"{BASE_URL}/process-document", files=files, data=data)
                
                # Assertions
                assert response.status_code == 200
                result = response.json()
                assert "xai_explanation" in result
                assert "overall_confidence" in result["xai_explanation"]
                assert result["xai_explanation"]["overall_confidence"] >= 0.8
        finally:
            os.unlink(temp_file)
    
    def test_xai_explanation_structure(self, mock_xai_response):
        """Test XAI explanation structure"""
        xai_explanation = mock_xai_response["xai_explanation"]
        
        # Check required fields
        assert "overall_confidence" in xai_explanation
        assert "extraction_evidence" in xai_explanation
        assert isinstance(xai_explanation["overall_confidence"], (int, float))
        assert 0 <= xai_explanation["overall_confidence"] <= 1
        
        # Check evidence structure
        evidence = xai_explanation["extraction_evidence"]
        for field, details in evidence.items():
            assert "confidence" in details
            assert "source_text" in details
            assert "reasoning" in details
            assert isinstance(details["confidence"], (int, float))
    
    def test_xai_confidence_thresholds(self, mock_xai_response):
        """Test XAI confidence threshold validation"""
        evidence = mock_xai_response["xai_explanation"]["extraction_evidence"]
        
        high_confidence_fields = []
        low_confidence_fields = []
        
        for field, details in evidence.items():
            if details["confidence"] >= 0.8:
                high_confidence_fields.append(field)
            else:
                low_confidence_fields.append(field)
        
        # Ensure we have some high confidence extractions
        assert len(high_confidence_fields) > 0
        
        # Check that high confidence fields have meaningful source text
        for field in high_confidence_fields:
            assert len(evidence[field]["source_text"]) > 0
            assert len(evidence[field]["reasoning"]) > 0

class TestXAIErrorHandling:
    """Test XAI error handling scenarios"""
    
    @patch('requests.post')
    def test_xai_with_empty_document(self, mock_post, minimal_ehr, extraction_fields):
        """Test XAI handling of empty documents"""
        # Mock error response
        mock_response = Mock()
        mock_response.status_code = 400
        mock_response.json.return_value = {"error": "Empty document provided"}
        mock_post.return_value = mock_response
        
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write("")  # Empty file
            temp_file = f.name
        
        try:
            with open(temp_file, 'rb') as file:
                files = {'file': file}
                data = {
                    'existing_ehr': json.dumps(minimal_ehr),
                    'extraction_fields': json.dumps(extraction_fields),
                    'include_explanation': 'true'
                }
                
                response = requests.post(f"{BASE_URL}/process-document", files=files, data=data)
                assert response.status_code == 400
        finally:
            os.unlink(temp_file)
    
    @patch('requests.post')
    def test_xai_with_invalid_fields(self, mock_post, sample_medical_report, minimal_ehr):
        """Test XAI handling of invalid extraction fields"""
        mock_response = Mock()
        mock_response.status_code = 422
        mock_response.json.return_value = {"error": "Invalid extraction fields"}
        mock_post.return_value = mock_response
        
        invalid_fields = ["invalid.field.path", "another.invalid.field"]
        
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write(sample_medical_report)
            temp_file = f.name
        
        try:
            with open(temp_file, 'rb') as file:
                files = {'file': file}
                data = {
                    'existing_ehr': json.dumps(minimal_ehr),
                    'extraction_fields': json.dumps(invalid_fields),
                    'include_explanation': 'true'
                }
                
                response = requests.post(f"{BASE_URL}/process-document", files=files, data=data)
                assert response.status_code == 422
        finally:
            os.unlink(temp_file)

class TestXAIPerformance:
    """Test XAI performance characteristics"""
    
    @patch('requests.post')
    def test_xai_response_time(self, mock_post, sample_medical_report, minimal_ehr, extraction_fields, mock_xai_response):
        """Test XAI response time requirements"""
        
        # Mock with delay to simulate processing time
        def delayed_response(*args, **kwargs):
            time.sleep(0.1)  # Simulate 100ms processing
            mock_response = Mock()
            mock_response.status_code = 200
            mock_response.json.return_value = mock_xai_response
            return mock_response
        
        mock_post.side_effect = delayed_response
        
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write(sample_medical_report)
            temp_file = f.name
        
        try:
            start_time = time.time()
            
            with open(temp_file, 'rb') as file:
                files = {'file': file}
                data = {
                    'existing_ehr': json.dumps(minimal_ehr),
                    'extraction_fields': json.dumps(extraction_fields),
                    'include_explanation': 'true'
                }
                
                response = requests.post(f"{BASE_URL}/process-document", files=files, data=data)
                
            end_time = time.time()
            processing_time = end_time - start_time
            
            assert response.status_code == 200
            # Ensure processing completes within reasonable time (adjust as needed)
            assert processing_time < 5.0  # 5 seconds max
        finally:
            os.unlink(temp_file)
    
    @patch('requests.post')
    def test_xai_large_document_handling(self, mock_post, minimal_ehr, extraction_fields, mock_xai_response):
        """Test XAI with large documents"""
        # Create large document
        large_text = """
        PATIENT MEDICAL REPORT
        =====================
        """ + "Additional medical data. " * 500  # Large document
        
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = mock_xai_response
        mock_post.return_value = mock_response
        
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write(large_text)
            temp_file = f.name
        
        try:
            with open(temp_file, 'rb') as file:
                files = {'file': file}
                data = {
                    'existing_ehr': json.dumps(minimal_ehr),
                    'extraction_fields': json.dumps(extraction_fields),
                    'include_explanation': 'true'
                }
                
                response = requests.post(f"{BASE_URL}/process-document", files=files, data=data)
                assert response.status_code == 200
        finally:
            os.unlink(temp_file)

class TestXAIEdgeCases:
    """Test XAI edge cases and special scenarios"""
    
    @patch('requests.post')
    def test_xai_with_ambiguous_data(self, mock_post, minimal_ehr, extraction_fields):
        """Test XAI handling of ambiguous medical data"""
        ambiguous_text = """
        Patient: John or Jane Smith
        DOB: 15/05/1980 or 20/03/1985
        Gender: Not specified
        """
        
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "extracted_fields": {
                "patient.name": "John Smith",
                "patient.dob": "15/05/1980"
            },
            "xai_explanation": {
                "overall_confidence": 0.6,  # Lower confidence due to ambiguity
                "extraction_evidence": {
                    "patient.name": {
                        "confidence": 0.7,
                        "source_text": "Patient: John or Jane Smith",
                        "reasoning": "Ambiguous name field, selected first option"
                    }
                },
                "warnings": ["Ambiguous data detected in name field"]
            }
        }
        mock_post.return_value = mock_response
        
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write(ambiguous_text)
            temp_file = f.name
        
        try:
            with open(temp_file, 'rb') as file:
                files = {'file': file}
                data = {
                    'existing_ehr': json.dumps(minimal_ehr),
                    'extraction_fields': json.dumps(extraction_fields),
                    'include_explanation': 'true'
                }
                
                response = requests.post(f"{BASE_URL}/process-document", files=files, data=data)
                result = response.json()
                
                assert response.status_code == 200
                assert result["xai_explanation"]["overall_confidence"] < 0.8
                if "warnings" in result["xai_explanation"]:
                    assert len(result["xai_explanation"]["warnings"]) > 0
        finally:
            os.unlink(temp_file)
    
    @patch('requests.post')
    def test_xai_with_missing_fields(self, mock_post, minimal_ehr, extraction_fields):
        """Test XAI when required fields are missing"""
        incomplete_text = """
        MEDICAL DOCUMENT
        ===============
        Some medical information but missing key patient data.
        """
        
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "extracted_fields": {},  # No fields extracted
            "xai_explanation": {
                "overall_confidence": 0.1,
                "extraction_evidence": {},
                "missing_fields": ["patient.name", "patient.dob", "patient.gender"]
            }
        }
        mock_post.return_value = mock_response
        
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write(incomplete_text)
            temp_file = f.name
        
        try:
            with open(temp_file, 'rb') as file:
                files = {'file': file}
                data = {
                    'existing_ehr': json.dumps(minimal_ehr),
                    'extraction_fields': json.dumps(extraction_fields),
                    'include_explanation': 'true'
                }
                
                response = requests.post(f"{BASE_URL}/process-document", files=files, data=data)
                result = response.json()
                
                assert response.status_code == 200
                assert result["xai_explanation"]["overall_confidence"] < 0.5
                if "missing_fields" in result["xai_explanation"]:
                    assert len(result["xai_explanation"]["missing_fields"]) > 0
        finally:
            os.unlink(temp_file)

# Test with real API (uncomment when server is running)
class TestXAIRealAPI:
    """Integration tests with real API (requires server running)"""
    
    @pytest.mark.integration
    def test_real_health_check(self):
        """Test real health check endpoint"""
        try:
            response = requests.get(f"{BASE_URL}/health", timeout=5)
            assert response.status_code == 200
        except requests.exceptions.ConnectionError:
            pytest.skip("API server not running")
    
    @pytest.mark.integration
    def test_real_supported_fields(self):
        """Test real supported fields endpoint"""
        try:
            response = requests.get(f"{BASE_URL}/supported-fields", timeout=5)
            assert response.status_code == 200
            data = response.json()
            assert "supported_fields" in data
        except requests.exceptions.ConnectionError:
            class TestXAIDataValidation:
                """Test XAI data validation and sanitization"""
                
                @patch('requests.post')
                def test_xai_with_special_characters(self, mock_post, minimal_ehr, extraction_fields):
                    """Test XAI handling of special characters in medical data"""
                    special_char_text = """
                    PATIENT MEDICAL REPORT
                    =====================
                    
                    Patient Name: José María González-López
                    Date of Birth: 15/05/1980
                    Phone: +34-123-456-789
                    Address: Calle de la Constitución, 123, 2º A
                    
                    MEDICATIONS:
                    - Paracetamol 500mg (Acetaminophen®)
                    - Ibuprofeno 400mg - "Take with food"
                    
                    NOTES:
                    Patient has émigré background & requires translator
                    """
                    
                    mock_response = Mock()
                    mock_response.status_code = 200
                    mock_response.json.return_value = {
                        "extracted_fields": {
                            "patient.name": "José María González-López",
                            "patient.dob": "15/05/1980",
                            "patient.phone": "+34-123-456-789"
                        },
                        "xai_explanation": {
                            "overall_confidence": 0.88,
                            "extraction_evidence": {
                                "patient.name": {
                                    "confidence": 0.92,
                                    "source_text": "Patient Name: José María González-López",
                                    "reasoning": "Unicode characters handled correctly"
                                }
                            }
                        }
                    }
                    mock_post.return_value = mock_response
                    
                    with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False, encoding='utf-8') as f:
                        f.write(special_char_text)
                        temp_file = f.name
                    
                    try:
                        with open(temp_file, 'rb') as file:
                            files = {'file': file}
                            data = {
                                'existing_ehr': json.dumps(minimal_ehr),
                                'extraction_fields': json.dumps(extraction_fields),
                                'include_explanation': 'true'
                            }
                            
                            response = requests.post(f"{BASE_URL}/process-document", files=files, data=data)
                            result = response.json()
                            
                            assert response.status_code == 200
                            assert "José María" in result["extracted_fields"]["patient.name"]
                    finally:
                        os.unlink(temp_file)
                
                @patch('requests.post')
                def test_xai_with_malformed_dates(self, mock_post, minimal_ehr, extraction_fields):
                    """Test XAI handling of various date formats"""
                    date_format_text = """
                    PATIENT MEDICAL REPORT
                    =====================
                    
                    Patient Name: Test Patient
                    Date of Birth: 1980-05-15  // ISO format
                    Visit Date: May 15, 2024   // US format
                    Lab Date: 15.05.2024       // European format
                    Prescription Date: 15/5/80 // Short format
                    """
                    
                    mock_response = Mock()
                    mock_response.status_code = 200
                    mock_response.json.return_value = {
                        "extracted_fields": {
                            "patient.name": "Test Patient",
                            "patient.dob": "15/05/1980"
                        },
                        "xai_explanation": {
                            "overall_confidence": 0.75,
                            "extraction_evidence": {
                                "patient.dob": {
                                    "confidence": 0.80,
                                    "source_text": "Date of Birth: 1980-05-15",
                                    "reasoning": "Date format normalized from ISO to DD/MM/YYYY"
                                }
                            },
                            "date_normalization": {
                                "original_format": "1980-05-15",
                                "normalized_format": "15/05/1980"
                            }
                        }
                    }
                    mock_post.return_value = mock_response
                    
                    with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
                        f.write(date_format_text)
                        temp_file = f.name
                    
                    try:
                        with open(temp_file, 'rb') as file:
                            files = {'file': file}
                            data = {
                                'existing_ehr': json.dumps(minimal_ehr),
                                'extraction_fields': json.dumps(extraction_fields),
                                'include_explanation': 'true'
                            }
                            
                            response = requests.post(f"{BASE_URL}/process-document", files=files, data=data)
                            result = response.json()
                            
                            assert response.status_code == 200
                            assert "date_normalization" in result["xai_explanation"]
                    finally:
                        os.unlink(temp_file)

            class TestXAIMedicalSpecialties:
                """Test XAI with different medical specialties and formats"""
                
                @patch('requests.post')
                def test_xai_cardiology_report(self, mock_post, minimal_ehr):
                    """Test XAI with cardiology-specific terminology"""
                    cardiology_text = """
                    CARDIOLOGY CONSULTATION REPORT
                    ==============================
                    
                    Patient: Sarah Johnson
                    DOB: 10/08/1965
                    
                    CHIEF COMPLAINT: Chest pain
                    
                    CARDIOVASCULAR EXAMINATION:
                    - Blood Pressure: 140/90 mmHg (Stage 1 Hypertension)
                    - Heart Rate: 78 bpm regular
                    - ECG: Normal sinus rhythm
                    - Echocardiogram: EF 55% (normal)
                    
                    MEDICATIONS:
                    - Lisinopril 10mg daily
                    - Atorvastatin 20mg at bedtime
                    - Metoprolol 25mg BID
                    
                    ASSESSMENT: Hypertension, well controlled
                    """
                    
                    cardiology_fields = [
                        "patient.name",
                        "patient.dob",
                        "clinical_data.vitals.BP",
                        "clinical_data.vitals.HR",