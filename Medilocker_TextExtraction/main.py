from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.responses import HTMLResponse
import json
import logging
from typing import Optional
from models import DocumentProcessResponse, EHR
from document_processor import DocumentProcessor, EHRFieldExtractor
from xai_explainer import MedicalXAIExplainer, XAIExplanation
import uvicorn

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Medical Document Processing API with XAI",
    description="API for extracting medical information from documents to update EHR with explainable AI",
    version="1.0.0"
)

# Initialize processors
document_processor = DocumentProcessor()
field_extractor = EHRFieldExtractor()
xai_explainer = MedicalXAIExplainer()

@app.get("/")
async def root():
    return {
        "message": "Medical Document Processing API with XAI", 
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "docs": "/docs",
            "process_document": "/process-document",
            "extract_text": "/extract-text",
            "supported_fields": "/supported-fields",
            "explain_extraction": "/explain-extraction"
        }
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "Medical Document Processing API with XAI"}

@app.get("/supported-fields")
async def get_supported_fields():
    """Get list of all supported EHR fields that can be extracted"""
    return {
        "supported_fields": list(field_extractor.field_patterns.keys()),
        "critical_fields": xai_explainer.critical_fields,
        "field_categories": {
            "demographics": [f for f in field_extractor.field_patterns.keys() if "patient" in f],
            "clinical": [f for f in field_extractor.field_patterns.keys() if "clinical_data" in f],
            "lab_results": [f for f in field_extractor.field_patterns.keys() if "lab_results" in f],
            "care_plan": [f for f in field_extractor.field_patterns.keys() if "care_plan" in f]
        }
    }

@app.post("/extract-text")
async def extract_text_only(file: UploadFile = File(...)):
    """Extract text from document without EHR processing"""
    try:
        # Validate file type
        allowed_types = [
            "image/jpeg", "image/jpg", "image/png", "image/bmp", "image/tiff",
            "application/pdf", "text/plain"
        ]
        
        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=400, 
                detail=f"Unsupported file type: {file.content_type}"
            )
        
        # Read file content
        file_content = await file.read()
        
        # Extract text
        if file.content_type == "application/pdf":
            extracted_text = document_processor.extract_text_from_pdf(file_content)
        elif file.content_type == "text/plain":
            extracted_text = file_content.decode('utf-8')
        else:
            extracted_text = document_processor.extract_text_from_image(file_content)
        
        return {
            "success": True,
            "extracted_text": extracted_text,
            "text_length": len(extracted_text),
            "word_count": len(extracted_text.split())
        }
        
    except Exception as e:
        logger.error(f"Error extracting text: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Text extraction failed: {str(e)}")

@app.post("/process-document")
async def process_document(
    file: UploadFile = File(...),
    existing_ehr: str = Form(...),
    extraction_fields: Optional[str] = Form(None),
    include_explanation: bool = Form(True)
):
    """
    Process a document and extract fields to update existing EHR with XAI explanations.
    
    Args:
        file: Uploaded document file
        existing_ehr: JSON string of the existing EHR data
        extraction_fields: Optional JSON array of specific fields to extract
        include_explanation: Whether to include XAI explanations (default: True)
    """
    try:
        # Validate file type
        if not file.content_type:
            raise HTTPException(status_code=400, detail="File type not specified")
        
        allowed_types = [
            "image/jpeg", "image/jpg", "image/png", "image/bmp", "image/tiff",
            "application/pdf", "text/plain"
        ]
        
        if file.content_type not in allowed_types:
            raise HTTPException(
                status_code=400, 
                detail=f"Unsupported file type: {file.content_type}. Supported types: {allowed_types}"
            )
        
        # Parse existing EHR
        try:
            ehr_data = json.loads(existing_ehr)
            ehr_obj = EHR(**ehr_data)
        except json.JSONDecodeError:
            raise HTTPException(status_code=400, detail="Invalid JSON format for existing_ehr")
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid EHR structure: {str(e)}")
        
        # Parse extraction fields if provided
        target_fields = None
        if extraction_fields:
            try:
                target_fields = json.loads(extraction_fields)
                if not isinstance(target_fields, list):
                    raise HTTPException(status_code=400, detail="extraction_fields must be a JSON array")
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid JSON format for extraction_fields")
        
        # Read file content
        file_content = await file.read()
        
        # Extract text from document
        extracted_text = ""
        if file.content_type == "application/pdf":
            extracted_text = document_processor.extract_text_from_pdf(file_content)
        elif file.content_type == "text/plain":
            extracted_text = file_content.decode('utf-8')
        else:
            extracted_text = document_processor.extract_text_from_image(file_content)
        
        if not extracted_text:
            logger.warning("No text could be extracted from the document")
            return {
                "success": False,
                "error": "No text could be extracted from the document",
                "xai_explanation": None
            }
        
        # Extract fields from text
        extracted_fields = field_extractor.extract_fields_from_text(extracted_text, target_fields)
        
        # Generate XAI explanation
        xai_explanation = None
        if include_explanation:
            xai_explanation = xai_explainer.explain_extraction(
                extracted_text=extracted_text,
                extracted_fields=extracted_fields,
                target_fields=target_fields,
                field_patterns=field_extractor.field_patterns
            )
        
        if not extracted_fields:
            logger.info("No relevant EHR fields found in the document")
            return {
                "success": True,
                "updated_ehr": ehr_obj.dict(),
                "extracted_text": extracted_text,
                "extracted_fields": {},
                "xai_explanation": xai_explanation.dict() if xai_explanation else None,
                "error": "No relevant EHR fields found in the document"
            }
        
        # Update EHR with extracted fields
        updated_ehr_dict = field_extractor.update_ehr_with_extracted_fields(
            ehr_obj.dict(), extracted_fields
        )
        
        return {
            "success": True,
            "updated_ehr": updated_ehr_dict,
            "extracted_text": extracted_text,
            "extracted_fields": extracted_fields,
            "xai_explanation": xai_explanation.dict() if xai_explanation else None,
            "processing_info": {
                "file_type": file.content_type,
                "file_size": len(file_content),
                "text_length": len(extracted_text),
                "fields_extracted": len(extracted_fields),
                "overall_confidence": xai_explanation.overall_confidence if xai_explanation else None
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error processing document: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

@app.post("/explain-extraction")
async def explain_extraction_standalone(
    extracted_text: str = Form(...),
    extracted_fields: str = Form(...),
    target_fields: Optional[str] = Form(None)
):
    """
    Generate XAI explanation for a given text and extracted fields.
    """
    try:
        # Parse extracted fields
        try:
            fields_dict = json.loads(extracted_fields)
        except json.JSONDecodeError:
            raise HTTPException(status_code=400, detail="Invalid JSON format for extracted_fields")
        
        # Parse target fields if provided
        target_fields_list = None
        if target_fields:
            try:
                target_fields_list = json.loads(target_fields)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid JSON format for target_fields")
        
        # Generate explanation
        explanation = xai_explainer.explain_extraction(
            extracted_text=extracted_text,
            extracted_fields=fields_dict,
            target_fields=target_fields_list,
            field_patterns=field_extractor.field_patterns
        )
        
        # Generate human-readable report
        explanation_report = xai_explainer.generate_explanation_report(explanation)
        
        return {
            "success": True,
            "xai_explanation": explanation.dict(),
            "explanation_report": explanation_report
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating explanation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Explanation generation failed: {str(e)}")

@app.get("/xai-report/{extraction_id}")
async def get_xai_report_html(extraction_id: str):
    """Get XAI explanation report in HTML format"""
    # This would typically fetch from a database
    # For now, return a template
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <title>XAI Explanation Report - {extraction_id}</title>
        <style>
            body {{ font-family: Arial, sans-serif; margin: 40px; }}
            .header {{ background: #f0f8ff; padding: 20px; border-radius: 8px; }}
            .evidence {{ background: #f9f9f9; padding: 15px; margin: 10px 0; border-left: 4px solid #007acc; }}
            .confidence-high {{ border-left-color: #28a745; }}
            .confidence-medium {{ border-left-color: #ffc107; }}
            .confidence-low {{ border-left-color: #dc3545; }}
            .risk-flag {{ background: #ffe6e6; padding: 10px; margin: 5px 0; border-radius: 4px; }}
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🔍 XAI Explanation Report</h1>
            <p><strong>Extraction ID:</strong> {extraction_id}</p>
            <p>This report provides detailed explanations for the medical document processing results.</p>
        </div>
        
        <h2>📊 Summary</h2>
        <p>Interactive XAI report would be displayed here with actual extraction data.</p>
        
        <h2>🎯 Field Analysis</h2>
        <p>Detailed field-by-field explanations would be shown here.</p>
        
        <h2>⚠️ Risk Assessment</h2>
        <p>Risk flags and recommendations would be displayed here.</p>
        
        <p><em>Use the API endpoints to get actual explanation data.</em></p>
    </body>
    </html>
    """
    return HTMLResponse(content=html_content)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
