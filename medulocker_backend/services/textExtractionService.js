const axios = require('axios');

// Mock text extraction service - replace with actual OCR/NLP service
const extractMedicalDataFromText = (text) => {
  const extractedData = {};
  
  // Vitals extraction
  const bpMatch = text.match(/BP:?\s*(\d+\/\d+)/i) || text.match(/blood pressure:?\s*(\d+\/\d+)/i);
  const tempMatch = text.match(/temp(?:erature)?:?\s*(\d+\.?\d*[°]?[CF]?)/i);
  const hrMatch = text.match(/heart rate:?\s*(\d+)/i) || text.match(/HR:?\s*(\d+)/i);
  
  if (bpMatch || tempMatch || hrMatch) {
    extractedData.vitals = {};
    if (bpMatch) extractedData.vitals.BP = bpMatch[1];
    if (tempMatch) extractedData.vitals.Temperature = tempMatch[1];
    if (hrMatch) extractedData.vitals.HeartRate = hrMatch[1];
  }
  
  // Medications extraction
  const medicationPatterns = [
    /prescribed:?\s*([^.]+)/i,
    /medication:?\s*([^.]+)/i,
    /take\s+([^.]+)/i
  ];
  
  const medications = [];
  medicationPatterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) {
      const medText = matches[1].trim();
      // Simple parsing - you'd want more sophisticated NLP here
      medications.push({
        name: medText.split(' ')[0],
        dosage: medText.includes('mg') ? medText.match(/\d+mg/)?.[0] : ''
      });
    }
  });
  
  if (medications.length > 0) {
    extractedData.medications = medications;
  }
  
  // Allergies extraction
  const allergyMatch = text.match(/allergic to:?\s*([^.]+)/i) || text.match(/allergies:?\s*([^.]+)/i);
  if (allergyMatch) {
    extractedData.allergies = allergyMatch[1].split(',').map(a => a.trim());
  }
  
  // Lab results extraction
  const hba1cMatch = text.match(/HbA1c:?\s*(\d+\.?\d*%?)/i);
  const glucoseMatch = text.match(/glucose:?\s*(\d+)/i);
  
  if (hba1cMatch || glucoseMatch) {
    extractedData.lab_results = {};
    if (hba1cMatch) {
      extractedData.lab_results.test_name = "HbA1c";
      extractedData.lab_results.value = hba1cMatch[1];
      extractedData.lab_results.date = new Date().toISOString().split('T')[0];
    }
    if (glucoseMatch) {
      extractedData.lab_results.glucose = glucoseMatch[1];
    }
  }
  
  // Clinical notes - entire text if it contains medical keywords
  const medicalKeywords = ['diagnosis', 'treatment', 'symptoms', 'examination', 'assessment'];
  if (medicalKeywords.some(keyword => text.toLowerCase().includes(keyword))) {
    extractedData.clinical_notes = text;
  }
  
  return extractedData;
};

// Extract data from document buffer (OCR)
const extractFromDocument = async (buffer, mimetype) => {
  try {
    // This is a mock implementation
    // In real implementation, you'd use services like:
    // - Google Cloud Vision API
    // - AWS Textract
    // - Azure Cognitive Services
    // - Tesseract.js for basic OCR
    
    let extractedText = '';
    
    if (mimetype.includes('pdf')) {
      // Mock PDF text extraction
      extractedText = "Patient shows BP: 120/80, Temperature: 98.6F. Prescribed: Paracetamol 500mg. Allergic to: Penicillin. HbA1c: 6.5%. Diagnosis: Hypertension under control.";
    } else if (mimetype.includes('image')) {
      // Mock image OCR
      extractedText = "Blood pressure reading: 120/80 mmHg. Patient reports feeling better after medication.";
    } else {
      // For text files
      extractedText = buffer.toString();
    }
    
    return extractMedicalDataFromText(extractedText);
  } catch (error) {
    console.error('Error extracting text from document:', error);
    throw error;
  }
};

module.exports = {
  extractMedicalDataFromText,
  extractFromDocument
};