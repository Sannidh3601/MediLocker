const FabricCAServices = require('fabric-ca-client');
const { Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');

async function main() {
  try {
    const orgArg = process.argv[2];
    const userId = process.argv[3];

    if (!orgArg || !userId) {
      console.log('❗ Usage: node registerUser.js Org1|Org2 userId');
      return;
    }

    const org = orgArg.toLowerCase();
    const orgName = org === 'org1' ? 'Org1MSP' : org === 'org2' ? 'Org2MSP' : null;

    if (!orgName) {
      console.error('❌ Invalid org name. Use Org1 or Org2');
      return;
    }

    // Set paths dynamically based on org
    const ccpPath = path.resolve(__dirname, 'connection', `connection-${org}.json`);
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    const caHost = `ca.${org}.example.com`;
    const caURL = ccp.certificateAuthorities[caHost].url;
    const ca = new FabricCAServices(caURL);

    const walletPath = path.join(__dirname, 'wallet', org);
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    const userIdentity = await wallet.get(userId);
    if (userIdentity) {
      console.log(`✅ ${userId} already exists in the wallet`);
      return;
    }

    const adminIdentity = await wallet.get('admin');
    if (!adminIdentity) {
      console.log(`❌ Admin identity not found in wallet. Enroll admin for ${orgArg} first.`);
      return;
    }

    const provider = wallet.getProviderRegistry().getProvider(adminIdentity.type);
    const adminUser = await provider.getUserContext(adminIdentity, 'admin');

    const secret = await ca.register({
      affiliation: `${org}.department1`,
      enrollmentID: userId,
      role: 'client',
    }, adminUser);

    const enrollment = await ca.enroll({
      enrollmentID: userId,
      enrollmentSecret: secret,
    });

    const x509Identity = {
      credentials: {
        certificate: enrollment.certificate,
        privateKey: enrollment.key.toBytes(),
      },
      mspId: orgName,
      type: 'X.509',
    };

    await wallet.put(userId, x509Identity);
    console.log(`✅ Registered and enrolled ${userId} into ${orgArg}`);
  } catch (error) {
    console.error(`❌ Failed to register user: ${error}`);
  }
}

main();
