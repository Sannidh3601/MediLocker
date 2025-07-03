// fabricUtils.js
const { Gateway, Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

async function connectToNetwork(org, userId) {
  const orgLower = org.toLowerCase();
  const ccpPath = path.resolve(__dirname, 'connection', `connection-${orgLower}.json`);
  const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

  const walletPath = path.join(__dirname, 'wallet', orgLower);
  const wallet = await Wallets.newFileSystemWallet(walletPath);

  const identity = await wallet.get(userId);
  if (!identity) {
    throw new Error(`❌ Identity ${userId} not found in wallet for ${org}`);
  }

  const gateway = new Gateway();
  await gateway.connect(ccp, {
    wallet,
    identity: userId,
    discovery: { enabled: true, asLocalhost: true }
  });

  const network = await gateway.getNetwork('mychannel');
  const contract = network.getContract('record'); 

  return { contract, gateway };
}

module.exports = { connectToNetwork };
