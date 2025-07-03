import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

/**
 * Safely store a key-value pair in SecureStore
 */
const safelyStoreSecure = async (key, value) => {
  try {
    // Ensure value is a string
    const stringValue = typeof value === 'string' 
      ? value 
      : JSON.stringify(value);
      
    await SecureStore.setItemAsync(key, stringValue);
    return true;
  } catch (error) {
    console.warn(`SecureStore storage failed for ${key}:`, error);
    return false;
  }
};

/**
 * Safely store a key-value pair in AsyncStorage
 */
const safelyStoreAsync = async (key, value) => {
  try {
    // Ensure value is a string
    const stringValue = typeof value === 'string' 
      ? value 
      : JSON.stringify(value);
      
    await AsyncStorage.setItem(key, stringValue);
    return true;
  } catch (error) {
    console.warn(`AsyncStorage storage failed for ${key}:`, error);
    return false;
  }
};

/**
 * Store the user's DID and private key securely
 */
export const storeKeySecurely = async (did, privateKey) => {
  try {
    console.log('Storing key securely:', { 
      didType: typeof did, 
      privateKeyType: typeof privateKey,
      didLength: did?.length, 
      privateKeyLength: privateKey?.length 
    });
    
    // Validate inputs
    if (!did || !privateKey) {
      console.error('Missing required values:', { hasDid: !!did, hasPrivateKey: !!privateKey });
      return false;
    }
    
    // Convert values to strings if needed
    const didString = String(did);
    const privateKeyString = String(privateKey);
    
    console.log('Storing string values:', { 
      didLength: didString.length,
      privateKeyLength: privateKeyString.length
    });
    
    // Try SecureStore first
    let didStored = await safelyStoreSecure('userDID', didString);
    let keyStored = await safelyStoreSecure('userPrivateKey', privateKeyString);
    
    // If SecureStore fails, try AsyncStorage as fallback
    if (!didStored || !keyStored) {
      console.log('Using AsyncStorage fallback');
      didStored = await safelyStoreAsync('userDID', didString);
      keyStored = await safelyStoreAsync('userPrivateKey', privateKeyString);
    }
    
    // Final verification
    const success = didStored && keyStored;
    console.log('Storage result:', { didStored, keyStored, success });
    return success;
  } catch (error) {
    console.error('Error storing keys:', error);
    return false;
  }
};

/**
 * Retrieve the user's securely stored DID and private key
 */
export const getSecurelyStoredKey = async () => {
  try {
    // Try SecureStore first
    let did = await SecureStore.getItemAsync('userDID');
    let privateKey = await SecureStore.getItemAsync('userPrivateKey');
    
    console.log('SecureStore retrieval:', { hasDID: !!did, hasKey: !!privateKey });
    
    // If not found in SecureStore, try AsyncStorage
    if (!did || !privateKey) {
      console.log('Checking AsyncStorage fallback');
      did = await AsyncStorage.getItem('userDID');
      privateKey = await AsyncStorage.getItem('userPrivateKey');
      console.log('AsyncStorage retrieval:', { hasDID: !!did, hasKey: !!privateKey });
    }
    
    if (did && privateKey) {
      return { did, privateKey };
    }
    
    console.log('No credentials found in any storage');
    return null;
  } catch (error) {
    console.error('Error retrieving keys:', error);
    return null;
  }
};

/**
 * Reset all stored keys
 */
export const resetSecurelyStoredKeys = async () => {
  try {
    // Try to reset all potential storage locations
    try {
      await SecureStore.deleteItemAsync('userDID');
      await SecureStore.deleteItemAsync('userPrivateKey');
      console.log('SecureStore keys deleted');
    } catch (error) {
      console.warn('SecureStore deletion failed:', error);
    }
    
    try {
      await AsyncStorage.removeItem('userDID');
      await AsyncStorage.removeItem('userPrivateKey');
      console.log('AsyncStorage keys deleted');
    } catch (error) {
      console.warn('AsyncStorage removal failed:', error);
    }
    
    return true;
  } catch (error) {
    console.error('Error in resetSecurelyStoredKeys:', error);
    return false;
  }
};

/**
 * Check authentication availability
 */
export const checkBiometricAvailability = async () => {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = hasHardware && await LocalAuthentication.isEnrolledAsync();
    
    return {
      available: hasHardware,
      enrolled: isEnrolled
    };
  } catch (error) {
    console.error('Error checking biometric availability:', error);
    return { available: false, enrolled: false };
  }
};

/**
 * Debug function to log auth status
 */
export const logAuthStatus = async () => {
  try {
    console.log('=== AUTH DEBUG INFO ===');
    
    // Check SecureStore keys
    const didFromSecure = await SecureStore.getItemAsync('userDID');
    const hasPrivateKeyFromSecure = !!(await SecureStore.getItemAsync('userPrivateKey'));
    console.log('SecureStore:', { hasDid: !!didFromSecure, hasPrivateKey: hasPrivateKeyFromSecure });
    
    // Check AsyncStorage
    const didFromAsync = await AsyncStorage.getItem('userDID');
    const hasPrivateKeyFromAsync = !!(await AsyncStorage.getItem('userPrivateKey'));
    console.log('AsyncStorage keys:', { hasDid: !!didFromAsync, hasPrivateKey: hasPrivateKeyFromAsync });
    
    // Check user data
    const userData = await AsyncStorage.getItem('userData');
    let parsedUserData = null;
    
    try {
      if (userData) parsedUserData = JSON.parse(userData);
    } catch (e) {
      console.error('Failed to parse user data:', e);
    }
    
    console.log('AsyncStorage userData:', parsedUserData ? {
      fullName: parsedUserData.fullName,
      did: parsedUserData.did,
      isRegistered: parsedUserData.isRegistered
    } : 'Not found');
    
    console.log('=== END AUTH DEBUG ===');
    
    return {
      secureStore: { hasDid: !!didFromSecure, hasPrivateKey: hasPrivateKeyFromSecure },
      asyncStorage: { hasDid: !!didFromAsync, hasPrivateKey: hasPrivateKeyFromAsync },
      userData: parsedUserData
    };
  } catch (e) {
    console.error('Error in logAuthStatus:', e);
    return null;
  }
};