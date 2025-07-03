const { connectToNetwork } = require('../fabricUtils');
const { Wallets } = require('fabric-network');
const FabricCAServices = require('fabric-ca-client');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { initializeStandardEHR } = require('../services/standardEHRService');

/**
 * Create a new user in the system
 */
exports.createUser = async (req, res) => {
  try {
    const {
      did,
      fullName,
      userData,
      publicKey,
      role = 'patient',
      organization = 'Org1',
      patientData
    } = req.body;
    console.log(req.body)
    if (!did || !fullName || !publicKey) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: did, fullName, publicKey'
      });
    }

    const timestamp = new Date().toISOString();
    const { targetOrg, needsFabricIdentity } = determineOrganizationAndAccess(role);

    // Create Fabric identity if needed
    let certificateCreated = false;
    if (needsFabricIdentity) {
      try {
        await registerUserWithFabricCA(did, targetOrg);
        certificateCreated = true;
      } catch (error) {
        console.warn(`Fabric certificate creation failed: ${error.message}`);
      }
    }


    const { contract, gateway } = await connectToNetwork(targetOrg, 'admin');


    const result = await contract.submitTransaction(
      'CreateUser',
      did,
      fullName,
      JSON.stringify(userData || {}),
      publicKey,
      role,
      organization || targetOrg,
      timestamp
    );

    await gateway.disconnect();

    let ehrResult = null;
    if (role.toLowerCase() === 'patient') {
      ehrResult = {
        initialized: true,
        ipfsHash: "",
        note: "StandardEHR automatically initialized by blockchain contract",
        blockchainStatus: "initialized"
      };

      
      let personalInfo = null;

      if (patientData) {
        if (patientData.personalInfo && typeof patientData.personalInfo === 'object') {
          personalInfo = patientData.personalInfo;
        } else if (typeof patientData === 'object' && !patientData.personalInfo) {
         
          personalInfo = patientData;
        }
      }

      if (personalInfo && Object.keys(personalInfo).length > 0) {
        try {
          // Create IPFS file with patient data
          const { ipfsHash } = await initializeStandardEHR(did, personalInfo, userData, publicKey);
          ehrResult.availableIPFSFile = ipfsHash;

          // IMPORTANT: Update the blockchain EHR with the IPFS hash
          console.log('Linking IPFS hash to blockchain EHR...');
          const { contract: updateContract, gateway: updateGateway } = await connectToNetwork(targetOrg, 'admin');

          const updateResult = await updateContract.submitTransaction(
            'UpdateStandardEHR',
            did,
            ipfsHash,
            'admin',
            'Initial patient data upload during user creation',
            new Date().toISOString()
          );

          await updateGateway.disconnect();

          ehrResult.ipfsHash = ipfsHash;
          ehrResult.blockchainUpdated = true;
          ehrResult.updateResult = updateResult.toString();
          ehrResult.note = "StandardEHR initialized in blockchain and linked with IPFS file containing patient data.";

        } catch (error) {
          console.error('IPFS file creation or blockchain update failed:', error);
          ehrResult.ipfsError = error.message;
          ehrResult.blockchainUpdated = false;
        }
      } else {
        ehrResult.note = "StandardEHR initialized in blockchain. No patient data provided for IPFS file creation.";
      }
    }

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        did,
        fullName,
        role,
        organization: targetOrg,
        certificateCreated,
        standardEHR: ehrResult,
        blockchainResult: result.toString()
      }
    });

  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user',
      error: error.message
    });
  }
};


exports.getUser = async (req, res) => {
  try {
    const { did } = req.params;
    const { org = 'Org1', requestorId = 'admin' } = req.query;

    const { contract, gateway } = await connectToNetwork(org, requestorId);
    const result = await contract.evaluateTransaction('GetUser', did);
    await gateway.disconnect();

    const user = JSON.parse(result.toString());

    res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Error retrieving user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user',
      error: error.message
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { did } = req.params;
    const { org = 'Org1', requestorId = 'admin', userData } = req.body;

    if (!userData) {
      return res.status(400).json({
        success: false,
        message: 'userData is required'
      });
    }

    const timestamp = new Date().toISOString();
    const { contract, gateway } = await connectToNetwork(org, requestorId);

    const result = await contract.submitTransaction(
      'UpdateUser',
      did,
      JSON.stringify(userData),
      timestamp
    );

    await gateway.disconnect();

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: {
        did,
        result: result.toString()
      }
    });

  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    });
  }
};

// Helper functions
function determineOrganizationAndAccess(role) {
  const org1Roles = ['patient', 'doctor', 'nurse', 'specialist', 'physician', 'lab_technician', 'hospital_admin'];
  const org2Roles = ['insurance_agent', 'regulator', 'pharmacist', 'auditor', 'admin'];
  const certificateRoles = ['doctor', 'specialist', 'hospital_admin', 'physician', 'insurance_agent', 'regulator', 'auditor', 'admin'];

  let targetOrg = org1Roles.includes(role.toLowerCase()) ? 'Org1' : 'Org2';
  const needsFabricIdentity = certificateRoles.includes(role.toLowerCase());

  return { targetOrg, needsFabricIdentity };
}

async function registerUserWithFabricCA(userId, org) {
  const ccpPath = path.resolve(__dirname, '..', 'connection', `connection-${org.toLowerCase()}.json`);
  const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

  const caInfo = ccp.certificateAuthorities[`ca.${org.toLowerCase()}.example.com`];
  const ca = new FabricCAServices(caInfo.url);

  const walletPath = path.join(__dirname, '..', 'wallet', org.toLowerCase());
  const wallet = await Wallets.newFileSystemWallet(walletPath);

  const userIdentity = await wallet.get(userId);
  if (userIdentity) return;

  const adminIdentity = await wallet.get('admin');
  if (!adminIdentity) throw new Error(`Admin for ${org} not found in wallet`);

  const provider = wallet.getProviderRegistry().getProvider(adminIdentity.type);
  const adminUser = await provider.getUserContext(adminIdentity, 'admin');

  const secret = await ca.register({
    affiliation: `${org.toLowerCase()}.department1`,
    enrollmentID: userId,
    role: 'client'
  }, adminUser);

  const enrollment = await ca.enroll({
    enrollmentID: userId,
    enrollmentSecret: secret
  });

  const x509Identity = {
    credentials: {
      certificate: enrollment.certificate,
      privateKey: enrollment.key.toBytes(),
    },
    mspId: `${org}MSP`,
    type: 'X.509',
  };

  await wallet.put(userId, x509Identity);
}

module.exports = exports;