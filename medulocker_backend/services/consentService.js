const crypto = require('crypto');

const generateConsentRequest = (did, documentHash, extractedFields, providerName) => {
  return {
    consentId: `consent-${Date.now()}`,
    patientDID: did,
    documentHash: documentHash,
    fieldsToUpdate: extractedFields,
    providerName: providerName,
    requestedAt: new Date().toISOString(),
    status: 'pending',
    consentType: 'ehr_update',
    description: `Request to update EHR with data extracted from document`,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
  };
};

const consentRequests = new Map();

const storeConsentRequest = async (consentRequest) => {
  consentRequests.set(consentRequest.consentId, consentRequest);
  return consentRequest;
};

const getConsentRequest = async (consentId) => {
  return consentRequests.get(consentId);
};

const updateConsentStatus = async (consentId, status, patientSignature = null) => {
  const consent = consentRequests.get(consentId);
  if (consent) {
    consent.status = status;
    consent.respondedAt = new Date().toISOString();
    if (patientSignature) {
      consent.patientSignature = patientSignature;
    }
    consentRequests.set(consentId, consent);
  }
  return consent;
};

const getConsentsByDID = async (did) => {
  const userConsents = [];
  for (const [id, consent] of consentRequests) {
    if (consent.patientDID === did) {
      userConsents.push(consent);
    }
  }
  return userConsents;
};

module.exports = {
  generateConsentRequest,
  storeConsentRequest,
  getConsentRequest,
  updateConsentStatus,
  getConsentsByDID
};