const { connectToNetwork } = require('../fabricUtils');
const { 
  getStandardEHRFromIPFS, 
  updateStandardEHRFields, 
  uploadUpdatedEHR 
} = require('../services/standardEHRService');

/**
 * Get Standard EHR for a patient
 */
exports.getStandardEHR = async (req, res) => {
  try {
    const { did } = req.params;
    const { org = 'Org1', requestorId = 'admin' } = req.query;

    const { contract, gateway } = await connectToNetwork(org, requestorId);
    const result = await contract.evaluateTransaction('GetStandardEHR', did);
    await gateway.disconnect();

    const ehrInfo = JSON.parse(result.toString());

    // Get full EHR from IPFS if hash exists
    let fullEHR = null;
    if (ehrInfo.ipfsHash) {
      fullEHR = await getStandardEHRFromIPFS(ehrInfo.ipfsHash);
    }

    res.status(200).json({
      success: true,
      data: {
        ehrInfo,
        fullEHR
      }
    });

  } catch (error) {
    console.error('Error retrieving Standard EHR:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve Standard EHR',
      error: error.message
    });
  }
};

/**
 * Update Standard EHR
 */
exports.updateStandardEHR = async (req, res) => {
  try {
    const { did } = req.params;
    const { 
      org = 'Org1', 
      requestorId = 'admin', 
      newIPFSHash, 
      updateReason = 'Manual update',
      extractedData
    } = req.body;

    let finalIPFSHash = newIPFSHash;

    // If extractedData provided, update EHR with new data
    if (extractedData && !newIPFSHash) {
      // Get current EHR
      const { contract: getContract, gateway: getGateway } = await connectToNetwork(org, requestorId);
      const currentEHRResult = await getContract.evaluateTransaction('GetStandardEHR', did);
      await getGateway.disconnect();

      const currentEHRInfo = JSON.parse(currentEHRResult.toString());
      const currentEHR = await getStandardEHRFromIPFS(currentEHRInfo.ipfsHash);

      // Update with extracted data
      const updatedEHR = updateStandardEHRFields(currentEHR, extractedData);
      finalIPFSHash = await uploadUpdatedEHR(updatedEHR, did);
    }

    if (!finalIPFSHash) {
      return res.status(400).json({
        success: false,
        message: 'Either newIPFSHash or extractedData must be provided'
      });
    }

    const timestamp = new Date().toISOString();
    const { contract, gateway } = await connectToNetwork(org, requestorId);
    
    const result = await contract.submitTransaction(
      'UpdateStandardEHR',
      did,
      finalIPFSHash,
      requestorId,
      updateReason,
      timestamp
    );

    await gateway.disconnect();

    res.status(200).json({
      success: true,
      message: 'Standard EHR updated successfully',
      data: {
        did,
        newIPFSHash: finalIPFSHash,
        result: result.toString()
      }
    });

  } catch (error) {
    console.error('Error updating Standard EHR:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update Standard EHR',
      error: error.message
    });
  }
};

/**
 * Get EHR update history
 */
exports.getEHRUpdateHistory = async (req, res) => {
  try {
    const { did } = req.params;
    const { org = 'Org1', requestorId = 'admin' } = req.query;

    const { contract, gateway } = await connectToNetwork(org, requestorId);
    const result = await contract.evaluateTransaction('GetEHRUpdateHistory', did);
    await gateway.disconnect();

    const history = JSON.parse(result.toString());

    res.status(200).json({
      success: true,
      data: history
    });

  } catch (error) {
    console.error('Error retrieving EHR update history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve EHR update history',
      error: error.message
    });
  }
};

/**
 * Get Standard EHR with permission check
 */
exports.getStandardEHRWithPermission = async (req, res) => {
  try {
    const { patientDID } = req.params;
    const { org = 'Org1', requesterDID } = req.query;

    if (!requesterDID) {
      return res.status(400).json({
        success: false,
        message: 'requesterDID is required'
      });
    }

    const { contract, gateway } = await connectToNetwork(org, requesterDID);
    const result = await contract.evaluateTransaction('GetStandardEHRWithPermission', patientDID, requesterDID);
    await gateway.disconnect();

    const ehrInfo = JSON.parse(result.toString());

    // Get full EHR from IPFS
    let fullEHR = null;
    if (ehrInfo.ipfsHash) {
      fullEHR = await getStandardEHRFromIPFS(ehrInfo.ipfsHash);
    }

    res.status(200).json({
      success: true,
      data: {
        ehrInfo,
        fullEHR
      }
    });

  } catch (error) {
    console.error('Error retrieving Standard EHR with permission:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve Standard EHR',
      error: error.message
    });
  }
};

module.exports = exports;