import re
import json
from typing import Dict, List, Optional, Any, Tuple
import logging
from datetime import datetime
from pydantic import BaseModel  # Change from dataclass to Pydantic
from enum import Enum

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ConfidenceLevel(Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    UNCERTAIN = "uncertain"

class ExtractionEvidence(BaseModel):  # Change from @dataclass to BaseModel
    """Evidence for a field extraction"""
    field_name: str
    extracted_value: str
    pattern_used: str
    text_match: str
    context_window: str
    confidence_score: float
    position_in_text: int
    reasoning: str

class XAIExplanation(BaseModel):  # Change from @dataclass to BaseModel
    """Complete explanation for EHR field extraction"""
    extraction_id: str
    timestamp: str
    total_fields_attempted: int
    total_fields_extracted: int
    overall_confidence: float
    extraction_evidence: List[ExtractionEvidence]
    quality_assessment: Dict[str, Any]
    recommendations: List[str]
    risk_flags: List[str]

class MedicalXAIExplainer:
    """Explainable AI module for medical document processing"""
    
    def __init__(self):
        self.confidence_thresholds = {
            "high": 0.8,
            "medium": 0.6,
            "low": 0.4
        }
        self.medical_context_keywords = self._load_medical_context()
        self.critical_fields = [
            "patient.name", "patient.dob", "patient.gender",
            "clinical_data.medications", "clinical_data.allergies",
            "clinical_data.vitals.BP", "clinical_data.vitals.Temperature"
        ]
    
    def _load_medical_context(self) -> Dict[str, List[str]]:
        """Load medical context keywords for better explanations"""
        return {
            "patient_identifiers": ["patient", "name", "mr", "mrs", "ms", "client"],
            "vital_signs": ["blood pressure", "bp", "temperature", "temp", "pulse", "heart rate"],
            "medications": ["medication", "drug", "prescription", "tablet", "capsule", "mg", "ml"],
            "allergies": ["allergy", "allergic", "reaction", "hypersensitive"],
            "lab_results": ["test", "result", "value", "normal", "abnormal", "reference"],
            "demographics": ["age", "gender", "sex", "dob", "birth", "phone", "email", "address"]
        }
    
    def explain_extraction(
        self, 
        extracted_text: str, 
        extracted_fields: Dict[str, Any],
        target_fields: Optional[List[str]] = None,
        field_patterns: Dict[str, List[str]] = None
    ) -> XAIExplanation:
        """Generate comprehensive explanation for field extraction"""
        
        extraction_id = f"xai_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        evidence_list = []
        
        # Analyze each extracted field
        for field_name, value in extracted_fields.items():
            evidence = self._analyze_field_extraction(
                field_name, value, extracted_text, field_patterns
            )
            evidence_list.append(evidence)
        
        # Calculate overall confidence
        overall_confidence = self._calculate_overall_confidence(evidence_list)
        
        # Assess extraction quality
        quality_assessment = self._assess_extraction_quality(
            extracted_text, extracted_fields, evidence_list
        )
        
        # Generate recommendations
        recommendations = self._generate_recommendations(evidence_list, quality_assessment)
        
        # Identify risk flags
        risk_flags = self._identify_risk_flags(evidence_list, extracted_fields)
        
        return XAIExplanation(
            extraction_id=extraction_id,
            timestamp=datetime.now().isoformat(),
            total_fields_attempted=len(target_fields) if target_fields else len(field_patterns or {}),
            total_fields_extracted=len(extracted_fields),
            overall_confidence=overall_confidence,
            extraction_evidence=evidence_list,
            quality_assessment=quality_assessment,
            recommendations=recommendations,
            risk_flags=risk_flags
        )
    
    def _analyze_field_extraction(
        self, 
        field_name: str, 
        value: str, 
        full_text: str,
        field_patterns: Optional[Dict[str, List[str]]] = None
    ) -> ExtractionEvidence:
        """Analyze how a specific field was extracted"""
        
        # Find the pattern that likely matched
        pattern_used, text_match, position = self._find_matching_pattern(
            field_name, value, full_text, field_patterns
        )
        
        # Get context window around the match
        context_window = self._get_context_window(full_text, position, window_size=100)
        
        # Calculate confidence score
        confidence_score = self._calculate_field_confidence(
            field_name, value, text_match, context_window
        )
        
        # Generate reasoning
        reasoning = self._generate_field_reasoning(
            field_name, value, pattern_used, confidence_score, context_window
        )
        
        return ExtractionEvidence(
            field_name=field_name,
            extracted_value=value,
            pattern_used=pattern_used,
            text_match=text_match,
            context_window=context_window,
            confidence_score=confidence_score,
            position_in_text=position,
            reasoning=reasoning
        )
    
    def _find_matching_pattern(
        self, 
        field_name: str, 
        value: str, 
        text: str,
        field_patterns: Optional[Dict[str, List[str]]] = None
    ) -> Tuple[str, str, int]:
        """Find which pattern was used to extract the field"""
        
        if not field_patterns or field_name not in field_patterns:
            # Try to reverse-engineer the pattern
            pattern, match, pos = self._reverse_engineer_pattern(field_name, value, text)
            return pattern, match, pos
        
        patterns = field_patterns[field_name]
        text_lower = text.lower()
        
        for pattern in patterns:
            match = re.search(pattern, text_lower, re.IGNORECASE | re.MULTILINE)
            if match and value.lower() in match.group(0).lower():
                return pattern, match.group(0), match.start()
        
        # Fallback: search for the value directly
        value_match = re.search(re.escape(value.lower()), text_lower)
        if value_match:
            return f"Direct match: {value}", value_match.group(0), value_match.start()
        
        return "Unknown pattern", value, 0
    
    def _reverse_engineer_pattern(self, field_name: str, value: str, text: str) -> Tuple[str, str, int]:
        """Reverse engineer the likely pattern used"""
        text_lower = text.lower()
        value_lower = value.lower()
        
        # Find the value in text
        value_pos = text_lower.find(value_lower)
        if value_pos == -1:
            return "Value not found in text", value, 0
        
        # Look for common field indicators before the value
        field_type = field_name.split('.')[-1]
        common_patterns = {
            "name": ["name", "patient", "mr", "mrs"],
            "dob": ["dob", "date of birth", "born"],
            "age": ["age", "years old"],
            "gender": ["gender", "sex"],
            "phone": ["phone", "mobile", "contact"],
            "email": ["email", "e-mail"],
            "bp": ["blood pressure", "bp"],
            "temperature": ["temperature", "temp"]
        }
        
        indicators = common_patterns.get(field_type, [field_type])
        
        # Search backwards from value position
        start_search = max(0, value_pos - 50)
        search_text = text_lower[start_search:value_pos + len(value_lower)]
        
        for indicator in indicators:
            if indicator in search_text:
                pattern_start = search_text.rfind(indicator)
                full_match = text[start_search + pattern_start:value_pos + len(value)]
                return f"Inferred pattern: {indicator}", full_match, start_search + pattern_start
        
        return f"Direct value match", value, value_pos
    
    def _get_context_window(self, text: str, position: int, window_size: int = 100) -> str:
        """Get context window around extracted text"""
        start = max(0, position - window_size // 2)
        end = min(len(text), position + window_size // 2)
        return text[start:end].strip()
    
    def _calculate_field_confidence(
        self, 
        field_name: str, 
        value: str, 
        text_match: str, 
        context: str
    ) -> float:
        """Calculate confidence score for a field extraction"""
        confidence = 0.5  # Base confidence
        
        # Factor 1: Pattern strength
        if ":" in text_match or "=" in text_match:
            confidence += 0.2  # Structured format
        
        # Factor 2: Medical context presence
        context_lower = context.lower()
        field_type = field_name.split('.')[-1]
        
        if field_type in self.medical_context_keywords:
            relevant_keywords = self.medical_context_keywords[field_type]
            keyword_matches = sum(1 for keyword in relevant_keywords if keyword in context_lower)
            confidence += min(0.3, keyword_matches * 0.1)
        
        # Factor 3: Value format validation
        confidence += self._validate_field_format(field_name, value)
        
        # Factor 4: Context quality
        if len(context.strip()) > 10:
            confidence += 0.1
        
        # Factor 5: Critical field bonus
        if field_name in self.critical_fields:
            confidence += 0.05
        
        return min(1.0, max(0.1, confidence))
    
    def _validate_field_format(self, field_name: str, value: str) -> float:
        """Validate if extracted value matches expected format"""
        validation_score = 0.0
        
        if "dob" in field_name or "date" in field_name:
            if re.match(r'\d{1,2}[/-]\d{1,2}[/-]\d{2,4}', value):
                validation_score = 0.2
        elif "phone" in field_name:
            if re.match(r'[\d\s\-\+\(\)]{10,}', value):
                validation_score = 0.2
        elif "email" in field_name:
            if re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', value):
                validation_score = 0.2
        elif "bp" in field_name.lower():
            if re.match(r'\d{2,3}/\d{2,3}', value):
                validation_score = 0.2
        elif "temperature" in field_name:
            if re.match(r'\d{2,3}\.?\d*', value):
                validation_score = 0.2
        elif "age" in field_name:
            if value.isdigit() and 0 < int(value) < 150:
                validation_score = 0.2
        
        return validation_score
    
    def _generate_field_reasoning(
        self, 
        field_name: str, 
        value: str, 
        pattern: str, 
        confidence: float,
        context: str
    ) -> str:
        """Generate human-readable reasoning for field extraction"""
        
        confidence_level = self._get_confidence_level(confidence)
        field_display = field_name.replace('.', ' → ')
        
        reasoning = f"Field '{field_display}' extracted with {confidence_level.value} confidence ({confidence:.2f}). "
        
        if "Direct match" in pattern:
            reasoning += f"Value '{value}' found directly in document text. "
        elif "Inferred pattern" in pattern:
            reasoning += f"Value identified using inferred pattern near medical keyword. "
        else:
            reasoning += f"Value extracted using regex pattern matching. "
        
        # Add context information
        if len(context) > 20:
            reasoning += f"Found in context: '...{context[:50]}...'. "
        
        # Add validation info
        if self._validate_field_format(field_name, value) > 0:
            reasoning += "Format validation passed. "
        
        # Add confidence factors
        if confidence >= self.confidence_thresholds["high"]:
            reasoning += "High confidence due to clear pattern match and medical context."
        elif confidence >= self.confidence_thresholds["medium"]:
            reasoning += "Medium confidence - pattern found but context could be clearer."
        else:
            reasoning += "Low confidence - weak pattern match or unclear context."
        
        return reasoning
    
    def _get_confidence_level(self, confidence: float) -> ConfidenceLevel:
        """Convert numeric confidence to categorical level"""
        if confidence >= self.confidence_thresholds["high"]:
            return ConfidenceLevel.HIGH
        elif confidence >= self.confidence_thresholds["medium"]:
            return ConfidenceLevel.MEDIUM
        elif confidence >= self.confidence_thresholds["low"]:
            return ConfidenceLevel.LOW
        else:
            return ConfidenceLevel.UNCERTAIN
    
    def _calculate_overall_confidence(self, evidence_list: List[ExtractionEvidence]) -> float:
        """Calculate overall confidence across all extractions"""
        if not evidence_list:
            return 0.0
        
        total_confidence = sum(evidence.confidence_score for evidence in evidence_list)
        avg_confidence = total_confidence / len(evidence_list)
        
        # Weight by critical fields
        critical_extractions = [e for e in evidence_list if e.field_name in self.critical_fields]
        if critical_extractions:
            critical_confidence = sum(e.confidence_score for e in critical_extractions) / len(critical_extractions)
            # Weighted average: 70% overall, 30% critical fields
            avg_confidence = 0.7 * avg_confidence + 0.3 * critical_confidence
        
        return avg_confidence
    
    def _assess_extraction_quality(
        self, 
        text: str, 
        extracted_fields: Dict[str, Any],
        evidence_list: List[ExtractionEvidence]
    ) -> Dict[str, Any]:
        """Assess overall quality of extraction process"""
        
        quality = {
            "text_quality": self._assess_text_quality(text),
            "field_coverage": self._assess_field_coverage(extracted_fields),
            "confidence_distribution": self._analyze_confidence_distribution(evidence_list),
            "critical_fields_extracted": self._check_critical_fields(extracted_fields),
            "extraction_consistency": self._check_extraction_consistency(evidence_list)
        }
        
        return quality
    
    def _assess_text_quality(self, text: str) -> Dict[str, Any]:
        """Assess quality of input text"""
        words = text.split()
        return {
            "length": len(text),
            "word_count": len(words),
            "avg_word_length": sum(len(word) for word in words) / len(words) if words else 0,
            "medical_keywords_count": sum(
                1 for word in words 
                for keyword_list in self.medical_context_keywords.values()
                for keyword in keyword_list
                if keyword.lower() in word.lower()
            ),
            "structured_indicators": text.count(':') + text.count('=') + text.count('-'),
            "quality_score": min(1.0, (len(words) / 100) + (text.count(':') * 0.1))
        }
    
    def _assess_field_coverage(self, extracted_fields: Dict[str, Any]) -> Dict[str, Any]:
        """Assess coverage of important fields"""
        total_possible_fields = len(self.critical_fields)
        critical_extracted = sum(1 for field in self.critical_fields if field in extracted_fields)
        
        return {
            "total_extracted": len(extracted_fields),
            "critical_fields_extracted": critical_extracted,
            "critical_coverage_ratio": critical_extracted / total_possible_fields,
            "field_categories": self._categorize_extracted_fields(extracted_fields)
        }
    
    def _categorize_extracted_fields(self, fields: Dict[str, Any]) -> Dict[str, int]:
        """Categorize extracted fields by type"""
        categories = {
            "demographics": 0,
            "vitals": 0,
            "medications": 0,
            "lab_results": 0,
            "care_plan": 0,
            "other": 0
        }
        
        for field in fields.keys():
            if any(demo in field for demo in ["patient.name", "patient.dob", "patient.gender", "patient.phone"]):
                categories["demographics"] += 1
            elif "vitals" in field:
                categories["vitals"] += 1
            elif "medication" in field:
                categories["medications"] += 1
            elif "lab_results" in field:
                categories["lab_results"] += 1
            elif "care_plan" in field:
                categories["care_plan"] += 1
            else:
                categories["other"] += 1
        
        return categories
    
    def _analyze_confidence_distribution(self, evidence_list: List[ExtractionEvidence]) -> Dict[str, Any]:
        """Analyze distribution of confidence scores"""
        if not evidence_list:
            return {"error": "No evidence available"}
        
        scores = [e.confidence_score for e in evidence_list]
        return {
            "mean": sum(scores) / len(scores),
            "min": min(scores),
            "max": max(scores),
            "high_confidence_count": sum(1 for s in scores if s >= self.confidence_thresholds["high"]),
            "medium_confidence_count": sum(1 for s in scores if self.confidence_thresholds["medium"] <= s < self.confidence_thresholds["high"]),
            "low_confidence_count": sum(1 for s in scores if s < self.confidence_thresholds["medium"])
        }
    
    def _check_critical_fields(self, extracted_fields: Dict[str, Any]) -> Dict[str, Any]:
        """Check if critical medical fields were extracted"""
        critical_status = {}
        for field in self.critical_fields:
            critical_status[field] = {
                "extracted": field in extracted_fields,
                "value": extracted_fields.get(field, ""),
                "importance": "critical"
            }
        
        return critical_status
    
    def _check_extraction_consistency(self, evidence_list: List[ExtractionEvidence]) -> Dict[str, Any]:
        """Check for consistency in extractions"""
        consistency_issues = []
        
        # Check for conflicting information
        patient_names = [e for e in evidence_list if "name" in e.field_name]
        if len(patient_names) > 1:
            names = [e.extracted_value for e in patient_names]
            if len(set(names)) > 1:
                consistency_issues.append("Multiple different patient names found")
        
        # Check date formats
        date_fields = [e for e in evidence_list if any(date_term in e.field_name for date_term in ["dob", "date"])]
        date_formats = set()
        for field in date_fields:
            if '/' in field.extracted_value:
                date_formats.add("MM/DD/YYYY")
            elif '-' in field.extracted_value:
                date_formats.add("MM-DD-YYYY")
        
        if len(date_formats) > 1:
            consistency_issues.append("Inconsistent date formats detected")
        
        return {
            "issues_found": len(consistency_issues),
            "issues": consistency_issues,
            "consistency_score": 1.0 - (len(consistency_issues) * 0.2)
        }
    
    def _generate_recommendations(
        self, 
        evidence_list: List[ExtractionEvidence],
        quality_assessment: Dict[str, Any]
    ) -> List[str]:
        """Generate recommendations for improving extraction"""
        recommendations = []
        
        # Low confidence recommendations
        low_confidence_fields = [e for e in evidence_list if e.confidence_score < self.confidence_thresholds["medium"]]
        if low_confidence_fields:
            recommendations.append(
                f"Review {len(low_confidence_fields)} low-confidence extractions: "
                f"{', '.join([e.field_name for e in low_confidence_fields])}"
            )
        
        # Missing critical fields
        extracted_field_names = [e.field_name for e in evidence_list]
        missing_critical = [field for field in self.critical_fields if field not in extracted_field_names]
        if missing_critical:
            recommendations.append(
                f"Missing critical fields: {', '.join(missing_critical)}. "
                "Consider manual review or document quality improvement."
            )
        
        # Text quality recommendations
        text_quality = quality_assessment.get("text_quality", {})
        if text_quality.get("quality_score", 0) < 0.5:
            recommendations.append(
                "Document text quality is low. Consider OCR preprocessing or higher resolution images."
            )
        
        # Coverage recommendations
        field_coverage = quality_assessment.get("field_coverage", {})
        if field_coverage.get("critical_coverage_ratio", 0) < 0.5:
            recommendations.append(
                "Low critical field coverage. Verify document contains expected medical information."
            )
        
        return recommendations
    
    def _identify_risk_flags(
        self, 
        evidence_list: List[ExtractionEvidence],
        extracted_fields: Dict[str, Any]
    ) -> List[str]:
        """Identify potential risks in extraction"""
        risk_flags = []
        
        # Critical field extraction risks
        critical_low_confidence = [
            e for e in evidence_list 
            if e.field_name in self.critical_fields and e.confidence_score < self.confidence_thresholds["medium"]
        ]
        
        if critical_low_confidence:
            risk_flags.append(
                f"LOW_CONFIDENCE_CRITICAL: {len(critical_low_confidence)} critical fields have low confidence"
            )
        
        # Missing patient identifier
        if not any("patient.name" in field for field in extracted_fields.keys()):
            risk_flags.append("MISSING_PATIENT_ID: No patient name extracted")
        
        # Medication extraction without allergy check
        if any("medication" in field for field in extracted_fields.keys()):
            if not any("allerg" in field for field in extracted_fields.keys()):
                risk_flags.append("MEDICATION_NO_ALLERGY: Medications found but no allergy information")
        
        # Inconsistent data
        if len(evidence_list) > 0:
            avg_confidence = sum(e.confidence_score for e in evidence_list) / len(evidence_list)
            if avg_confidence < self.confidence_thresholds["medium"]:
                risk_flags.append("LOW_OVERALL_CONFIDENCE: Overall extraction confidence is low")
        
        return risk_flags
    
    def generate_explanation_report(self, explanation: XAIExplanation) -> str:
        """Generate human-readable explanation report"""
        report = f"""
# Medical Document Extraction Explanation Report
**Extraction ID:** {explanation.extraction_id}
**Timestamp:** {explanation.timestamp}

## Summary
- **Fields Attempted:** {explanation.total_fields_attempted}
- **Fields Successfully Extracted:** {explanation.total_fields_extracted}
- **Overall Confidence:** {explanation.overall_confidence:.2f} ({self._get_confidence_level(explanation.overall_confidence).value})

## Field-by-Field Analysis
"""
        
        for evidence in explanation.extraction_evidence:
            confidence_level = self._get_confidence_level(evidence.confidence_score)
            report += f"""
### {evidence.field_name}
- **Extracted Value:** {evidence.extracted_value}
- **Confidence:** {evidence.confidence_score:.2f} ({confidence_level.value})
- **Context:** "{evidence.context_window[:100]}..."
- **Reasoning:** {evidence.reasoning}
"""
        
        report += f"""
## Quality Assessment
- **Text Quality Score:** {explanation.quality_assessment.get('text_quality', {}).get('quality_score', 0):.2f}
- **Critical Field Coverage:** {explanation.quality_assessment.get('field_coverage', {}).get('critical_coverage_ratio', 0):.2f}
- **Confidence Distribution:** {explanation.quality_assessment.get('confidence_distribution', {})}

## Recommendations
"""
        for rec in explanation.recommendations:
            report += f"- {rec}\n"
        
        if explanation.risk_flags:
            report += "\n## Risk Flags\n"
            for flag in explanation.risk_flags:
                report += f"⚠️ {flag}\n"
        
        return report