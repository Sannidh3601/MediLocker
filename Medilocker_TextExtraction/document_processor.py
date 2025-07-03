import cv2
import numpy as np
import pytesseract
from PIL import Image
import PyPDF2
import io
import re
from typing import Dict, List, Optional, Any
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DocumentProcessor:
    def __init__(self):
        # Configure Tesseract (you might need to adjust the path based on your system)
        # pytesseract.pytesseract.tesseract_cmd = '/usr/bin/tesseract'  # Linux
        pass
    
    def extract_text_from_image(self, image_data: bytes) -> str:
        """Extract text from image using OCR"""
        try:
            # Convert bytes to PIL Image
            image = Image.open(io.BytesIO(image_data))
            
            # Convert to OpenCV format for preprocessing
            opencv_image = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
            
            # Preprocess image for better OCR
            processed_image = self._preprocess_image(opencv_image)
            
            # Extract text using Tesseract
            text = pytesseract.image_to_string(processed_image, config='--psm 6')
            
            return text.strip()
        except Exception as e:
            logger.error(f"Error extracting text from image: {str(e)}")
            return ""
    
    def extract_text_from_pdf(self, pdf_data: bytes) -> str:
        """Extract text from PDF"""
        try:
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(pdf_data))
            text = ""
            
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
            
            return text.strip()
        except Exception as e:
            logger.error(f"Error extracting text from PDF: {str(e)}")
            return ""
    
    def _preprocess_image(self, image) -> np.ndarray:
        """Preprocess image for better OCR results"""
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Apply denoising
        denoised = cv2.fastNlMeansDenoising(gray)
        
        # Apply thresholding
        _, thresh = cv2.threshold(denoised, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
        # Apply morphological operations
        kernel = np.ones((1, 1), np.uint8)
        processed = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel)
        
        return processed

class EHRFieldExtractor:
    def __init__(self):
        self.field_patterns = {
            # Patient Demographics
            "patient.name": [
                r"(?:patient\s+name|full\s+name|name)\s*[:\-]\s*([a-zA-Z\s]+)",
                r"full\s+name\s*[:\-]\s*([a-zA-Z\s]+)",
                r"patient\s*[:\-]\s*([a-zA-Z\s]+)",
                r"name\s*[:\-]\s*([a-zA-Z\s]+)"
            ],
            "patient.dob": [
                r"(?:date\s+of\s+birth|dob|birth\s+date)\s*[:\-]\s*([0-9\/\-\s]+)",
                r"(?:born|birth)\s*[:\-]\s*([0-9\/\-\s]+)",
                r"dob\s*[:\-]\s*([0-9\/\-\s]+)",
                # Add pattern for OCR errors
                r"date\s+of\s+birth\s*[:\-]\s*([0-9\s\/]+)",
                r"(\d{1,2}[\s\/\-]\d{1,4}[\s\/\-]\d{2,4})"  # Flexible date pattern
            ],
            "patient.gender": [
                r"(?:gender|sex)\s*[:\-]\s*([mfMF]|male|female|Male|Female)",
                r"gender\s*[:\-]\s*([a-zA-Z]+)"
            ],
            "patient.phone": [
                r"(?:contact\s+number|phone|mobile)\s*[:\-]\s*([+\d\s\-\(\)]+)",
                r"contact\s*[:\-]\s*([+\d\s\-\(\)]+)"
            ],
            "patient.email": [
                r"(?:email\s+address|email)\s*[:\-]\s*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})",
                r"email\s*[:\-]\s*([^\s]+@[^\s]+)"
            ],
            
            # Vital Signs - Enhanced patterns
            "clinical_data.vitals.BP": [
                r"(?:blood\s+pressure|bp)\s*[:\-]\s*(\d{2,3}\/\d{2,3})",
                r"systolic[^\d]*(\d{2,3})[^\d]*diastolic[^\d]*(\d{2,3})",
                r"(\d{2,3}\/\d{2,3})\s*mm\s*hg",
                r"(\d{2,3})\s+(\d{2,3})\s+(?:elevated|normal|hypertension)",  # For table format
                r"(\d{2,3})\s*\/\s*(\d{2,3})"  # Simple format
            ],
            "clinical_data.vitals.Temperature": [
                r"(?:temperature|temp)\s*[:\-]\s*(\d{2,3}\.?\d*)\s*°?[fFcC]?",
                r"temp\s*[:\-]\s*(\d{2,3}\.?\d*)"
            ],
            "clinical_data.vitals.HR": [
                r"(?:heart\s+rate|pulse|hr)\s*[:\-]\s*(\d{2,3})",
                r"hr\s*[:\-]\s*(\d{2,3})"
            ]
        }
    
    def extract_fields_from_text(self, text: str, target_fields: Optional[List[str]] = None) -> Dict[str, Any]:
        """Extract fields from text using pattern matching"""
        extracted = {}
        
        # Use target fields if provided, otherwise use all patterns
        fields_to_process = target_fields if target_fields else list(self.field_patterns.keys())
        
        text_lower = text.lower()
        logger.info(f"Processing text for fields: {fields_to_process}")
        logger.info(f"Text preview: {text[:200]}...")
        
        for field in fields_to_process:
            if field not in self.field_patterns:
                logger.warning(f"No pattern defined for field: {field}")
                continue
                
            patterns = self.field_patterns[field]
            
            for pattern in patterns:
                try:
                    matches = re.findall(pattern, text_lower, re.IGNORECASE | re.MULTILINE)
                    if matches:
                        # Handle different match types
                        if isinstance(matches[0], tuple):
                            # Multiple groups captured
                            if field == "clinical_data.vitals.BP":
                                # For BP, combine systolic/diastolic
                                match_value = f"{matches[0][0]}/{matches[0][1]}"
                            else:
                                match_value = matches[0][0]  # Take first group
                        else:
                            match_value = matches[0]
                        
                        # Clean up the match
                        cleaned_value = self._clean_extracted_value(field, match_value)
                        
                        if cleaned_value:
                            extracted[field] = cleaned_value
                            logger.info(f"Extracted {field}: {cleaned_value} using pattern: {pattern}")
                            break  # Move to next field after successful match
                            
                except re.error as e:
                    logger.error(f"Regex error for pattern {pattern}: {e}")
                except Exception as e:
                    logger.error(f"Error processing pattern {pattern} for field {field}: {e}")
        
        # Special handling for blood pressure from table format
        if "clinical_data.vitals.BP" in fields_to_process and "clinical_data.vitals.BP" not in extracted:
            bp_value = self._extract_bp_from_table(text)
            if bp_value:
                extracted["clinical_data.vitals.BP"] = bp_value
                logger.info(f"Extracted BP from table: {bp_value}")
        
        return extracted
    
    def _extract_bp_from_table(self, text: str) -> Optional[str]:
        """Special method to extract BP from table format"""
        lines = text.split('\n')
        
        for line in lines:
            # Look for lines with date/time and two numbers (systolic/diastolic)
            if re.search(r'\d{1,2}/\d{1,2}/\d{2,4}', line) or re.search(r'\d{1,2}/\d{1,2}', line):
                # Extract systolic and diastolic values
                numbers = re.findall(r'\b(\d{2,3})\b', line)
                if len(numbers) >= 2:
                    # Take the first two numbers as systolic/diastolic
                    systolic, diastolic = numbers[0], numbers[1]
                    # Validate range
                    if 80 <= int(systolic) <= 250 and 40 <= int(diastolic) <= 150:
                        return f"{systolic}/{diastolic}"
        
        return None
    
    def _clean_extracted_value(self, field: str, value: str) -> Optional[str]:
        """Clean and validate extracted values"""
        if not value or not value.strip():
            return None
            
        cleaned = value.strip()
        
        # Field-specific cleaning
        if "name" in field:
            # Clean up patient name
            cleaned = re.sub(r'[^\w\s]', '', cleaned)  # Remove special characters
            cleaned = ' '.join(cleaned.split())  # Normalize whitespace
            if len(cleaned) < 2:
                return None
                
        elif "dob" in field:
            # Clean up date of birth - handle OCR errors
            cleaned = re.sub(r'[^\d\/\-]', '/', cleaned)  # Replace non-date chars with /
            cleaned = re.sub(r'\/+', '/', cleaned)  # Multiple slashes to single
            cleaned = cleaned.strip('/')
            
            # Try to fix common OCR errors like "7090" -> "10"
            if "7090" in cleaned:
                cleaned = cleaned.replace("7090", "10")
            
            # Validate date format
            if not re.match(r'\d{1,2}\/\d{1,2}\/\d{2,4}', cleaned):
                return None
                
        elif "BP" in field:
            # Clean up blood pressure
            cleaned = re.sub(r'[^\d\/]', '', cleaned)
            if not re.match(r'\d{2,3}\/\d{2,3}', cleaned):
                return None
                
        elif "phone" in field:
            # Keep only digits, spaces, +, -, (, )
            cleaned = re.sub(r'[^\d\s\+\-\(\)]', '', cleaned)
            
        elif "email" in field:
            # Basic email validation
            if '@' not in cleaned or '.' not in cleaned.split('@')[-1]:
                return None
        
        return cleaned if cleaned else None
    
    def update_ehr_with_extracted_fields(self, ehr_data: Dict[str, Any], extracted_fields: Dict[str, Any]) -> Dict[str, Any]:
        """Update EHR data with extracted fields"""
        updated_ehr = ehr_data.copy()
        
        for field_path, value in extracted_fields.items():
            self._set_nested_field(updated_ehr, field_path, value)
        
        # Update timestamp
        updated_ehr["timestamp"] = datetime.now().isoformat()
        
        return updated_ehr
    
    def _set_nested_field(self, data: Dict[str, Any], field_path: str, value: Any):
        """Set value in nested dictionary using dot notation"""
        keys = field_path.split('.')
        current = data
        
        # Navigate to the parent of the target field
        for key in keys[:-1]:
            if key not in current:
                current[key] = {}
            current = current[key]
        
        # Set the value
        current[keys[-1]] = value
