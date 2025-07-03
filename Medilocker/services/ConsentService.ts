
import axios from 'axios';

const API_URL='https://0zsl0d7v-12000.inc1.devtunnels.ms'

export interface ConsentRequest {
  requesterDID: string;
  patientDID: string;
  accessType: 'read' | 'write' | 'full';
  purpose: string;
  justification: string;
  urgencyLevel: 'normal' | 'urgent' | 'emergency';
  expirationHours: string;
  org: string;
}

export interface ConsentResponse {
  requestID: string;
  status: 'approved' | 'denied' | 'pending';
    requesterDID: string;
  patientDID: string;
  requestedAccess: string; 
  purpose: string;
  justification: string;
  urgencyLevel: string;
  requestedAt: string;
  expiresAt: string;
}

export const transformConsentRequest = (request: any): ConsentResponse => {
  return {
    ...request,
    requestID: request.requestId, // Map to expected property name
    details: {
      accessType: request.requestedAccess,
      purpose: request.purpose,
      justification: request.justification,
      urgencyLevel: request.urgencyLevel,
      expirationHours: "24", 
      requestedAt: request.requestedAt
    },
    requester: {
      did: request.requesterDID,
      name: "Requesting Provider", 
      org: "Healthcare Organization" 
    }
  };
};

class ConsentService {
  // Request access to a patient's EHR
  async requestEHRAccess(consentRequest: ConsentRequest): Promise<any> {
    try {
      const response = await axios.post(`${API_URL}/api/access/request`, consentRequest);
      return response.data;
    } catch (error) {
      console.error('Error requesting EHR access:', error);
      throw error;
    }
  }

  // Respond to an access request (approve/deny)
  async  respondToAccessRequest(requestID: string, approved: boolean, patientDID: string, conditions: string = '', org: string = 'Org1'): Promise<any> {
    try {
      const response = await axios.put(`${API_URL}/api/access/request/${requestID}/respond`, {
        patientDID,
        response: approved ? 'approve' : 'deny',
        conditions,
        org
      });
      return response.data;
    } catch (error) {
      console.error('Error responding to access request:', error);
      throw error;
    }
  }

  // Check if a provider has access to a patient's EHR
  async checkEHRAccess(providerDID: string, patientDID: string): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/api/access/check/${providerDID}/${patientDID}`);
      return response.data;
    } catch (error) {
      console.error('Error checking EHR access:', error);
      throw error;
    }
  }

  // Get all access permissions for a patient
  async getPatientAccessPermissions(patientDID: string): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/api/access/permissions/${patientDID}`);
      return response.data;
    } catch (error) {
      console.error('Error getting patient access permissions:', error);
      throw error;
    }
  }

  // Get all access requests for a patient
  async getPatientAccessRequests(patientDID: string): Promise<ConsentResponse[]> {
    try {
      const response = await axios.get(`${API_URL}/api/access/requests/${patientDID}`);
     console.log(response.data)
     if (response.data.success && Array.isArray(response.data.data)) {
        return response.data.data.map(transformConsentRequest);
      }
      return [];
    } catch (error) {
      console.error('Error getting patient access requests:', error);
      throw error;
    }
  }

  // Revoke an access permission
  async revokeEHRAccess(permissionID: string): Promise<any> {
    try {
      const response = await axios.delete(`${API_URL}/api/access/permission/${permissionID}`);
      return response.data;
    } catch (error) {
      console.error('Error revoking EHR access:', error);
      throw error;
    }
  }

  // Get access logs for a user
  async getAccessLogs(did: string): Promise<any> {
    try {
      const response = await axios.get(`${API_URL}/api/access/logs/${did}`);
      return response.data;
    } catch (error) {
      console.error('Error getting access logs:', error);
      throw error;
    }
  }
}

export default new ConsentService();