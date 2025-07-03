const pinataSDK = require('@pinata/sdk');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { v4: uuidv4 } = require('uuid');
const dotenv = require('dotenv');

dotenv.config({ path: '.env' });
// Initialize Pinata client with API keys
const pinata = new pinataSDK({
  pinataApiKey: process.env.PINATA_API_KEY, 
  pinataSecretApiKey: process.env.PINATA_SECRET_API_KEY
});

/**
 * Upload document to IPFS via Pinata and store metadata
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.uploadDocumentToIPFS = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No document provided' });
    }

    const metadata = req.body.metadata ? JSON.parse(req.body.metadata) : {};
    
    const tempFilePath = path.join(os.tmpdir(), `${uuidv4()}-${req.file.originalname}`);
    fs.writeFileSync(tempFilePath, req.file.buffer);
    
    // Prepare pinata options with metadata
    const pinataOptions = {
      pinataMetadata: {
        name: req.file.originalname,
      },
      pinataOptions: {
        cidVersion: 1
      }
    };
    
    const fileResult = await pinata.pinFromFS(tempFilePath, pinataOptions);
    
    fs.unlinkSync(tempFilePath);
    const completeMetadata = {
      ...metadata,
      filename: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      ipfsCid: fileResult.IpfsHash,
      uploadDate: new Date()
    };
    const metadataOptions = {
      pinataMetadata: {
        name: `metadata-${fileResult.IpfsHash}.json`,
      },
      pinataOptions: {
        cidVersion: 1
      }
    };
    
    // Write metadata to temp file for Pinata
    const metadataTempFilePath = path.join(os.tmpdir(), `metadata-${uuidv4()}.json`);
    fs.writeFileSync(metadataTempFilePath, JSON.stringify(completeMetadata));
    
    // Upload metadata file
    const metadataResult = await pinata.pinFromFS(metadataTempFilePath, metadataOptions);
    
    // Remove temporary metadata file
    fs.unlinkSync(metadataTempFilePath);
    
    // Return success response with CIDs
    res.status(200).json({
      success: true,
      fileCid: fileResult.IpfsHash,
      metadataCid: metadataResult.IpfsHash,
      fileUrl: `https://gateway.pinata.cloud/ipfs/${fileResult.IpfsHash}`,
      metadataUrl: `https://gateway.pinata.cloud/ipfs/${metadataResult.IpfsHash}`,
      metadata: completeMetadata
    });
    
  } catch (error) {
    console.error('Pinata upload error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to upload to IPFS via Pinata', 
      error: error.message 
    });
  }
};