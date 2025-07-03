from typing import List, Dict, Any, Optional, Union
from pydantic import BaseModel, Field
from datetime import datetime
from enum import Enum

class Gender(str, Enum):
    male = "male"
    female = "female"
    other = "other"

class Patient(BaseModel):
    uhid: str = ""
    name: str = ""
    dob: str = ""
    gender: str = "male"
    phone: str = ""
    email: str = ""
    address: str = ""
    emergency_contact: str = ""
    biometric_hash: str = ""

class Prenatal(BaseModel):
    pregnancy_status: str = "No records"
    risk_factors: List[str] = []

class LongitudinalHistory(BaseModel):
    prenatal: Prenatal = Prenatal()
    childhood_immunization: List[str] = []
    adult_medical_history: List[str] = []

class Vitals(BaseModel):
    BP: str = ""
    Temperature: str = ""

class ClinicalData(BaseModel):
    vitals: Vitals = Vitals()
    medications: List[str] = []
    allergies: List[str] = []
    immunizations: List[str] = []
    procedures: List[str] = []

class CarePlan(BaseModel):
    encounter_id: str = ""
    type: str = ""
    date: str = ""
    goal: str = ""
    planned_activities: List[str] = []
    timeline: str = ""
    care_team: List[str] = []

class FamilyMember(BaseModel):
    condition: str = ""
    icd10: str = ""
    onset_age: Optional[int] = None
    genetic_condition: str = ""
    test_date: str = ""
    report_reference: str = ""

class FamilyHistory(BaseModel):
    father: FamilyMember = FamilyMember()

class SDOH(BaseModel):
    housing_status: str = ""
    food_insecurity: bool = False
    education_level: str = ""
    employment_status: str = ""
    income_bracket: str = ""
    primary_language: str = ""

class AdvanceDirectives(BaseModel):
    dnr: bool = False
    organ_donor: bool = False
    directive_document: str = ""
    witness_signature: str = ""
    effective_date: str = ""
    revocation_date: Optional[str] = None

class EPrescription(BaseModel):
    rx_id: str = ""
    date: str = ""
    drug: str = ""
    dosage: str = ""
    duration: int = 0
    prescriber_id: str = ""
    digital_signature: str = ""
    insurance_scheme: str = ""

class LabResults(BaseModel):
    test_name: str = ""
    value: str = ""
    loinc_code: str = ""
    date: str = ""

class Reports(BaseModel):
    pass

class Structured(BaseModel):
    lab_results: LabResults = LabResults()
    reports: Reports = Reports()

class Unstructured(BaseModel):
    clinical_notes: str = ""
    radiology_reports: str = ""
    patient_summary: str = ""

class Wearables(BaseModel):
    steps: int = 0
    HR: int = 0

class RemoteMetrics(BaseModel):
    SpO2: int = 0
    Glucose: int = 0

class IoTData(BaseModel):
    wearables: Wearables = Wearables()
    remote_metrics: RemoteMetrics = RemoteMetrics()
    imaging_device_path: str = ""

class MultimodalData(BaseModel):
    structured: Structured = Structured()
    unstructured: Unstructured = Unstructured()
    iot_data: IoTData = IoTData()

class Location(BaseModel):
    state: str = ""
    coordinates: str = ""

class PublicHealthReporting(BaseModel):
    disease: str = ""
    icd10: str = ""
    notification_type: str = ""
    report_date: str = ""
    facility_id: str = ""
    case_category: str = ""
    pregnancy_status: bool = False
    death_outcome: bool = False
    location: Location = Location()
    notifiable_disease: bool = False
    contact_tracing_initiated: bool = False

class LegalCompliance(BaseModel):
    pndt_consent: bool = False
    pndt_report_reference: str = ""
    imaging_purpose: str = ""
    facility_registration: str = ""
    establishment_type: str = ""
    ayush_data_present: bool = False
    practitioner_registration_id: str = ""
    imaging_tags_present: bool = False
    geo_tagged_location: str = ""
    ayush_method_type: str = ""

class SecurityCompliance(BaseModel):
    encryption: str = "AES-256-GCM-SHA3"
    public_key: str = "test-key-123"
    authentication: str = "OAuth2.0"
    rbac: str = "Role-Based Access Control (NIST SP 800-162)"
    ledger_integrity: str = "sha3-verified"

class APIEndpoints(BaseModel):
    patient_lookup: str = ""
    lab_submission: str = ""

class Terminologies(BaseModel):
    snomed: str = ""
    loinc: str = ""
    icd10: str = ""

class Interoperability(BaseModel):
    api_endpoints: APIEndpoints = APIEndpoints()
    terminologies: Terminologies = Terminologies()
    dicom_web_url: str = ""

class ConsentManagement(BaseModel):
    consent_id: str = ""
    status: str = "active"
    patient_abha: str = ""
    scope: str = "clinical"
    actors: List[str] = []
    signed_timestamp: str = ""
    blockchain_tx: str = ""

class AIClinicalDecisionSupport(BaseModel):
    risk_scores: List[str] = []
    decision_support: List[str] = []

class EHR(BaseModel):
    ehr_id: str
    timestamp: str = Field(default_factory=lambda: datetime.now().isoformat())
    patient: Patient = Patient()
    longitudinal_history: LongitudinalHistory = LongitudinalHistory()
    clinical_data: ClinicalData = ClinicalData()
    care_plan: CarePlan = CarePlan()
    family_history: FamilyHistory = FamilyHistory()
    sdoh: SDOH = SDOH()
    advance_directives: AdvanceDirectives = AdvanceDirectives()
    eprescription: EPrescription = EPrescription()
    multimodal_data: MultimodalData = MultimodalData()
    public_health_reporting: PublicHealthReporting = PublicHealthReporting()
    legal_compliance: LegalCompliance = LegalCompliance()
    audit_trail: List[str] = []
    security_compliance: SecurityCompliance = SecurityCompliance()
    interoperability: Interoperability = Interoperability()
    consent_management: ConsentManagement = ConsentManagement()
    ai_clinical_decision_support: AIClinicalDecisionSupport = AIClinicalDecisionSupport()

class DocumentProcessRequest(BaseModel):
    existing_ehr: EHR
    extraction_fields: Optional[List[str]] = None  # Optional: specify which fields to extract

class DocumentProcessResponse(BaseModel):
    success: bool
    updated_ehr: Optional[EHR] = None
    extracted_text: Optional[str] = None
    extracted_fields: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
