const { Gateway, Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

async function connectContract() {
  const ccpPath = path.resolve(__dirname, 'connection', 'connection-org1.json');
  const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

  const wallet = await Wallets.newFileSystemWallet(path.join(__dirname, 'wallet'));
  const identity = await wallet.get('appUser');
  if (!identity) throw new Error('appUser not found in wallet');

  const gateway = new Gateway();
  await gateway.connect(ccp, {
    wallet,
    identity: 'appUser',
    discovery: { enabled: true, asLocalhost: true }
  });

  const network = await gateway.getNetwork('mychannel');
  const contract = network.getContract('record');

  return { gateway, contract };
}

async function createEHR() {
  const { gateway, contract } = await connectContract();

  const result = await contract.submitTransaction(
    'CreateEHRRecord',
    'record456',
    'did:patient:003',
    'Ravi',
    'Dr. Neha',
    'Diagnosis: Cold and cough',
    'QmZ12Hash',
    'signedByNeha',
    '2025-06-16T07:10:00.000Z'
  );

  console.log('✅ Chaincode invoke successful:', result.toString());
  await gateway.disconnect();
}

module.exports = { createEHR };
