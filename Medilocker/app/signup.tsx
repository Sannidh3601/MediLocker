import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { storeKeySecurely } from '../utils/keyStorage';

// Constants
const DEV_MODE = true;
const BLOCKCHAIN_API_ENDPOINT = `https://0zsl0d7v-12000.inc1.devtunnels.ms/api/users`;


const GENDER_OPTIONS = [
  { label: 'Select Gender', value: '' },
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Other', value: 'other' },
  { label: 'Prefer not to say', value: 'prefer_not_to_say' }
];

// Blood type options
const BLOOD_TYPE_OPTIONS = [
  { label: 'Select Blood Type', value: '' },
  { label: 'A+', value: 'A+' },
  { label: 'A-', value: 'A-' },
  { label: 'B+', value: 'B+' },
  { label: 'B-', value: 'B-' },
  { label: 'AB+', value: 'AB+' },
  { label: 'AB-', value: 'AB-' },
  { label: 'O+', value: 'O+' },
  { label: 'O-', value: 'O-' },
  { label: 'Unknown', value: 'unknown' }
];

// Common allergies
const COMMON_ALLERGIES = [
  'None',
  'Penicillin',
  'Peanuts',
  'Shellfish',
  'Eggs',
  'Milk',
  'Soy',
  'Wheat',
  'Fish',
  'Tree nuts',
  'Latex',
  'Dust mites',
  'Pollen',
  'Pet dander',
  'Iodine',
  'Aspirin',
  'Sulfa drugs'
];

export default function SignUp() {
  const router = useRouter();
  const { login } = useAuth();
  
  // Form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Input form, 2: Biometric registration
  
  // Additional patient data
  const [dateOfBirth, setDateOfBirth] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [gender, setGender] = useState('');
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [bloodType, setBloodType] = useState('');
  const [showBloodTypePicker, setShowBloodTypePicker] = useState(false);
  const [selectedAllergies, setSelectedAllergies] = useState(['None']);
  const [showAllergiesPicker, setShowAllergiesPicker] = useState(false);
  const [customAllergy, setCustomAllergy] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [emergencyContactRelation, setEmergencyContactRelation] = useState('');
  
  // Biometric availability
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [isBiometricEnrolled, setIsBiometricEnrolled] = useState(false);
  const [biometricHash, setBiometricHash] = useState('');
  
  // Check device biometric capability on mount
  useEffect(() => {
    const checkBiometricSupport = async () => {
      try {
        const hardware = await LocalAuthentication.hasHardwareAsync();
        setIsBiometricAvailable(hardware);
        
        if (hardware) {
          const enrolled = await LocalAuthentication.isEnrolledAsync();
          setIsBiometricEnrolled(enrolled);
        }
        
        console.log('Biometric support:', { hardware, enrolled: hardware ? (await LocalAuthentication.isEnrolledAsync()) : false });
      } catch (error) {
        console.error('Error checking biometrics:', error);
        setIsBiometricAvailable(false);
        setIsBiometricEnrolled(false);
      }
    };
    
    checkBiometricSupport();
  }, []);

  // Check for prefilled name from signin
  useEffect(() => {
    const { prefillName } = router.query || {};
    if (prefillName) {
      setFullName(prefillName);
    }
  }, [router.query]);
  
  // Validate phone number
  const isValidPhone = (phone) => {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
  };

  // Handle date change
  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDateOfBirth(selectedDate);
    }
  };

  // Handle allergy selection
  const toggleAllergy = (allergy) => {
    if (allergy === 'None') {
      setSelectedAllergies(['None']);
    } else {
      const updatedAllergies = selectedAllergies.includes('None') 
        ? [allergy]
        : selectedAllergies.includes(allergy)
          ? selectedAllergies.filter(item => item !== allergy)
          : [...selectedAllergies.filter(item => item !== 'None'), allergy];
      
      setSelectedAllergies(updatedAllergies.length === 0 ? ['None'] : updatedAllergies);
    }
  };

  // Add custom allergy
  const addCustomAllergy = () => {
    if (customAllergy.trim() && !selectedAllergies.includes(customAllergy.trim())) {
      const updatedAllergies = selectedAllergies.includes('None') 
        ? [customAllergy.trim()]
        : [...selectedAllergies, customAllergy.trim()];
      setSelectedAllergies(updatedAllergies);
      setCustomAllergy('');
    }
  };

  // Generate biometric hash
  const generateBiometricHash = async () => {
    try {
      // In a real implementation, you would get actual biometric data
      // For now, we'll generate a hash based on device info and timestamp
      const deviceInfo = {
        timestamp: Date.now(),
        userAgent: 'react-native',
        fullName: fullName,
        phone: phone,
        randomSalt: Math.random().toString(36).substring(7)
      };
      
      const biometricData = JSON.stringify(deviceInfo);
      const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        biometricData
      );
      
      console.log('Generated biometric hash:', hash.substring(0, 16) + '...');
      return hash;
    } catch (error) {
      console.error('Error generating biometric hash:', error);
      throw new Error('Failed to generate biometric authentication');
    }
  };
  
  // Generate DID
  const generateDID = async () => {
    try {
      const seed = phone || await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        Date.now().toString() + Math.random().toString()
      );
      
      const uuid = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        seed
      );
      
      return `did:hlf:org1:${uuid.substring(0, 8)}-${uuid.substring(8, 12)}-${uuid.substring(12, 16)}-${uuid.substring(16, 20)}-${uuid.substring(20, 32)}`;
    } catch (error) {
      console.error('Error generating DID:', error);
      throw new Error('Failed to generate digital identity');
    }
  };
  
  // Generate key pair
  const generateKeyPair = async () => {
    try {
      const randomValue = Math.random().toString() + Date.now().toString();
      
      const privateKey = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        randomValue
      );
      
      const publicKey = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        privateKey + 'public'
      );
      
      console.log('Generated key pair:', {
        privateKeyType: typeof privateKey,
        publicKeyType: typeof publicKey,
        privateKeyLength: privateKey.length,
        publicKeyLength: publicKey.length
      });
      
      return { privateKey, publicKey };
    } catch (error) {
      console.error('Error generating key pair:', error);
      throw new Error('Failed to generate cryptographic keys');
    }
  };
  
  // Create patient data object
  const createPatientData = () => {
    const patientData = {
      personalInfo: {
        fullName: fullName.trim(),
        dateOfBirth: dateOfBirth.toISOString().split('T')[0],
        gender: gender || 'not_specified',
        bloodType: bloodType || 'unknown',
        allergies: selectedAllergies,
        emergencyContact: {
          name: emergencyContactName || '',
          phone: emergencyContactPhone || '',
          relationship: emergencyContactRelation || ''
        }
      },
      biometricData: {
        hash: biometricHash,
        enrollmentDate: new Date().toISOString(),
        deviceInfo: Platform.OS + '_' + Platform.Version
      },
      medicalHistory: {
        conditions: [],
        medications: [],
        surgeries: [],
        vaccinations: []
      },
      vitalSigns: {
        height: '',
        weight: '',
        bloodPressure: '',
        heartRate: '',
        temperature: '',
        recordedDate: new Date().toISOString()
      },
      labResults: [],
      lastUpdated: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    
    return patientData;
  };
  
  // Register with blockchain backend
  const registerWithBlockchain = async (did, publicKey, userData, patientData) => {
    try {
      console.log(`Registering with blockchain at ${BLOCKCHAIN_API_ENDPOINT}`);
      
      const payload = {
        did,
        fullName: fullName.trim(),
        userData: {
          phone: phone || '',
          registrationDate: new Date().toISOString(),
          biometricHash: biometricHash,
          ...userData
        },
        publicKey,
        role: 'patient',
        organization: 'Org1',
        patientData
      };
      
      console.log('Blockchain registration payload:', {
        ...payload,
        publicKey: `${publicKey.substring(0, 10)}...`,
        patientData: patientData ? 'included' : 'not included',
        biometricHash: biometricHash ? biometricHash.substring(0, 16) + '...' : 'not provided'
      });
      
      const response = await axios.post(BLOCKCHAIN_API_ENDPOINT, payload, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });
      
      console.log('Blockchain registration response:', response.data);
      
      if (response.data.success) {
        return response.data;
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
      
    } catch (error) {
      console.error('Blockchain registration error:', error);
      
      if (axios.isAxiosError(error)) {
        if (error.response) {
          const errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
          throw new Error(errorMessage);
        } else if (error.request) {
          throw new Error('Network error. Please check your connection and try again.');
        }
      }
      
      if (DEV_MODE) {
        console.warn('DEV MODE: Simulating successful registration despite error');
        return {
          success: true,
          message: 'User created successfully (simulated)',
          data: {
            did,
            fullName,
            role: 'patient',
            organization: 'Org1',
            certificateCreated: false,
            standardEHR: {
              initialized: true,
              ipfsHash: '',
              note: 'StandardEHR initialized in blockchain (simulated)',
              blockchainStatus: 'initialized',
              availableIPFSFile: 'QmSimulated123456789'
            },
            blockchainResult: 'simulated_transaction_id'
          }
        };
      }
      
      throw error;
    }
  };
  
  // Store registration data (same as before)
  const storeRegistrationData = async (registrationResponse, did, privateKey) => {
    try {
      console.log('Storing registration data in AsyncStorage...');
      
      const { data } = registrationResponse;
      
      await AsyncStorage.setItem('did', data.did);
      await AsyncStorage.setItem('fullName', data.fullName);
      await AsyncStorage.setItem('patientDid', data.did);
      await AsyncStorage.setItem('patientFullName', data.fullName);
      
      let ipfsHash = null;
      if (data.standardEHR) {
        ipfsHash = data.standardEHR.ipfsHash || 
                   data.standardEHR.availableIPFSFile || 
                   data.standardEHR.hash ||
                   data.standardEHR.ipfs_hash;
        
        if (ipfsHash) {
          await AsyncStorage.setItem('ipfsHash', ipfsHash);
          await AsyncStorage.setItem('ehrIpfsHash', ipfsHash);
          console.log('IPFS Hash stored:', ipfsHash);
        }
      }
      
      const userProfile = {
        did: data.did,
        fullName: data.fullName,
        role: data.role,
        organization: data.organization,
        isRegistered: true,
        registrationDate: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        ipfsHash: ipfsHash,
        biometricHash: biometricHash
      };
      await AsyncStorage.setItem('userData', JSON.stringify(userProfile));
      
      const registrationData = {
        success: registrationResponse.success,
        message: registrationResponse.message,
        userData: data,
        registrationDate: new Date().toISOString(),
        ipfsHash: ipfsHash
      };
      await AsyncStorage.setItem('registrationData', JSON.stringify(registrationData));
      
      if (data.standardEHR) {
        const ehrData = {
          did: data.did,
          initialized: data.standardEHR.initialized,
          ipfsHash: ipfsHash,
          availableIPFSFile: data.standardEHR.availableIPFSFile || '',
          blockchainStatus: data.standardEHR.blockchainStatus,
          note: data.standardEHR.note,
          lastUpdated: new Date().toISOString()
        };
        await AsyncStorage.setItem('ehrData', JSON.stringify(ehrData));
      }
      
      if (data.blockchainResult) {
        await AsyncStorage.setItem('blockchainResult', data.blockchainResult);
      }
      
      console.log('Registration data stored successfully');
      
      const storedDid = await AsyncStorage.getItem('did');
      const storedFullName = await AsyncStorage.getItem('fullName');
      const storedIpfsHash = await AsyncStorage.getItem('ipfsHash');
      const storedEhrData = await AsyncStorage.getItem('ehrData');
      
      console.log('Storage verification:', {
        didStored: !!storedDid,
        fullNameStored: !!storedFullName,
        ipfsHashStored: !!storedIpfsHash,
        ehrDataStored: !!storedEhrData,
        storedDid: storedDid?.substring(0, 20) + '...',
        storedFullName,
        storedIpfsHash: storedIpfsHash?.substring(0, 20) + '...' || 'none'
      });
      
      return true;
    } catch (error) {
      console.error('Error storing registration data:', error);
      throw new Error('Failed to store registration data');
    }
  };

  // Handle form submission
  const handleSubmit = () => {
    // Validate inputs
    if (!fullName.trim()) {
      Alert.alert('Error', 'Please enter your full name');
      return;
    }
    
    if (phone && !isValidPhone(phone)) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }
    
    // Proceed to biometric step
    setStep(2);
  };
  
  // Handle biometric registration
  const handleBiometricRegistration = async () => {
    if (isBiometricAvailable && isBiometricEnrolled) {
      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Authenticate to secure your account',
          disableDeviceFallback: false,
        });
        
        console.log('Biometric authentication result:', result);
        
        if (result.success) {
          // Generate biometric hash
          const hash = await generateBiometricHash();
          setBiometricHash(hash);
          
          // Proceed with registration
          completeRegistration(hash);
        } else {
          Alert.alert(
            'Authentication Failed',
            'Biometric authentication failed. Would you like to try again?',
            [
              { text: 'Try Again', onPress: () => handleBiometricRegistration() },
              { 
                text: 'Continue Without Biometrics', 
                onPress: () => completeRegistration('')
              }
            ]
          );
        }
      } catch (error) {
        console.error('Biometric error:', error);
        Alert.alert(
          'Authentication Error',
          'There was a problem with biometric authentication.',
          [
            { text: 'Try Again', onPress: () => handleBiometricRegistration() },
            { text: 'Continue Without Biometrics', onPress: () => completeRegistration('') }
          ]
        );
      }
    } else {
      Alert.alert(
        'Biometrics Not Available',
        'Your device doesn\'t support biometric authentication or you haven\'t set it up. Do you want to proceed without biometrics?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Continue', onPress: () => completeRegistration('') }
        ]
      );
    }
  };
  
  // Complete the registration process
  const completeRegistration = async (bioHash = '') => {
    setIsLoading(true);
    
    try {
      // Set biometric hash
      if (bioHash) {
        setBiometricHash(bioHash);
      }
      
      const did = await generateDID();
      console.log('Generated DID:', did);
      
      const { privateKey, publicKey } = await generateKeyPair();
      console.log('Keys generated:', {
        privateKeyType: typeof privateKey,
        privateKeyLength: privateKey?.length,
        hasPrivateKey: !!privateKey
      });
      
      if (!did || !privateKey || !publicKey) {
        throw new Error('Failed to generate secure credentials. Please try again.');
      }
      
      const patientData = createPatientData();
      console.log('Patient data created:', {
        hasPersonalInfo: !!patientData.personalInfo,
        hasEmergencyContact: !!patientData.personalInfo.emergencyContact.name,
        hasBiometricHash: !!patientData.biometricData.hash
      });
      
      const userData = {
        phone: phone || '',
        registrationDate: new Date().toISOString(),
        biometricEnabled: !!bioHash
      };
      
      const registrationResponse = await registerWithBlockchain(did, publicKey, userData, patientData);
      console.log('Blockchain registration response:', registrationResponse);
      
      if (!registrationResponse.success) {
        throw new Error(registrationResponse.message || 'Blockchain registration failed');
      }
      
      const keyStored = await storeKeySecurely(String(did), String(privateKey));
      console.log('Key storage result:', keyStored);
      
      if (!keyStored) {
        throw new Error('Failed to securely store your keys. Please try again.');
      }
      
      await storeRegistrationData(registrationResponse, did, privateKey);
      
      const loginSuccess = await login(String(did), String(fullName));
      
      if (!loginSuccess) {
        console.warn('Login state update failed, but registration was successful');
      }
      
      setIsLoading(false);
      
      const ehrMessage = registrationResponse.data.standardEHR?.initialized 
        ? '\n\nYour Electronic Health Record has been initialized and is ready to use!'
        : '';
      
      const biometricMessage = bioHash 
        ? '\n\nBiometric authentication has been set up for enhanced security.'
        : '';
      
      Alert.alert(
        'Registration Successful',
        `Your account has been created successfully!${ehrMessage}${biometricMessage}`,
        [{ text: 'Continue', onPress: () => router.replace('/(tabs)') }]
      );
      
    } catch (error) {
      setIsLoading(false);
      console.error('Registration error:', error);
      
      Alert.alert(
        'Registration Failed',
        error.message || 'Something went wrong. Please try again.',
        [
          { text: 'Try Again', onPress: () => setStep(1) },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
      
      setStep(1);
    }
  };

  // Render allergies picker
  const renderAllergiesPicker = () => (
    <View style={styles.pickerContainer}>
      <Text style={styles.pickerTitle}>Select Allergies</Text>
      <ScrollView style={styles.allergiesContainer} showsVerticalScrollIndicator={false}>
        {COMMON_ALLERGIES.map((allergy) => (
          <TouchableOpacity
            key={allergy}
            style={[
              styles.allergyItem,
              selectedAllergies.includes(allergy) && styles.allergyItemSelected
            ]}
            onPress={() => toggleAllergy(allergy)}
          >
            <Text style={[
              styles.allergyText,
              selectedAllergies.includes(allergy) && styles.allergyTextSelected
            ]}>
              {allergy}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      
      <View style={styles.customAllergyContainer}>
        <TextInput
          style={styles.customAllergyInput}
          placeholder="Add custom allergy"
          value={customAllergy}
          onChangeText={setCustomAllergy}
        />
        <TouchableOpacity style={styles.addButton} onPress={addCustomAllergy}>
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity
        style={styles.doneButton}
        onPress={() => setShowAllergiesPicker(false)}
      >
        <Text style={styles.doneButtonText}>Done</Text>
      </TouchableOpacity>
    </View>
  );
  
  // Render step 1: Input form
  const renderInputForm = () => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardAvoid}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Image
            source={require('../assets/images/Logo_bg.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Create Your Account</Text>
          <Text style={styles.subtitle}>
            Sign up to securely store and access your health records
          </Text>
        </View>
        
        <View style={styles.form}>
          {/* Basic Information */}
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
          />
          
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder="+91 9876543210"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          
          {/* Medical Information */}
          <Text style={styles.sectionTitle}>Medical Information</Text>
          
          <Text style={styles.label}>Date of Birth</Text>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateText}>
              {dateOfBirth.toLocaleDateString('en-GB')}
            </Text>
          </TouchableOpacity>
          
          {showDatePicker && (
            <DateTimePicker
              value={dateOfBirth}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onDateChange}
              maximumDate={new Date()}
              minimumDate={new Date(1900, 0, 1)}
            />
          )}
          
          <Text style={styles.label}>Gender</Text>
          {Platform.OS === 'ios' ? (
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowGenderPicker(!showGenderPicker)}
            >
              <Text style={styles.pickerButtonText}>
                {GENDER_OPTIONS.find(option => option.value === gender)?.label || 'Select Gender'}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={gender}
                onValueChange={setGender}
                style={styles.picker}
              >
                {GENDER_OPTIONS.map((option) => (
                  <Picker.Item key={option.value} label={option.label} value={option.value} />
                ))}
              </Picker>
            </View>
          )}
          
          {showGenderPicker && Platform.OS === 'ios' && (
            <View style={styles.iosPickerContainer}>
              <Picker
                selectedValue={gender}
                onValueChange={setGender}
                style={styles.iosPicker}
              >
                {GENDER_OPTIONS.map((option) => (
                  <Picker.Item key={option.value} label={option.label} value={option.value} />
                ))}
              </Picker>
              <TouchableOpacity
                style={styles.pickerDoneButton}
                onPress={() => setShowGenderPicker(false)}
              >
                <Text style={styles.pickerDoneText}>Done</Text>
              </TouchableOpacity>
            </View>
          )}
          
          <Text style={styles.label}>Blood Type</Text>
          {Platform.OS === 'ios' ? (
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowBloodTypePicker(!showBloodTypePicker)}
            >
              <Text style={styles.pickerButtonText}>
                {BLOOD_TYPE_OPTIONS.find(option => option.value === bloodType)?.label || 'Select Blood Type'}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={bloodType}
                onValueChange={setBloodType}
                style={styles.picker}
              >
                {BLOOD_TYPE_OPTIONS.map((option) => (
                  <Picker.Item key={option.value} label={option.label} value={option.value} />
                ))}
              </Picker>
            </View>
          )}
          
          {showBloodTypePicker && Platform.OS === 'ios' && (
            <View style={styles.iosPickerContainer}>
              <Picker
                selectedValue={bloodType}
                onValueChange={setBloodType}
                style={styles.iosPicker}
              >
                {BLOOD_TYPE_OPTIONS.map((option) => (
                  <Picker.Item key={option.value} label={option.label} value={option.value} />
                ))}
              </Picker>
              <TouchableOpacity
                style={styles.pickerDoneButton}
                onPress={() => setShowBloodTypePicker(false)}
              >
                <Text style={styles.pickerDoneText}>Done</Text>
              </TouchableOpacity>
            </View>
          )}
          
          <Text style={styles.label}>Allergies</Text>
          <TouchableOpacity
            style={styles.allergiesButton}
            onPress={() => setShowAllergiesPicker(true)}
          >
            <Text style={styles.allergiesButtonText}>
              {selectedAllergies.join(', ')}
            </Text>
          </TouchableOpacity>
          
          {/* Emergency Contact */}
          <Text style={styles.sectionTitle}>Emergency Contact</Text>
          
          <Text style={styles.label}>Emergency Contact Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Full name"
            value={emergencyContactName}
            onChangeText={setEmergencyContactName}
            autoCapitalize="words"
          />
          
          <Text style={styles.label}>Emergency Contact Phone</Text>
          <TextInput
            style={styles.input}
            placeholder="+91 9876543210"
            value={emergencyContactPhone}
            onChangeText={setEmergencyContactPhone}
            keyboardType="phone-pad"
          />
          
          <Text style={styles.label}>Relationship</Text>
          <TextInput
            style={styles.input}
            placeholder="Spouse, Parent, Sibling, etc."
            value={emergencyContactRelation}
            onChangeText={setEmergencyContactRelation}
          />
          
          <TouchableOpacity
            style={styles.button}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>Continue</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => router.replace('/signin')}
          >
            <Text style={styles.linkText}>Already have an account? Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      
      {showAllergiesPicker && renderAllergiesPicker()}
    </KeyboardAvoidingView>
  );
  
  // Render step 2: Biometric registration (same as before but with updated messages)
  const renderBiometricRegistration = () => (
    <View style={styles.biometricContainer}>
      <Image
        source={require('../assets/images/fingerprint.png')}
        style={styles.biometricImage}
        resizeMode="contain"
      />
      <Text style={styles.biometricTitle}>Secure Your Account</Text>
      <Text style={styles.biometricText}>
        {isBiometricEnrolled 
          ? 'Register your fingerprint to secure your account and protect your health records. Your biometric data will be converted to a secure hash and stored safely.'
          : 'Secure your account with additional authentication'}
      </Text>
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007BFF" style={styles.loader} />
          <Text style={styles.loadingText}>Creating your secure account...</Text>
          <Text style={styles.loadingSubtext}>
            Setting up your blockchain identity, EHR, and biometric security...
          </Text>
        </View>
      ) : (
        <>
          <TouchableOpacity
            style={styles.biometricButton}
            onPress={handleBiometricRegistration}
          >
            <Text style={styles.buttonText}>
              {isBiometricEnrolled 
                ? 'Register with Fingerprint' 
                : 'Secure My Account'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setStep(1)}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
  
  // Main render
  return (
    <SafeAreaView style={styles.container}>
      {step === 1 ? renderInputForm() : renderBiometricRegistration()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginVertical: 30,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  form: {
    width: '100%',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 8,
    color: '#333',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
  },
  dateInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
  },
  picker: {
    height: 50,
  },
  pickerButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#333',
  },
  iosPickerContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginBottom: 15,
  },
  iosPicker: {
    height: 120,
  },
  pickerDoneButton: {
    backgroundColor: '#007BFF',
    padding: 10,
    alignItems: 'center',
    borderRadius: 8,
    margin: 10,
  },
  pickerDoneText: {
    color: 'white',
    fontWeight: '600',
  },
  allergiesButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
    minHeight: 50,
  },
  allergiesButtonText: {
    fontSize: 16,
    color: '#333',
    flexWrap: 'wrap',
  },
  pickerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
    zIndex: 1000,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  allergiesContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    maxHeight: 300,
    marginBottom: 15,
  },
  allergyItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  allergyItemSelected: {
    backgroundColor: '#e3f2fd',
  },
  allergyText: {
    fontSize: 16,
    color: '#333',
  },
  allergyTextSelected: {
    color: '#007BFF',
    fontWeight: '600',
  },
  customAllergyContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 15,
  },
  customAllergyInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    marginRight: 10,
  },
  addButton: {
    backgroundColor: '#007BFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  doneButton: {
    backgroundColor: '#007BFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  doneButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#007BFF',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  linkButton: {
    alignItems: 'center',
    marginTop: 20,
    padding: 10,
  },
  linkText: {
    color: '#007BFF',
    fontSize: 16,
  },
  biometricContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  biometricImage: {
    width: 150,
    height: 150,
    marginBottom: 30,
  },
  biometricTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  biometricText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  biometricButton: {
    backgroundColor: '#007BFF',
    borderRadius: 8,
    paddingVertical: 15,
    paddingHorizontal: 30,
    alignItems: 'center',
    marginTop: 10,
    width: '100%',
  },
  backButton: {
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  backButtonText: {
    color: '#666',
    fontSize: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  loader: {
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});