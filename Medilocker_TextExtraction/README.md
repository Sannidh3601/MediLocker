# Medical Document Processing API

A FastAPI server that extracts medical information from documents (images and PDFs) to update Electronic Health Records (EHR).

## Features

- **Document Processing**: Supports both image files (JPEG, PNG, BMP, TIFF) and PDF documents
- **OCR Text Extraction**: Uses Tesseract OCR for extracting text from images
- **PDF Text Extraction**: Extracts text directly from PDF documents
- **EHR Field Extraction**: Automatically identifies and extracts relevant medical fields
- **Field Mapping**: Maps extracted data to standardized EHR format
- **Flexible API**: Supports partial field extraction and complete EHR updates

## Installation

1. Install system dependencies (Ubuntu/Debian):
```bash
sudo apt-get update
sudo apt-get install tesseract-ocr tesseract-ocr-eng
sudo apt-get install libgl1-mesa-glx libglib2.0-0
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

## Usage

### Start the server
```bash
python main.py
```

The server will start on `http://localhost:8000`

### API Endpoints

#### 1. Process Document (`POST /process-document`)
Main endpoint for processing documents and updating EHR.

**Parameters:**
- `file`: Document file (image or PDF)
- `existing_ehr`: JSON string of existing EHR data
- `extraction_fields`: Optional JSON array of specific fields to extract

**Example using curl:**
```bash
curl -X POST "http://localhost:8000/process-document" \
  -F "file=@medical_report.pdf" \
  -F "existing_ehr={\"ehr_id\":\"ehr-123\",\"patient\":{\"name\":\"\"}}" \
  -F "extraction_fields=[\"patient.name\",\"patient.dob\"]"
```

#### 2. Extract Text Only (`POST /extract-text`)
Extract text from document without EHR processing.

#### 3. Get Supported Fields (`GET /supported-fields`)
Returns list of all supported EHR fields that can be extracted.

#### 4. Health Check (`GET /health`)
Check if the service is running.

## Supported EHR Fields

The system can extract the following fields:

### Patient Information
- `patient.name`: Patient's full name
- `patient.dob`: Date of birth
- `patient.age`: Age in years
- `patient.gender`: Gender (male/female)
- `patient.phone`: Phone number
- `patient.email`: Email address
- `patient.address`: Residential address

### Clinical Data
- `clinical_data.vitals.BP`: Blood pressure
- `clinical_data.vitals.Temperature`: Body temperature
- `clinical_data.medications`: Current medications
- `clinical_data.allergies`: Known allergies

### Lab Results
- `multimodal_data.structured.lab_results.test_name`: Test name
- `multimodal_data.structured.lab_results.value`: Test result

### Care Plan
- `care_plan.type`: Visit/consultation type
- `care_plan.date`: Visit date

## EHR Data Structure

The system uses a comprehensive EHR format that includes:
- Patient demographics
- Clinical data (vitals, medications, allergies)
- Longitudinal history
- Care plans
- Family history
- Lab results and reports
- Legal compliance information
- Security and interoperability metadata

## Error Handling

The API provides detailed error messages for:
- Unsupported file formats
- Invalid EHR JSON structure
- OCR processing failures
- Missing or corrupted files

## Development

### Project Structure
```
├── main.py                 # FastAPI application
├── models.py              # Pydantic models for EHR structure
├── document_processor.py  # Document processing and OCR logic
├── requirements.txt       # Python dependencies
└── README.md             # This file
```

### Adding New Field Patterns

To add support for new EHR fields, update the `field_patterns` dictionary in `document_processor.py`:

```python
"new_field_path": [
    r"pattern1_regex",
    r"pattern2_regex"
]
```

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Requirements

- Python 3.8+
- Tesseract OCR
- OpenCV
- FastAPI
- Pydantic
- PyPDF2
- Pillow (PIL)
- pytesseract

## License

This project is for educational and development purposes.
