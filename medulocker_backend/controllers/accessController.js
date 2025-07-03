const { connectToNetwork } = require('../fabricUtils');

/**
 * Helper function to get connection with fallback to admin
 */
const getConnectionWithFallback = async (org, primaryDID) => {
  try {
    console.log(`🔑 Attempting to connect with primary identity: ${primaryDID}`);
    const connection = await connectToNetwork(org, primaryDID);
    return {
      contract: connection.contract,
      gateway: connection.gateway,
      usedIdentity: primaryDID
    };
  } catch (identityError) {
    console.log(`⚠️ Primary identity not found, falling back to admin: ${identityError.message}`);
    
    try {
      const adminConnection = await connectToNetwork(org, 'admin');
      console.log('✅ Connected with admin identity');
      return {
        contract: adminConnection.contract,
        gateway: adminConnection.gateway,
        usedIdentity: 'admin'
      };
    } catch (adminError) {
      console.error('❌ Failed to connect with admin identity:', adminError);
      throw new Error(`Unable to establish blockchain connection: ${adminError.message}`);
    }
  }
};

/**
 * Helper to standardize permissions format
 */
const standardizePermissions = (rawPermissions) => {
  if (!Array.isArray(rawPermissions)) {
    return [];
  }
  
  return rawPermissions.map(permission => ({
    ...permission,
    // Ensure conditions is always an array
    conditions: Array.isArray(permission.conditions) ? permission.conditions : []
  }));
};

/**
 * Request EHR access
 */
exports.requestEHRAccess = async (req, res) => {
  try {
    const {
      requesterDID,
      patientDID,
      accessType = 'read',
      purpose,
      justification,
      urgencyLevel = 'normal',
      expirationHours = '24',
      org = 'Org1'
    } = req.body;

    if (!requesterDID || !patientDID || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'requesterDID, patientDID, and purpose are required'
      });
    }

    const timestamp = new Date().toISOString();
    const { contract, gateway } = await connectToNetwork(org, "user2");

    const result = await contract.submitTransaction(
      'RequestEHRAccess',
      requesterDID,
      patientDID,
      accessType,
      purpose,
      justification || '',
      urgencyLevel,
      expirationHours,
      timestamp
    );

    await gateway.disconnect();

    res.status(200).json({
      success: true,
      message: 'Access request submitted successfully',
      data: {
        result: result.toString()
      }
    });

  } catch (error) {
    console.error('Error requesting EHR access:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to request EHR access',
      error: error.message
    });
  }
};

/**
 * Respond to access request
 */
exports.respondToAccessRequest = async (req, res) => {
  try {
    const { requestID } = req.params;
    const {
      patientDID,
      response, 
      conditions = '',
      org = 'Org1'
    } = req.body;
    console.log(patientDID, response)
    console.log(req.body)
    if (!patientDID || !response) {
      return res.status(400).json({
        success: false,
        message: 'patientDID and response are required'
      });
    }

    const timestamp = new Date().toISOString();
    const { contract, gateway } = await connectToNetwork(org,"user2");

    const result = await contract.submitTransaction(
      'RespondToAccessRequest',
      requestID,
      patientDID,
      response,
      conditions,
      timestamp
    );

    await gateway.disconnect();

    res.status(200).json({
      success: true,
      message: `Access request ${response}d successfully`,
      data: {
        requestID,
        response,
        result: result.toString()
      }
    });

  } catch (error) {
    console.error('Error responding to access request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to respond to access request',
      error: error.message
    });
  }
};

/**
 * Check EHR access
 */
exports.checkEHRAccess = async (req, res) => {
  try {
    const { providerDID, patientDID } = req.params;
    const { accessType = 'read', org = 'Org1' } = req.query;

    const { contract, gateway } = await connectToNetwork(org, providerDID);
    const result = await contract.evaluateTransaction('CheckEHRAccess', providerDID, patientDID, accessType);
    await gateway.disconnect();

    const hasAccess = result.toString() === 'true';

    res.status(200).json({
      success: true,
      data: {
        providerDID,
        patientDID,
        accessType,
        hasAccess
      }
    });

  } catch (error) {
    console.error('Error checking EHR access:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check EHR access',
      error: error.message
    });
  }
};

/**
 * Get patient access permissions
 */
exports.getPatientAccessPermissions = async (req, res) => {
  let gateway = null;
  
  try {
    const { patientDID } = req.params;
    const { org = 'Org1' } = req.query;

    // Get connection with fallback to admin
    const { contract, gateway: connectionGateway, usedIdentity } = 
      await getConnectionWithFallback(org, "user2");
    
    gateway = connectionGateway;
    
    const result = await contract.evaluateTransaction('GetPatientAccessPermissions', patientDID);
    
    // Parse and standardize the permissions
    const rawPermissions = JSON.parse(result.toString());
    const permissions = standardizePermissions(rawPermissions);
    
    await gateway.disconnect();
    gateway = null;

    res.status(200).json({
      success: true,
      data: {
        permissions,
        patientDID,
        queriedAs: usedIdentity
      }
    });

  } catch (error) {
    console.error('Error retrieving patient access permissions:', error);
    
    // Handle schema validation error specifically
    if (error.message && error.message.includes('Expected: array, given: null')) {
      console.log('💡 Schema validation error detected, trying to fix response format');
      
      try {
        const { patientDID } = req.params;
        const { org = 'Org1' } = req.query;
        
        // Connect with admin for better reliability
        const adminConnection = await connectToNetwork(org, 'admin');
        const rawResult = await adminConnection.contract.evaluateTransaction('GetPatientAccessPermissions', patientDID);
        await adminConnection.gateway.disconnect();
        
        // Manually fix the response format
        let fixedData;
        try {
          const parsedData = JSON.parse(rawResult.toString());
          fixedData = standardizePermissions(parsedData);
        } catch (parseError) {
          console.error('Error parsing data from admin connection:', parseError);
          throw new Error('Failed to parse access permissions data');
        }
        
        return res.status(200).json({
          success: true,
          data: {
            permissions: fixedData,
            patientDID,
            queriedAs: 'admin'
          }
        });
      } catch (fallbackError) {
        console.error('Error in fallback logic:', fallbackError);
        return res.status(500).json({
          success: false,
          message: 'Failed to retrieve access permissions',
          error: fallbackError.message
        });
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve access permissions',
      error: error.message
    });
  }
};

/**
 * Get patient access requests
 */
exports.getPatientAccessRequests = async (req, res) => {
  try {
    const { patientDID } = req.params;
    const { org = 'Org1' } = req.query;

    const { contract, gateway } = await connectToNetwork(org, "user2");
    const result = await contract.evaluateTransaction('GetPatientAccessRequests', patientDID);
    await gateway.disconnect();

    const requests = JSON.parse(result.toString());

    res.status(200).json({
      success: true,
      data: requests
    });

  } catch (error) {
    console.error('Error retrieving patient access requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve access requests',
      error: error.message
    });
  }
};

/**
 * Revoke EHR access
 */
exports.revokeEHRAccess = async (req, res) => {
  try {
    const { permissionID } = req.params;
    const {
      revokedBy,
      reason = 'Access revoked',
      org = 'Org1'
    } = req.body;

    if (!revokedBy) {
      return res.status(400).json({
        success: false,
        message: 'revokedBy is required'
      });
    }

    const timestamp = new Date().toISOString();
    const { contract, gateway } = await connectToNetwork(org, "user2");

    const result = await contract.submitTransaction(
      'RevokeEHRAccess',
      permissionID,
      revokedBy,
      reason,
      timestamp
    );

    await gateway.disconnect();

    res.status(200).json({
      success: true,
      message: 'Access revoked successfully',
      data: {
        permissionID,
        revokedBy,
        reason,
        result: result.toString()
      }
    });

  } catch (error) {
    console.error('Error revoking EHR access:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to revoke EHR access',
      error: error.message
    });
  }
};

/**
 * Get access logs
 */
exports.getAccessLogs = async (req, res) => {
  try {
    const { did } = req.params;
    const { org = 'Org1', requestorId = 'admin' } = req.query;

    const { contract, gateway } = await connectToNetwork(org, requestorId);
    const result = await contract.evaluateTransaction('GetAccessLogs', did);
    await gateway.disconnect();

    const logs = JSON.parse(result.toString());

    res.status(200).json({
      success: true,
      data: logs
    });

  } catch (error) {
    console.error('Error retrieving access logs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve access logs',
      error: error.message
    });
  }
};

module.exports = exports;