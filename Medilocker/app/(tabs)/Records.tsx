import { Feather, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Print from 'expo-print';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { WebView } from 'react-native-webview';

// Keep all your existing interfaces (EHRDocumentData, StandardEHR, etc.)
interface EHRDocumentData {
  ehr_id: string;
  timestamp: string;
  patient: {
    uhid: string;
    name: string;
    dob: string;
    gender: string;
    phone: string;
    email: string;
    address: string;
    emergency_contact: string;
    biometric_hash: string;
  };
  longitudinal_history: {
    prenatal: {
      pregnancy_status: string;
      risk_factors: string[];
    };
    childhood_immunization: Array<{
      vaccine: string;
      code: string;
      date: string;
      status: string;
    }>;
    adult_medical_history: Array<{
      condition: string;
      icd10: string;
      snomed: string;
      diagnosis_date: string;
      notes: string;
    }>;
  };
  clinical_data: {
    vitals: {
      BP: string;
      Temperature: string;
      [key: string]: string;
    };
    medications: Array<{
      name: string;
      dosage: string;
    }>;
    allergies: string[];
    immunizations: Array<{
      vaccine: string;
      date: string;
    }>;
    procedures: Array<{
      procedure: string;
      date: string;
    }>;
  };
  care_plan: {
    encounter_id: string;
    type: string;
    date: string;
    goal: string;
    planned_activities: string[];
    timeline: string;
    care_team: Array<{
      name: string;
      role: string;
    }>;
  };
  family_history: {
    [relation: string]: {
      condition: string;
      icd10: string;
      onset_age: number;
      genetic_condition?: string;
      test_date?: string;
      report_reference?: string;
    };
  };
  multimodal_data: {
    structured: {
      lab_results: {
        test_name: string;
        value: string;
        loinc_code: string;
        date: string;
      };
      reports: Record<string, any>;
    };
    unstructured: {
      clinical_notes: string;
      radiology_reports: string;
      patient_summary: string;
    };
    iot_data: {
      wearables: Record<string, any>;
      remote_metrics: Record<string, any>;
      imaging_device_path?: string;
    };
  };
  eprescription?: {
    rx_id: string;
    date: string;
    drug: string;
    dosage: string;
    duration: number;
    prescriber_id: string;
    digital_signature: string;
    insurance_scheme: string;
  };
  consent_management: {
    consent_id: string;
    status: string;
    patient_abha: string;
    scope: string;
    signed_timestamp: string;
    blockchain_tx: string;
  };
  audit_trail: Array<{
    log_id: string;
    timestamp: string;
    accessed_by: string;
    action: string;
    reason: string;
  }>;
  // Additional fields for backward compatibility
  dataSource?: string;
  ipfsHash?: string;
  note?: string;
  rawContent?: string;
}

interface StandardEHR {
  did: string;
  ipfsHash: string;
  initialized: boolean;
  lastUpdated: string;
  personalInfo?: {
    fullName: string;
    dateOfBirth: string;
    gender: string;
    bloodType: string;
    allergies: string[];
    emergencyContact: {
      name: string;
      phone: string;
      relationship: string;
    };
  };
  medicalHistory?: {
    conditions: string[];
    medications: string[];
    surgeries: string[];
    vaccinations: string[];
  };
  vitalSigns?: {
    height: string;
    weight: string;
    bloodPressure: string;
    heartRate: string;
    temperature: string;
  };
  labResults?: {
    testName: string;
    result: string;
    normalRange: string;
    date: string;
  }[];
}

interface UploadedRecord {
  id: string;
  documentType: string;
  description: string;
  fileName: string;
  uploadDate: string;
  providerName: string;
  isConfidential: boolean;
  ipfsHash: string;
  fileSize: number;
}

interface User {
  did: string;
  fullName: string;
  role: string;
  organization: string;
  userData: any;
  createdAt: string;
  updatedAt: string;
}

const Records = () => {
  const router = useRouter();

  // State management
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [standardEHR, setStandardEHR] = useState<StandardEHR | null>(null);
  const [uploadedRecords, setUploadedRecords] = useState<UploadedRecord[]>([]);
  const [issuedRecords, setIssuedRecords] = useState<UploadedRecord[]>([]);
  const [expandedEHR, setExpandedEHR] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<UploadedRecord | null>(null);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showEHRModal, setShowEHRModal] = useState(false);
  const [ehrDocumentData, setEhrDocumentData] = useState<EHRDocumentData | null>(null);
  const [isLoadingEHR, setIsLoadingEHR] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showWebViewModal, setShowWebViewModal] = useState(false);
  const [htmlContent, setHtmlContent] = useState('');

  // Fetch user data from AsyncStorage
  // Replace the fetchUserData function around line 230
  const fetchUserData = async () => {
    try {
      console.log('Fetching user data from AsyncStorage...');

      // Try to get from userData first
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        try {
          const userData = JSON.parse(userDataString);
          const userObj: User = {
            did: userData.did,
            fullName: userData.fullName,
            role: userData.role || 'patient',
            organization: userData.organization || 'Self',
            userData: userData,
            createdAt: userData.registrationDate || new Date().toISOString(),
            updatedAt: userData.lastLogin || new Date().toISOString()
          };
          setUser(userObj);
          console.log('User data loaded from userData:', userObj);
          return;
        } catch (e) {
          console.warn('Failed to parse userData, trying individual keys');
        }
      }

      // Fallback to individual keys
      const storedDid = await AsyncStorage.getItem('did');
      const storedFullName = await AsyncStorage.getItem('fullName');

      if (storedDid && storedFullName) {
        const userObj: User = {
          did: storedDid,
          fullName: storedFullName,
          role: 'patient',
          organization: 'Self',
          userData: {},
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setUser(userObj);
        console.log('User data loaded from individual keys:', userObj);
      } else {
        console.warn('No user data found in AsyncStorage');
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };
  // Add this function to Records component to debug storage
  const debugAsyncStorage = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      console.log('=== ASYNC STORAGE DEBUG ===');
      console.log('All keys:', keys);

      const ipfsHash = await AsyncStorage.getItem('ipfsHash');
      const ehrIpfsHash = await AsyncStorage.getItem('ehrIpfsHash');
      const userData = await AsyncStorage.getItem('userData');
      const ehrData = await AsyncStorage.getItem('ehrData');

      console.log('IPFS Hash:', ipfsHash);
      console.log('EHR IPFS Hash:', ehrIpfsHash);
      console.log('User Data:', userData ? JSON.parse(userData) : 'Not found');
      console.log('EHR Data:', ehrData ? JSON.parse(ehrData) : 'Not found');
      console.log('=== END DEBUG ===');
    } catch (error) {
      console.error('Debug error:', error);
    }
  };

  // Call this in useEffect for debugging
  useEffect(() => {
    debugAsyncStorage();
  }, []);

  // Fetch standard EHR data
  // Replace the fetchStandardEHR function around line 250
  const fetchStandardEHR = async () => {
    try {
      console.log('Fetching standard EHR data...');

      // First try to get IPFS hash from AsyncStorage
      let ipfsHash = await AsyncStorage.getItem('ipfsHash');
      if (!ipfsHash) {
        ipfsHash = await AsyncStorage.getItem('ehrIpfsHash');
      }

      // Also try to get from userData
      if (!ipfsHash) {
        const userDataString = await AsyncStorage.getItem('userData');
        if (userDataString) {
          try {
            const userData = JSON.parse(userDataString);
            ipfsHash = userData.ipfsHash;
          } catch (e) {
            console.warn('Failed to parse userData for IPFS hash');
          }
        }
      }

      // Try to get from ehrData
      if (!ipfsHash) {
        const ehrDataString = await AsyncStorage.getItem('ehrData');
        if (ehrDataString) {
          try {
            const ehrData = JSON.parse(ehrDataString);
            ipfsHash = ehrData.ipfsHash || ehrData.availableIPFSFile;
          } catch (e) {
            console.warn('Failed to parse ehrData for IPFS hash');
          }
        }
      }

      console.log('Retrieved IPFS hash:', ipfsHash ? ipfsHash.substring(0, 20) + '...' : 'Not found');

      // Create EHR object
      const mockEHR: StandardEHR = {
        did: user?.did || '',
        ipfsHash: ipfsHash || 'QmNjy4Z3gP1RfEMHPXYENfbWJ3GH89X5Nzijn9fKT8xxEx', // Fallback hash
        initialized: !!ipfsHash, // Only initialized if we have an IPFS hash
        lastUpdated: new Date().toISOString(),
        personalInfo: {
          fullName: user?.fullName || 'Unknown User',
          dateOfBirth: '1990-01-01',
          gender: 'Not specified',
          bloodType: 'Not specified',
          allergies: [],
          emergencyContact: {
            name: 'Not provided',
            phone: 'Not provided',
            relationship: 'Not provided'
          }
        }
      };

      setStandardEHR(mockEHR);
      console.log('Standard EHR loaded:', {
        initialized: mockEHR.initialized,
        hasIpfsHash: !!mockEHR.ipfsHash,
        ipfsHashPreview: mockEHR.ipfsHash.substring(0, 20) + '...'
      });
    } catch (error) {
      console.error('Error fetching standard EHR:', error);
    }
  };

  // Fetch uploaded records
  const fetchUploadedRecords = async () => {
    try {
      // Mock uploaded records
      const mockRecords: UploadedRecord[] = [
        {
          id: '1',
          documentType: 'Lab Report',
          description: 'Blood test results from routine checkup',
          fileName: 'lab_report_2024.pdf',
          uploadDate: new Date().toISOString(),
          providerName: 'City Hospital',
          isConfidential: true,
          ipfsHash: 'QmTestHash1',
          fileSize: 1024 * 512 // 512KB
        },
        {
          id: '2',
          documentType: 'Prescription',
          description: 'Medication prescription for hypertension',
          fileName: 'prescription_2024.pdf',
          uploadDate: new Date().toISOString(),
          providerName: 'Dr. Sharma Clinic',
          isConfidential: true,
          ipfsHash: 'QmTestHash2',
          fileSize: 1024 * 256 // 256KB
        }
      ];
      setUploadedRecords(mockRecords);
      console.log('Uploaded records loaded:', mockRecords.length);
    } catch (error) {
      console.error('Error fetching uploaded records:', error);
    }
  };

  // Handle EHR press
  const handleEHRPress = () => {
    if (standardEHR?.initialized && standardEHR.ipfsHash) {
      fetchEHRDocumentData(standardEHR.ipfsHash);
      setShowEHRModal(true);
    } else {
      Alert.alert('EHR Not Available', 'Please create your EHR first.');
    }
  };

  const loadData = async () => {
    try {
      setIsLoading(true);
      await Promise.all([
        fetchUserData(),
        fetchStandardEHR(),
        fetchUploadedRecords()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load some data. Please try refreshing.');
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh function
  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // Load data on focus
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );
  const handleUploadDocument = () => {
    Alert.alert('Upload Document', 'Document upload functionality will be implemented here.');
  };

  const handleEHRAction = () => {
    if (standardEHR?.initialized) {
      Alert.alert('Edit EHR', 'EHR editing functionality will be implemented here.');
    } else {
      Alert.alert('Create EHR', 'EHR creation functionality will be implemented here.');
    }
  };
  // Enhanced IPFS/Pinata fetch function with authenticated gateway
  const fetchFromAuthenticatedPinata = async (ipfsHash: string) => {
    // Your authenticated Pinata gateway with token
    const authenticatedGateways = [
      `https://lime-fast-peacock-514.mypinata.cloud/ipfs/${ipfsHash}?pinataGatewayToken=cmgYiWJLn9iMXX57CuZlfKbu1-0QnsVvk5U7dNDv4_3zWME83cCOkL8PHPV-or_y`,
      `https://gateway.pinata.cloud/ipfs/${ipfsHash}`,
      `https://ipfs.io/ipfs/${ipfsHash}`,
      `https://cloudflare-ipfs.com/ipfs/${ipfsHash}`,
      `https://dweb.link/ipfs/${ipfsHash}`
    ];

    for (const gateway of authenticatedGateways) {
      try {
        console.log(`Trying authenticated Pinata gateway: ${gateway}`);

        const response = await fetch(gateway, {
          method: 'GET',
          headers: {
            'Accept': 'application/json, text/plain, */*',
            'Cache-Control': 'no-cache',
          },
          timeout: 20000
        });

        if (response.ok) {
          const contentType = response.headers.get('content-type');
          console.log('Authenticated gateway response content-type:', contentType);

          const responseText = await response.text();
          console.log('Authenticated gateway response preview:', responseText.substring(0, 200));

          // Try to parse as JSON
          try {
            const jsonData = JSON.parse(responseText);
            console.log('Successfully fetched and parsed JSON from authenticated Pinata');
            console.log('EHR structure preview:', {
              hasEhrId: !!jsonData.ehr_id,
              hasPatient: !!jsonData.patient,
              hasClinicalData: !!jsonData.clinical_data,
              hasConsent: !!jsonData.consent_management
            });

            return {
              success: true,
              data: jsonData,
              source: gateway
            };
          } catch (parseError) {
            console.log('Response is not JSON, treating as raw data');
            return {
              success: true,
              data: {
                rawContent: responseText,
                contentType: contentType || 'text/plain'
              },
              source: gateway
            };
          }
        } else {
          console.warn(`Gateway ${gateway} returned status: ${response.status}`);
        }
      } catch (error) {
        console.warn(`Failed to fetch from gateway ${gateway}:`, error.message);
      }
    }

    throw new Error('Failed to fetch from all authenticated Pinata gateways');
  };
  // Move these functions to be declared before the render functions (around line 800)
  // const formatDate = (dateString: string): string => {
  //   if (!dateString) return 'N/A';
  //   try {
  //     return new Date(dateString).toLocaleDateString('en-US', {
  //       year: 'numeric',
  //       month: 'long',
  //       day: 'numeric'
  //     });
  //   } catch {
  //     return dateString;
  //   }
  // };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleRecordPress = (record: UploadedRecord) => {
    setSelectedRecord(record);
    setShowRecordModal(true);
  };
  // Updated function to fetch EHR document data directly from authenticated Pinata
  const fetchEHRDocumentData = async (ipfsHash: string) => {
    try {
      setIsLoadingEHR(true);

      console.log('Fetching EHR document from authenticated Pinata for hash:', ipfsHash);

      // Fetch directly from authenticated Pinata gateways
      const ipfsData = await fetchFromAuthenticatedPinata(ipfsHash);

      if (ipfsData && ipfsData.success) {
        let ehrData = ipfsData.data;
        const dataSource = 'authenticated-Fabric';

        console.log(`Successfully fetched from authenticated Pinata: ${ipfsData.source}`);

        // Check if we have the new EHR structure
        if (ehrData.ehr_id || ehrData.patient || ehrData.clinical_data) {
          console.log('Found new EHR structure, using it directly');
          setEhrDocumentData({
            ...ehrData,
            dataSource,
            ipfsHash,
            note: `EHR data loaded from authenticated Fabric gateway`
          });
        } else if (ehrData.rawContent) {
          // Try to parse raw content as JSON
          try {
            const parsedRawContent = JSON.parse(ehrData.rawContent);
            if (parsedRawContent.ehr_id || parsedRawContent.patient) {
              console.log('Parsed raw content contains new EHR structure');
              setEhrDocumentData({
                ...parsedRawContent,
                dataSource,
                ipfsHash,
                note: `EHR data parsed from raw content (authenticated Pinata)`
              });
            } else {
              throw new Error('Raw content does not contain valid EHR structure');
            }
          } catch (parseError) {
            console.log('Raw content is not valid EHR JSON, creating fallback structure');
            setEhrDocumentData(createFallbackEHRStructure(ehrData.rawContent, dataSource, ipfsHash));
          }
        } else {
          // Handle legacy structure or create fallback
          console.log('Legacy or unknown structure, creating fallback');
          setEhrDocumentData(createFallbackEHRStructure(JSON.stringify(ehrData), dataSource, ipfsHash));
        }
      } else {
        // Complete fallback to mock data
        console.log('Using mock EHR data as fallback');
        setEhrDocumentData(createMockEHRStructure('fallback', ipfsHash));
      }

    } catch (error) {
      console.error('Error fetching EHR document data:', error);
      setEhrDocumentData(createMockEHRStructure('error', ipfsHash, error.message));
    } finally {
      setIsLoadingEHR(false);
    }
  };

  // Enhanced HTML generation with better styling and interactivity
  const generateEHRHTML = (data: EHRDocumentData): string => {
    const { width } = Dimensions.get('window');

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Medical Record - ${data.patient.name}</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            @page {
                size: A4;
                margin: 0.5in;
            }
            
            body {
                font-family: 'Times New Roman', serif;
                font-size: 12px;
                line-height: 1.4;
                color: #000;
                background: white;
                max-width: 800px;
                margin: 0 auto;
                padding: 20px;
            }
            
            .header {
                text-align: center;
                border-bottom: 3px solid #1e40af;
                padding-bottom: 20px;
                margin-bottom: 30px;
            }
            
            .logo-container {
                margin-bottom: 15px;
            }
            
            .logo {
                font-size: 28px;
                font-weight: bold;
                color: #1e40af;
                letter-spacing: 2px;
                margin-bottom: 5px;
            }
            
            .logo-subtitle {
                font-size: 14px;
                color: #64748b;
                font-style: italic;
            }
            
            .document-title {
                font-size: 24px;
                font-weight: bold;
                color: #1e293b;
                margin: 15px 0 10px 0;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            
            .document-subtitle {
                font-size: 14px;
                color: #64748b;
                margin-bottom: 10px;
            }
            
            .reference-info {
                font-size: 11px;
                color: #64748b;
                margin-top: 10px;
            }
            
            .patient-header {
                background: #f8fafc;
                border: 2px solid #e2e8f0;
                padding: 20px;
                margin-bottom: 25px;
                border-radius: 8px;
            }
            
            .patient-title {
                font-size: 18px;
                font-weight: bold;
                color: #1e293b;
                margin-bottom: 15px;
                text-transform: uppercase;
                border-bottom: 1px solid #cbd5e1;
                padding-bottom: 5px;
            }
            
            .patient-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 15px;
                margin-bottom: 15px;
            }
            
            .patient-field {
                display: flex;
                margin-bottom: 8px;
            }
            
            .field-label {
                font-weight: bold;
                width: 140px;
                color: #374151;
            }
            
            .field-value {
                color: #1f2937;
                flex: 1;
            }
            
            .section {
                margin-bottom: 25px;
                page-break-inside: avoid;
            }
            
            .section-title {
                font-size: 16px;
                font-weight: bold;
                color: #1e293b;
                text-transform: uppercase;
                border-bottom: 2px solid #1e40af;
                padding-bottom: 5px;
                margin-bottom: 15px;
                letter-spacing: 0.5px;
            }
            
            .subsection-title {
                font-size: 14px;
                font-weight: bold;
                color: #374151;
                margin: 15px 0 10px 0;
                text-decoration: underline;
            }
            
            .data-table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 15px;
                border: 1px solid #d1d5db;
            }
            
            .data-table th {
                background: #f3f4f6;
                padding: 10px;
                text-align: left;
                font-weight: bold;
                border: 1px solid #d1d5db;
                color: #374151;
            }
            
            .data-table td {
                padding: 8px 10px;
                border: 1px solid #d1d5db;
                vertical-align: top;
            }
            
            .data-table tr:nth-child(even) {
                background: #fafafa;
            }
            
            .vital-signs {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
                gap: 15px;
                margin-bottom: 20px;
            }
            
            .vital-box {
                border: 1px solid #d1d5db;
                padding: 12px;
                background: #f9fafb;
                text-align: center;
            }
            
            .vital-label {
                font-weight: bold;
                color: #374151;
                margin-bottom: 5px;
                font-size: 11px;
                text-transform: uppercase;
            }
            
            .vital-value {
                font-size: 16px;
                color: #1e293b;
                font-weight: bold;
            }
            
            .medication-list,
            .allergy-list,
            .history-list {
                margin-left: 20px;
                margin-bottom: 15px;
            }
            
            .medication-item,
            .allergy-item,
            .history-item {
                margin-bottom: 10px;
                padding: 8px;
                background: #f9fafb;
                border-left: 3px solid #1e40af;
                padding-left: 12px;
            }
            
            .medication-name,
            .condition-name {
                font-weight: bold;
                color: #1e293b;
            }
            
            .medication-dosage,
            .condition-details {
                color: #4b5563;
                font-size: 11px;
                margin-top: 3px;
            }
            
            .clinical-notes {
                background: #fefefe;
                border: 1px solid #e5e7eb;
                padding: 15px;
                font-family: 'Times New Roman', serif;
                line-height: 1.6;
                margin-bottom: 20px;
            }
            
            .lab-results {
                margin-bottom: 20px;
            }
            
            .lab-test {
                border: 1px solid #d1d5db;
                margin-bottom: 15px;
                border-radius: 4px;
                overflow: hidden;
            }
            
            .lab-test-header {
                background: #f3f4f6;
                padding: 10px 15px;
                font-weight: bold;
                color: #374151;
                border-bottom: 1px solid #d1d5db;
            }
            
            .lab-test-content {
                padding: 15px;
            }
            
            .footer {
                margin-top: 40px;
                padding-top: 20px;
                border-top: 2px solid #e5e7eb;
                text-align: center;
            }
            
            .footer-content {
                font-size: 10px;
                color: #6b7280;
                line-height: 1.5;
            }
            
            .confidential {
                background: #fef2f2;
                border: 2px solid #fca5a5;
                padding: 10px;
                text-align: center;
                color: #991b1b;
                font-weight: bold;
                margin-bottom: 20px;
                font-size: 14px;
            }
            
            .document-info {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
                margin-bottom: 20px;
                font-size: 11px;
            }
            
            .info-box {
                border: 1px solid #d1d5db;
                padding: 10px;
                background: #f9fafb;
            }
            
            .info-title {
                font-weight: bold;
                color: #374151;
                margin-bottom: 5px;
                text-transform: uppercase;
            }
            
            .data-source-info {
                background: #eff6ff;
                border: 1px solid #3b82f6;
                padding: 12px;
                margin-bottom: 20px;
                border-radius: 4px;
            }
            
            .data-source-title {
                font-weight: bold;
                color: #1e40af;
                margin-bottom: 5px;
            }
            
            .signature-section {
                margin-top: 40px;
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 40px;
            }
            
            .signature-box {
                text-align: center;
                padding-top: 30px;
            }
            
            .signature-line {
                border-top: 1px solid #000;
                margin-bottom: 5px;
            }
            
            .signature-label {
                font-size: 11px;
                color: #4b5563;
            }
            
            .page-break {
                page-break-before: always;
            }
            
            @media print {
                body { 
                    font-size: 11px;
                    padding: 0;
                }
                .no-print { 
                    display: none; 
                }
            }
            
            @media (max-width: 600px) {
                .patient-grid,
                .document-info {
                    grid-template-columns: 1fr;
                }
                
                .vital-signs {
                    grid-template-columns: repeat(2, 1fr);
                }
                
                .signature-section {
                    grid-template-columns: 1fr;
                    gap: 20px;
                }
            }
        </style>
    </head>
    <body>
        <div class="header">
            <div class="logo-container">
                <div class="logo">MEDILOCKER</div>
                <div class="logo-subtitle">Digital Health Records Platform</div>
            </div>
            <div class="document-title">Electronic Medical Record</div>
            <div class="document-subtitle">Comprehensive Patient Health Information</div>
            <div class="reference-info">
                Document Generated: ${new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })} | EHR ID: ${data.ehr_id}
            </div>
        </div>
        
        <div class="confidential">
            CONFIDENTIAL PATIENT MEDICAL RECORD - AUTHORIZED PERSONNEL ONLY
        </div>
        
        ${data.dataSource ? `
        <div class="data-source-info">
            <div class="data-source-title">Data Source Information</div>
            <div>Source: ${data.dataSource.toUpperCase()}</div>
            <div>Note: ${data.note || 'Retrieved from authenticated IPFS network'}</div>
            <div>IPFS Hash: ${data.ipfsHash || 'N/A'}</div>
        </div>
        ` : ''}
        
        <div class="document-info">
            <div class="info-box">
                <div class="info-title">Document Information</div>
                <div><strong>EHR ID:</strong> ${data.ehr_id}</div>
                <div><strong>Generated:</strong> ${formatDate(data.timestamp)}</div>
                <div><strong>Status:</strong> Active</div>
                <div><strong>Version:</strong> 1.0</div>
            </div>
            <div class="info-box">
                <div class="info-title">Healthcare Facility</div>
                <div><strong>Platform:</strong> MediLocker Digital Health</div>
                <div><strong>System:</strong> Blockchain EHR</div>
                <div><strong>Compliance:</strong> HIPAA, HL7 FHIR</div>
                <div><strong>Security:</strong> End-to-End Encrypted</div>
            </div>
        </div>
        
        <div class="patient-header">
            <div class="patient-title">Patient Demographics</div>
            <div class="patient-grid">
                <div>
                    <div class="patient-field">
                        <span class="field-label">Patient Name:</span>
                        <span class="field-value">${data.patient.name}</span>
                    </div>
                    <div class="patient-field">
                        <span class="field-label">Date of Birth:</span>
                        <span class="field-value">${formatDate(data.patient.dob)}</span>
                    </div>
                    <div class="patient-field">
                        <span class="field-label">Gender:</span>
                        <span class="field-value">${data.patient.gender}</span>
                    </div>
                    <div class="patient-field">
                        <span class="field-label">UHID:</span>
                        <span class="field-value">${data.patient.uhid}</span>
                    </div>
                </div>
                <div>
                    <div class="patient-field">
                        <span class="field-label">Phone:</span>
                        <span class="field-value">${data.patient.phone}</span>
                    </div>
                    <div class="patient-field">
                        <span class="field-label">Email:</span>
                        <span class="field-value">${data.patient.email}</span>
                    </div>
                    <div class="patient-field">
                        <span class="field-label">Emergency Contact:</span>
                        <span class="field-value">${data.patient.emergency_contact}</span>
                    </div>
                </div>
            </div>
            <div class="patient-field">
                <span class="field-label">Address:</span>
                <span class="field-value">${data.patient.address}</span>
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">Current Vital Signs</div>
            <div class="vital-signs">
                ${Object.entries(data.clinical_data.vitals).map(([key, value]) => `
                    <div class="vital-box">
                        <div class="vital-label">${key}</div>
                        <div class="vital-value">${value}</div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">Current Medications</div>
            ${data.clinical_data.medications.length > 0 ? `
                <div class="medication-list">
                    ${data.clinical_data.medications.map((med, index) => `
                        <div class="medication-item">
                            <div class="medication-name">${index + 1}. ${med.name}</div>
                            <div class="medication-dosage">Dosage: ${med.dosage}</div>
                        </div>
                    `).join('')}
                </div>
            ` : '<div style="padding: 10px; font-style: italic; color: #6b7280;">No current medications on record</div>'}
        </div>
        
        <div class="section">
            <div class="section-title">Allergies and Adverse Reactions</div>
            ${data.clinical_data.allergies.length > 0 ? `
                <div class="allergy-list">
                    ${data.clinical_data.allergies.map((allergy, index) => `
                        <div class="allergy-item">
                            <strong>${index + 1}. ${allergy}</strong>
                        </div>
                    `).join('')}
                </div>
            ` : '<div style="padding: 10px; font-style: italic; color: #6b7280;">No known allergies documented</div>'}
        </div>
        
        <div class="section">
            <div class="section-title">Medical History</div>
            
            <div class="subsection-title">Immunization History</div>
            ${data.longitudinal_history.childhood_immunization.length > 0 ? `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Vaccine</th>
                            <th>Code</th>
                            <th>Date Administered</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.longitudinal_history.childhood_immunization.map(imm => `
                            <tr>
                                <td>${imm.vaccine}</td>
                                <td>${imm.code}</td>
                                <td>${formatDate(imm.date)}</td>
                                <td>${imm.status}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : '<div style="padding: 10px; font-style: italic; color: #6b7280;">No immunization records available</div>'}
            
            <div class="subsection-title">Past Medical Conditions</div>
            ${data.longitudinal_history.adult_medical_history.length > 0 ? `
                <div class="history-list">
                    ${data.longitudinal_history.adult_medical_history.map((history, index) => `
                        <div class="history-item">
                            <div class="condition-name">${index + 1}. ${history.condition}</div>
                            <div class="condition-details">
                                <strong>ICD-10:</strong> ${history.icd10} | 
                                <strong>SNOMED:</strong> ${history.snomed} | 
                                <strong>Diagnosed:</strong> ${formatDate(history.diagnosis_date)}
                            </div>
                            <div class="condition-details"><strong>Notes:</strong> ${history.notes}</div>
                        </div>
                    `).join('')}
                </div>
            ` : '<div style="padding: 10px; font-style: italic; color: #6b7280;">No significant past medical history documented</div>'}
        </div>
        
        <div class="section">
            <div class="section-title">Laboratory Results</div>
            <div class="lab-results">
                <div class="lab-test">
                    <div class="lab-test-header">
                        ${data.multimodal_data.structured.lab_results.test_name}
                    </div>
                    <div class="lab-test-content">
                        <table class="data-table">
                            <tr>
                                <th>Test Value</th>
                                <td>${data.multimodal_data.structured.lab_results.value}</td>
                            </tr>
                            <tr>
                                <th>LOINC Code</th>
                                <td>${data.multimodal_data.structured.lab_results.loinc_code}</td>
                            </tr>
                            <tr>
                                <th>Test Date</th>
                                <td>${formatDate(data.multimodal_data.structured.lab_results.date)}</td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">Clinical Notes</div>
            <div class="clinical-notes">
                <strong>Provider Notes:</strong><br>
                ${data.multimodal_data.unstructured.clinical_notes}
                
                ${data.multimodal_data.unstructured.patient_summary ? `
                    <br><br><strong>Patient Summary:</strong><br>
                    ${data.multimodal_data.unstructured.patient_summary}
                ` : ''}
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">Care Plan</div>
            <table class="data-table">
                <tr>
                    <th>Encounter ID</th>
                    <td>${data.care_plan.encounter_id}</td>
                </tr>
                <tr>
                    <th>Care Type</th>
                    <td>${data.care_plan.type}</td>
                </tr>
                <tr>
                    <th>Care Goal</th>
                    <td>${data.care_plan.goal}</td>
                </tr>
                <tr>
                    <th>Timeline</th>
                    <td>${data.care_plan.timeline}</td>
                </tr>
                <tr>
                    <th>Date</th>
                    <td>${formatDate(data.care_plan.date)}</td>
                </tr>
            </table>
            
            ${data.care_plan.planned_activities.length > 0 ? `
                <div class="subsection-title">Planned Activities</div>
                <ul style="margin-left: 20px; margin-bottom: 15px;">
                    ${data.care_plan.planned_activities.map(activity => `<li>${activity}</li>`).join('')}
                </ul>
            ` : ''}
            
            ${data.care_plan.care_team.length > 0 ? `
                <div class="subsection-title">Care Team</div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Provider Name</th>
                            <th>Role</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.care_plan.care_team.map(member => `
                            <tr>
                                <td>${member.name}</td>
                                <td>${member.role}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : ''}
        </div>
        
        ${data.eprescription ? `
        <div class="section">
            <div class="section-title">Current Prescription</div>
            <table class="data-table">
                <tr>
                    <th>Prescription ID</th>
                    <td>${data.eprescription.rx_id}</td>
                </tr>
                <tr>
                    <th>Medication</th>
                    <td>${data.eprescription.drug}</td>
                </tr>
                <tr>
                    <th>Dosage Instructions</th>
                    <td>${data.eprescription.dosage}</td>
                </tr>
                <tr>
                    <th>Duration</th>
                    <td>${data.eprescription.duration} days</td>
                </tr>
                <tr>
                    <th>Prescribing Provider</th>
                    <td>${data.eprescription.prescriber_id}</td>
                </tr>
                <tr>
                    <th>Insurance Scheme</th>
                    <td>${data.eprescription.insurance_scheme}</td>
                </tr>
                <tr>
                    <th>Date Prescribed</th>
                    <td>${formatDate(data.eprescription.date)}</td>
                </tr>
            </table>
        </div>
        ` : ''}
        
        <div class="section">
            <div class="section-title">Consent and Authorization</div>
            <table class="data-table">
                <tr>
                    <th>Consent ID</th>
                    <td>${data.consent_management.consent_id}</td>
                </tr>
                <tr>
                    <th>Authorization Status</th>
                    <td>${data.consent_management.status.toUpperCase()}</td>
                </tr>
                <tr>
                    <th>Patient ABHA</th>
                    <td>${data.consent_management.patient_abha}</td>
                </tr>
                <tr>
                    <th>Data Scope</th>
                    <td>${data.consent_management.scope}</td>
                </tr>
                <tr>
                    <th>Authorization Date</th>
                    <td>${formatDate(data.consent_management.signed_timestamp)}</td>
                </tr>
                <tr>
                    <th>Blockchain Transaction</th>
                    <td style="font-family: monospace; font-size: 10px; word-break: break-all;">${data.consent_management.blockchain_tx}</td>
                </tr>
            </table>
        </div>
        
        <div class="signature-section">
            <div class="signature-box">
                <div class="signature-line"></div>
                <div class="signature-label">Patient Signature</div>
                <div style="margin-top: 10px; font-size: 10px;">
                    Date: ________________
                </div>
            </div>
            <div class="signature-box">
                <div class="signature-line"></div>
                <div class="signature-label">Healthcare Provider</div>
                <div style="margin-top: 10px; font-size: 10px;">
                    Date: ________________
                </div>
            </div>
        </div>
        
        <div class="footer">
            <div class="footer-content">
                <div style="margin-bottom: 10px;">
                    <strong>MEDILOCKER - DIGITAL HEALTH RECORDS PLATFORM</strong>
                </div>
                <div>
                    This electronic health record is generated from secure blockchain-based storage and is compliant with healthcare data protection standards.
                    This document contains confidential patient health information protected by applicable privacy laws.
                    Unauthorized disclosure of this information is strictly prohibited.
                </div>
                <div style="margin-top: 10px;">
                    <strong>Document Reference:</strong> ${data.ehr_id} | 
                    <strong>Generated:</strong> ${formatDate(new Date().toISOString())} | 
                    <strong>Page 1 of 1</strong>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
  };

  // Function to show HTML version of EHR
  const showEHRAsHTML = () => {
    if (!ehrDocumentData) {
      Alert.alert('Error', 'No EHR data available to display');
      return;
    }

    const html = generateEHRHTML(ehrDocumentData);
    setHtmlContent(html);
    setShowWebViewModal(true);
  };

  // Helper function to format dates in HTML
  const formatDate = (dateString: string): string => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Helper functions remain the same...
  const createFallbackEHRStructure = (rawContent: string, dataSource: string, ipfsHash: string): EHRDocumentData => {
    return {
      ehr_id: `fallback-${Date.now()}`,
      timestamp: new Date().toISOString(),
      patient: {
        uhid: user?.did?.split(':').pop()?.substring(0, 12) || '000000000000',
        name: user?.fullName || 'Unknown Patient',
        dob: '1990-01-01',
        gender: 'Not specified',
        phone: 'Not provided',
        email: 'Not provided',
        address: 'Not provided',
        emergency_contact: 'Not provided',
        biometric_hash: 'Not available'
      },
      longitudinal_history: {
        prenatal: {
          pregnancy_status: 'No records',
          risk_factors: []
        },
        childhood_immunization: [],
        adult_medical_history: []
      },
      clinical_data: {
        vitals: {
          BP: 'Not recorded',
          Temperature: 'Not recorded'
        },
        medications: [],
        allergies: [],
        immunizations: [],
        procedures: []
      },
      care_plan: {
        encounter_id: 'fallback-encounter',
        type: 'Unknown',
        date: new Date().toISOString(),
        goal: 'Not specified',
        planned_activities: [],
        timeline: 'Not specified',
        care_team: []
      },
      family_history: {},
      multimodal_data: {
        structured: {
          lab_results: {
            test_name: 'No tests available',
            value: 'N/A',
            loinc_code: 'N/A',
            date: new Date().toISOString()
          },
          reports: {}
        },
        unstructured: {
          clinical_notes: 'No clinical notes available',
          radiology_reports: 'No radiology reports available',
          patient_summary: 'No patient summary available'
        },
        iot_data: {
          wearables: {},
          remote_metrics: {}
        }
      },
      consent_management: {
        consent_id: 'fallback-consent',
        status: 'unknown',
        patient_abha: user?.did?.split(':').pop()?.substring(0, 12) || '000000000000',
        scope: 'clinical',
        signed_timestamp: new Date().toISOString(),
        blockchain_tx: 'unknown'
      },
      audit_trail: [
        {
          log_id: 'fallback-audit',
          timestamp: new Date().toISOString(),
          accessed_by: 'Medilocker App',
          action: 'view',
          reason: 'Patient record access'
        }
      ],
      dataSource,
      ipfsHash,
      note: `Fallback structure created from ${dataSource}`,
      rawContent: rawContent.substring(0, 1000)
    };
  };

  // Helper function to create mock EHR structure for testing
  const createMockEHRStructure = (dataSource: string, ipfsHash: string, errorMessage?: string): EHRDocumentData => {
    return {
      ehr_id: `mock-${Date.now()}`,
      timestamp: new Date().toISOString(),
      patient: {
        uhid: user?.did?.split(':').pop()?.substring(0, 12) || '123456789012',
        name: user?.fullName || 'John Doe',
        dob: '1985-06-15',
        gender: 'male',
        phone: '+91-9876543210',
        email: 'patient@example.com',
        address: '123 Main Street, City, State, Country',
        emergency_contact: '+91-9000000000',
        biometric_hash: 'mock_hash_xyz123'
      },
      longitudinal_history: {
        prenatal: {
          pregnancy_status: 'No records',
          risk_factors: []
        },
        childhood_immunization: [
          {
            vaccine: 'BCG',
            code: 'J07AN01',
            date: '1990-01-10',
            status: 'completed'
          },
          {
            vaccine: 'DPT',
            code: 'J07CA02',
            date: '1990-03-15',
            status: 'completed'
          }
        ],
        adult_medical_history: [
          {
            condition: 'Hypertension',
            icd10: 'I10',
            snomed: '38341003',
            diagnosis_date: '2018-01-01',
            notes: 'Salt restriction, medication compliance required'
          }
        ]
      },
      clinical_data: {
        vitals: {
          BP: '120/80',
          Temperature: '98.6°F',
          HeartRate: '72 bpm',
          Weight: '70 kg',
          Height: '175 cm'
        },
        medications: [
          {
            name: 'Lisinopril',
            dosage: '10mg once daily'
          }
        ],
        allergies: ['Penicillin'],
        immunizations: [
          {
            vaccine: 'COVID-19',
            date: '2023-01-15'
          }
        ],
        procedures: []
      },
      care_plan: {
        encounter_id: 'enc-2024-001',
        type: 'Outpatient',
        date: '2024-04-15',
        goal: 'Manage Hypertension',
        planned_activities: ['Take BP daily', 'Regular exercise'],
        timeline: '3 months',
        care_team: [
          {
            name: 'Dr. Sharma',
            role: 'Primary Care Physician'
          }
        ]
      },
      family_history: {},
      multimodal_data: {
        structured: {
          lab_results: {
            test_name: 'Basic Metabolic Panel',
            value: 'Normal',
            loinc_code: '24323-8',
            date: '2024-06-01'
          },
          reports: {}
        },
        unstructured: {
          clinical_notes: 'Patient doing well, blood pressure well controlled.',
          radiology_reports: 'No recent imaging studies.',
          patient_summary: 'Healthy individual with well-controlled hypertension.'
        },
        iot_data: {
          wearables: {},
          remote_metrics: {}
        }
      },
      eprescription: {
        rx_id: 'rx-9876-5432',
        date: '2025-06-01',
        drug: 'Lisinopril 10mg',
        dosage: 'Take 1 tablet once daily in the morning',
        duration: 30,
        prescriber_id: 'doctor-ABHA-112233',
        digital_signature: 'hash:f123...abcd',
        insurance_scheme: 'PM-JAY'
      },
      consent_management: {
        consent_id: 'consent-2025-0001',
        status: 'active',
        patient_abha: user?.did?.split(':').pop()?.substring(0, 12) || '123456789012',
        scope: 'clinical',
        signed_timestamp: '2025-05-20T09:30:00Z',
        blockchain_tx: 'hlf_tx_hash_abc123xyz'
      },
      audit_trail: [
        {
          log_id: 'audit-001',
          timestamp: '2025-05-20T10:20:00Z',
          accessed_by: 'Doctor#102',
          action: 'view',
          reason: 'Routine consultation'
        },
        {
          log_id: 'audit-002',
          timestamp: new Date().toISOString(),
          accessed_by: 'Patient Portal',
          action: 'view',
          reason: 'Personal record review via Medilocker'
        }
      ],
      dataSource,
      ipfsHash,
      note: errorMessage ? `Mock data due to error: ${errorMessage}` : `Mock EHR data from ${dataSource}`
    };
  };
  const refreshEHRFromAPI = async () => {
    if (!user?.did) {
      Alert.alert('Error', 'No user DID found');
      return;
    }
    try {
      setIsLoading(true);
      const response = await fetch(`https://0zsl0d7v-12000.inc1.devtunnels.ms/api/ehr/${encodeURIComponent(user.did)}`);
      if (!response.ok) throw new Error('Network response was not ok');
      const result = await response.json();

      if (result.success && result.data) {
        // Save fullEHR and ipfsHash to AsyncStorage
        await AsyncStorage.setItem('ehrData', JSON.stringify(result.data.fullEHR));
        await AsyncStorage.setItem('ipfsHash', result.data.ehrInfo.ipfsHash);

        // Optionally update userData with new ipfsHash
        const userDataString = await AsyncStorage.getItem('userData');
        if (userDataString) {
          const userData = JSON.parse(userDataString);
          userData.ipfsHash = result.data.ehrInfo.ipfsHash;
          await AsyncStorage.setItem('userData', JSON.stringify(userData));
        }

        // Refresh UI
        await fetchStandardEHR();
        Alert.alert('Success', 'EHR refreshed from server');
      } else {
        Alert.alert('Error', 'Failed to refresh EHR');
      }
    } catch (error) {
      console.error('Refresh EHR error:', error);
      Alert.alert('Error', 'Failed to refresh EHR');
    } finally {
      setIsLoading(false);
    }
  };

  // Download functions remain the same...
  const downloadEHRDocument = async () => {
    if (!ehrDocumentData) return;

    try {
      setIsDownloading(true);

      const documentContent = generateEHRDocumentContent(ehrDocumentData);
      const fileName = `EHR_${ehrDocumentData.patient.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
      const fileUri = FileSystem.documentDirectory + fileName;

      await FileSystem.writeAsStringAsync(fileUri, documentContent);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/plain',
          dialogTitle: 'Download EHR Document'
        });
      } else {
        await Share.share({
          message: documentContent,
          title: 'Electronic Health Record'
        });
      }

      Alert.alert('Success', 'EHR document has been saved and shared');
    } catch (error) {
      console.error('Error downloading EHR document:', error);
      Alert.alert('Error', 'Failed to download EHR document');
    } finally {
      setIsDownloading(false);
    }
  };

  // Generate formatted document content
  const generateEHRDocumentContent = (data: EHRDocumentData): string => {
    return `
ELECTRONIC HEALTH RECORD (EHR)
==============================

EHR ID: ${data.ehr_id}
Timestamp: ${formatDate(data.timestamp)}
Data Source: ${data.dataSource?.toUpperCase() || 'UNKNOWN'}

PATIENT INFORMATION
==================
UHID: ${data.patient.uhid}
Name: ${data.patient.name}
Date of Birth: ${formatDate(data.patient.dob)}
Gender: ${data.patient.gender}
Phone: ${data.patient.phone}
Email: ${data.patient.email}
Address: ${data.patient.address}
Emergency Contact: ${data.patient.emergency_contact}

CLINICAL DATA
=============
Current Vitals:
${Object.entries(data.clinical_data.vitals).map(([key, value]) => `  ${key}: ${value}`).join('\n')}

Current Medications:
${data.clinical_data.medications.map(med => `  • ${med.name} - ${med.dosage}`).join('\n') || '  None'}

Known Allergies:
${data.clinical_data.allergies.map(allergy => `  • ${allergy}`).join('\n') || '  None'}

Recent Procedures:
${data.clinical_data.procedures.map(proc => `  • ${proc.procedure} (${formatDate(proc.date)})`).join('\n') || '  None'}

MEDICAL HISTORY
===============
Childhood Immunizations:
${data.longitudinal_history.childhood_immunization.map(imm => `  • ${imm.vaccine} (${imm.code}) - ${formatDate(imm.date)} [${imm.status}]`).join('\n') || '  None'}

Adult Medical History:
${data.longitudinal_history.adult_medical_history.map(history => `  • ${history.condition} (ICD-10: ${history.icd10})
    Diagnosed: ${formatDate(history.diagnosis_date)}
    Notes: ${history.notes}`).join('\n') || '  None'}

CARE PLAN
=========
Current Encounter: ${data.care_plan.encounter_id} (${data.care_plan.type})
Date: ${formatDate(data.care_plan.date)}
Goal: ${data.care_plan.goal}
Timeline: ${data.care_plan.timeline}

Planned Activities:
${data.care_plan.planned_activities.map(activity => `  • ${activity}`).join('\n') || '  None'}

Care Team:
${data.care_plan.care_team.map(member => `  • ${member.name} - ${member.role}`).join('\n') || '  None'}

FAMILY HISTORY
==============
${Object.entries(data.family_history).map(([relation, history]) => `${relation.charAt(0).toUpperCase() + relation.slice(1)}:
  • Condition: ${history.condition} (ICD-10: ${history.icd10})
  • Onset Age: ${history.onset_age}
  ${history.genetic_condition ? `• Genetic Condition: ${history.genetic_condition}` : ''}`).join('\n') || 'No family history recorded'}

LABORATORY RESULTS
==================
Recent Test: ${data.multimodal_data.structured.lab_results.test_name}
Value: ${data.multimodal_data.structured.lab_results.value}
LOINC Code: ${data.multimodal_data.structured.lab_results.loinc_code}
Date: ${formatDate(data.multimodal_data.structured.lab_results.date)}

Detailed Reports:
${Object.entries(data.multimodal_data.structured.reports).map(([testName, results]) =>
      `${testName}:\n${Object.entries(results).map(([key, value]) => `    ${key}: ${value}`).join('\n')}`
    ).join('\n\n') || 'No detailed reports available'}

CLINICAL NOTES
==============
${data.multimodal_data.unstructured.clinical_notes}

PATIENT SUMMARY
===============
${data.multimodal_data.unstructured.patient_summary}

${data.eprescription ? `
E-PRESCRIPTION
==============
Prescription ID: ${data.eprescription.rx_id}
Date: ${formatDate(data.eprescription.date)}
Drug: ${data.eprescription.drug}
Dosage: ${data.eprescription.dosage}
Duration: ${data.eprescription.duration} days
Prescriber: ${data.eprescription.prescriber_id}
Insurance: ${data.eprescription.insurance_scheme}
` : ''}

CONSENT & COMPLIANCE
====================
Consent ID: ${data.consent_management.consent_id}
Status: ${data.consent_management.status}
Patient ABHA: ${data.consent_management.patient_abha}
Scope: ${data.consent_management.scope}
Signed: ${formatDate(data.consent_management.signed_timestamp)}
Blockchain TX: ${data.consent_management.blockchain_tx}

AUDIT TRAIL
===========
${data.audit_trail.map(audit => `${formatDate(audit.timestamp)} - ${audit.accessed_by}
  Action: ${audit.action}
  Reason: ${audit.reason}`).join('\n\n')}

TECHNICAL INFORMATION
=====================
IPFS Hash: ${data.ipfsHash || 'Not available'}
Generated: ${formatDate(new Date().toISOString())}
Note: ${data.note || 'Standard EHR document'}

${data.rawContent ? `
RAW DATA PREVIEW
================
${data.rawContent.substring(0, 500)}${data.rawContent.length > 500 ? '...\n[Truncated for display]' : ''}
` : ''}

---
This is a secure copy of your Electronic Health Record compliant with healthcare standards.
Keep this information confidential and share only with authorized healthcare providers.
Generated by Medilocker - Secure Digital Health Records Platform
    `.trim();
  };
  // Add this function after your other helper functions
  const downloadHTMLAsPDF = async () => {
    if (!ehrDocumentData) {
      Alert.alert('Error', 'No EHR data available to download');
      return;
    }

    try {
      setIsDownloading(true);

      // Generate the HTML content
      const htmlContent = generateEHRHTML(ehrDocumentData);

      // Create a temporary HTML file
      const fileName = `EHR_${ehrDocumentData.patient.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.html`;
      const fileUri = FileSystem.documentDirectory + fileName;

      // Write HTML content to file
      await FileSystem.writeAsStringAsync(fileUri, htmlContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Print to PDF using React Native Print
      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        base64: false,
        width: 612,
        height: 792,
        margins: {
          left: 20,
          top: 20,
          right: 20,
          bottom: 20,
        },
      });

      // Create PDF filename
      const pdfFileName = `EHR_${ehrDocumentData.patient.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      const pdfUri = FileSystem.documentDirectory + pdfFileName;

      // Move the generated PDF to documents directory
      await FileSystem.moveAsync({
        from: uri,
        to: pdfUri,
      });

      // Share the PDF
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(pdfUri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Download EHR as PDF',
          UTI: 'com.adobe.pdf',
        });
      } else {
        Alert.alert(
          'PDF Generated',
          `Your EHR has been saved as PDF at: ${pdfUri}`,
          [
            {
              text: 'OK',
              onPress: () => console.log('PDF saved at:', pdfUri),
            },
          ]
        );
      }

      Alert.alert('Success', 'EHR has been downloaded as PDF');

    } catch (error) {
      console.error('Error downloading PDF:', error);
      Alert.alert('Error', `Failed to download PDF: ${error.message}`);
    } finally {
      setIsDownloading(false);
    }
  };

  // WebView Modal for HTML display
  const renderWebViewModal = () => (
    <Modal
      visible={showWebViewModal}
      transparent={false}
      animationType="slide"
      onRequestClose={() => setShowWebViewModal(false)}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: '#0037FF' }}>
        <View style={styles.webViewHeader}>
          <TouchableOpacity
            onPress={() => setShowWebViewModal(false)}
            style={styles.webViewCloseButton}
          >
            <Feather name="arrow-left" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.webViewTitle}>Electronic Health Record</Text>
          <TouchableOpacity
            onPress={downloadHTMLAsPDF}
            style={styles.webViewDownloadButton}
          >
            <Feather name="download" size={24} color="white" />
          </TouchableOpacity>
        </View>
        <WebView
          source={{ html: htmlContent }}
          style={{ flex: 1 }}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          scalesPageToFit={true}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>
    </Modal>
  );

  // Updated EHR modal with HTML view option
  const renderEHRModal = () => (
    <Modal
      visible={showEHRModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowEHRModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Electronic Health Record</Text>
            <View style={styles.modalHeaderActions}>
              <TouchableOpacity
                onPress={showEHRAsHTML}
                style={styles.htmlViewButton}
              >
                <MaterialCommunityIcons name="web" size={20} color="#0037FF" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={downloadEHRDocument}
                style={styles.downloadButton}
                disabled={isDownloading}
              >
                {isDownloading ? (
                  <ActivityIndicator size="small" color="#0037FF" />
                ) : (
                  <Feather name="download" size={20} color="#0037FF" />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowEHRModal(false)}
                style={styles.modalCloseButton}
              >
                <Feather name="x" size={24} color="#333" />
              </TouchableOpacity>
            </View>
          </View>

          {isLoadingEHR ? (
            <View style={styles.loadingEHRContainer}>
              <ActivityIndicator size="large" color="#0037FF" />
              <Text style={styles.loadingEHRText}>
                Loading EHR document from IPFS...
              </Text>
              <Text style={styles.loadingEHRSubtext}>
                Fetching directly from Pinata gateways
              </Text>
            </View>
          ) : ehrDocumentData ? (
            <ScrollView style={styles.modalBody}>
              {ehrDocumentData.dataSource && (
                <View style={styles.dataSourceIndicator}>
                  <Text style={styles.dataSourceText}>
                    📡 Data source: {ehrDocumentData.dataSource.toUpperCase()}
                  </Text>
                  {ehrDocumentData.note && (
                    <Text style={styles.dataSourceNote}>
                      {ehrDocumentData.note}
                    </Text>
                  )}
                </View>
              )}

              <View style={styles.actionButtonsContainer}>
                <TouchableOpacity
                  style={styles.primaryActionButton}
                  onPress={showEHRAsHTML}
                >
                  <MaterialCommunityIcons name="web" size={20} color="white" />
                  <Text style={styles.primaryActionButtonText}>View as Formatted Page</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.ehrDocumentSection}>
                <Text style={styles.ehrDocumentSectionTitle}>Quick Summary</Text>
                <View style={styles.ehrDocumentContent}>
                  <Text style={styles.ehrDocumentItem}>
                    <Text style={styles.ehrDocumentLabel}>Patient: </Text>
                    {ehrDocumentData.patient.name}
                  </Text>
                  <Text style={styles.ehrDocumentItem}>
                    <Text style={styles.ehrDocumentLabel}>EHR ID: </Text>
                    {ehrDocumentData.ehr_id}
                  </Text>
                  <Text style={styles.ehrDocumentItem}>
                    <Text style={styles.ehrDocumentLabel}>Last Updated: </Text>
                    {formatDate(ehrDocumentData.timestamp)}
                  </Text>
                  <Text style={styles.ehrDocumentItem}>
                    <Text style={styles.ehrDocumentLabel}>Current Medications: </Text>
                    {ehrDocumentData.clinical_data.medications.length} active
                  </Text>
                  <Text style={styles.ehrDocumentItem}>
                    <Text style={styles.ehrDocumentLabel}>Known Allergies: </Text>
                    {ehrDocumentData.clinical_data.allergies.length} listed
                  </Text>
                </View>
              </View>
            </ScrollView>
          ) : (
            <View style={styles.emptyEHRContainer}>
              <Text>Failed to load EHR document data from IPFS</Text>
              <TouchableOpacity
                onPress={() => fetchEHRDocumentData(standardEHR?.ipfsHash || '')}
                style={styles.retryButton}
              >
                <Text style={styles.retryButtonText}>Retry Loading</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderStandardEHR = () => (
    <View>
      <View style={styles.sectionHeader}>
        <Text style={styles.label}>Standard EHR:</Text>
        <TouchableOpacity onPress={refreshEHRFromAPI} style={styles.actionButton}>
          <Feather name="refresh-cw" size={16} color="#0037FF" />
          <Text style={styles.actionButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={styles.flexCard}
        onPress={handleEHRPress}
      >
        <View style={styles.ehrCardContent}>
          <View style={styles.ehrHeader}>
            <MaterialCommunityIcons
              name="medical-bag"
              size={24}
              color={standardEHR?.initialized ? "#0037FF" : "#999"}
            />
            <View style={styles.ehrInfo}>
              <Text style={styles.ehrTitle}>
                {standardEHR?.initialized ? 'Your Standard EHR' : 'EHR Not Initialized'}
              </Text>
              <Text style={styles.ehrSubtitle}>
                {standardEHR?.initialized
                  ? `Last updated: ${formatDate(standardEHR.lastUpdated)} • Tap to view`
                  : 'Click "Create" to set up your Electronic Health Record'
                }
              </Text>
            </View>
          </View>

          {standardEHR?.initialized && (
            <View style={styles.ehrStatus}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Active</Text>
            </View>
          )}
        </View>

        <Feather name="chevron-right" size={16} color="#555" />
      </TouchableOpacity>
    </View>
  );

  // Render record item
  const renderRecordItem = (record: UploadedRecord) => (
    <TouchableOpacity
      key={record.id}
      style={styles.recordBox}
      onPress={() => handleRecordPress(record)}
    >
      <View style={styles.recordHeader}>
        <View style={styles.recordIcon}>
          <FontAwesome5
            name={record.documentType.toLowerCase().includes('prescription') ? 'prescription-bottle-alt' : 'file-medical'}
            size={20}
            color="#0037FF"
          />
        </View>
        <View style={styles.recordInfo}>
          <Text style={styles.recordTitle}>{record.documentType}</Text>
          <Text style={styles.recordDescription} numberOfLines={2}>
            {record.description}
          </Text>
          <View style={styles.recordMeta}>
            <Text style={styles.recordDate}>{formatDate(record.uploadDate)}</Text>
            <Text style={styles.recordProvider}>• {record.providerName}</Text>
          </View>
        </View>
        <View style={styles.recordActions}>
          {record.isConfidential && (
            <MaterialCommunityIcons name="lock" size={16} color="#FF6B35" />
          )}
          <Feather name="chevron-right" size={16} color="#999" />
        </View>
      </View>

      <View style={styles.recordFooter}>
        <Text style={styles.recordFileInfo}>
          {record.fileName} • {formatFileSize(record.fileSize)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  // Render record modal
  const renderRecordModal = () => (
    <Modal
      visible={showRecordModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowRecordModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Record Details</Text>
            <TouchableOpacity
              onPress={() => setShowRecordModal(false)}
              style={styles.modalCloseButton}
            >
              <Feather name="x" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          {selectedRecord && (
            <ScrollView style={styles.modalBody}>
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Document Type</Text>
                <Text style={styles.modalValue}>{selectedRecord.documentType}</Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Description</Text>
                <Text style={styles.modalValue}>{selectedRecord.description}</Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Provider</Text>
                <Text style={styles.modalValue}>{selectedRecord.providerName}</Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Upload Date</Text>
                <Text style={styles.modalValue}>{formatDate(selectedRecord.uploadDate)}</Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>File Information</Text>
                <Text style={styles.modalValue}>
                  {selectedRecord.fileName} ({formatFileSize(selectedRecord.fileSize)})
                </Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Confidential</Text>
                <Text style={styles.modalValue}>
                  {selectedRecord.isConfidential ? 'Yes' : 'No'}
                </Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>IPFS Hash</Text>
                <Text style={[styles.modalValue, styles.hashText]} numberOfLines={3}>
                  {selectedRecord.ipfsHash}
                </Text>
              </View>
            </ScrollView>
          )}

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.modalButton} onPress={() => setShowRecordModal(false)}>
              <Feather name="download" size={18} color="#0037FF" />
              <Text style={styles.modalButtonText}>Download</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modalButton} onPress={() => setShowRecordModal(false)}>
              <Feather name="share-2" size={18} color="#0037FF" />
              <Text style={styles.modalButtonText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar backgroundColor="#0037FF" barStyle="light-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0037FF" />
          <Text style={styles.loadingText}>Loading your records...</Text>
          <Text style={styles.loadingSubtext}>Fetching from authenticated Pinata IPFS</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#0037FF" barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>MEDILOCKER</Text>
          </View>
          <Text style={styles.title}>Records</Text>
        </View>
        <Text style={styles.subtitle}>
          View your medical records and healthcare documents
        </Text>
        {user && (
          <Text style={styles.userInfo}>Welcome back, {user.fullName}</Text>
        )}
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.body}>
          {renderStandardEHR()}

          <View style={styles.sectionHeader}>
            <Text style={styles.label}>Uploaded Records:</Text>
            <TouchableOpacity onPress={handleUploadDocument} style={styles.actionButton}>
              <Feather name="plus" size={16} color="#0037FF" />
              <Text style={styles.actionButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {uploadedRecords.length > 0 ? (
            uploadedRecords.map(renderRecordItem)
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="file-document-outline" size={48} color="#ccc" />
              <Text style={styles.emptyStateText}>No uploaded records found</Text>
              <TouchableOpacity onPress={handleUploadDocument} style={styles.emptyStateButton}>
                <Text style={styles.emptyStateButtonText}>Upload Your First Document</Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.label}>Issued Records:</Text>
          {issuedRecords.length > 0 ? (
            issuedRecords.map(renderRecordItem)
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="certificate-outline" size={48} color="#ccc" />
              <Text style={styles.emptyStateText}>No issued records found</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {renderRecordModal()}
      {renderEHRModal()}
      {renderWebViewModal()}
    </SafeAreaView>
  );
};

// Enhanced styles
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0037FF',
  },
  header: {
    backgroundColor: '#0037FF',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },

  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    textAlign: 'left'
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 22,
    marginBottom: 12,
    textAlign: 'left'
  },
  userInfo: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
    textAlign: 'left',
  },
  content: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -12,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingTop: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -12,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  loadingSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  body: {
    padding: 16,
    flexGrow: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(0, 55, 255, 0.1)',
    borderRadius: 16,
  },
  actionButtonText: {
    fontSize: 14,
    color: '#0037FF',
    fontWeight: '500',
    marginLeft: 4,
  },
  flexCard: {
    backgroundColor: '#F4F6FB',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ehrCardContent: {
    flex: 1,
  },
  ehrHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ehrInfo: {
    marginLeft: 12,
    flex: 1,
  },
  ehrTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  ehrSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  ehrStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
  },
  recordBox: {
    backgroundColor: '#F4F6FB',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  recordIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 55, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  recordInfo: {
    flex: 1,
  },
  webViewDownloadButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  recordDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  recordMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordDate: {
    fontSize: 12,
    color: '#999',
  },
  recordProvider: {
    fontSize: 12,
    color: '#999',
    marginLeft: 4,
  },
  recordActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E1E4E8',
  },
  recordFileInfo: {
    fontSize: 12,
    color: '#999',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    marginBottom: 16,
  },
  emptyStateButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#0037FF',
    borderRadius: 8,
  },
  emptyStateButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E1E4E8',
  },
  modalHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  downloadButton: {
    padding: 8,
    marginRight: 8,
  },
  htmlViewButton: {
    padding: 8,
    marginRight: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  modalSection: {
    marginBottom: 16,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 4,
  },
  modalValue: {
    fontSize: 15,
    color: '#333',
  },
  hashText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#666',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E1E4E8',
  },
  modalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  modalButtonText: {
    color: '#0037FF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  loadingEHRContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingEHRText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  loadingEHRSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  dataSourceIndicator: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: '#0037FF',
  },
  dataSourceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0037FF',
    marginBottom: 4,
  },
  dataSourceNote: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  retryButton: {
    backgroundColor: '#0037FF',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  emptyEHRContainer: {
    padding: 40,
    alignItems: 'center',
  },
  ehrDocumentSection: {
    marginBottom: 24,
  },
  ehrDocumentSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E1E4E8',
    paddingBottom: 8,
  },
  ehrDocumentContent: {
    paddingLeft: 8,
  },
  ehrDocumentItem: {
    fontSize: 15,
    color: '#333',
    marginBottom: 8,
    lineHeight: 22,
  },
  ehrDocumentLabel: {
    fontWeight: '600',
    color: '#555',
  },
  actionButtonsContainer: {
    marginBottom: 20,
  },
  primaryActionButton: {
    backgroundColor: '#0037FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  primaryActionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  webViewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0037FF',
  },
  webViewCloseButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  webViewTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
});

export default Records;