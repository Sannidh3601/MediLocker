import AsyncStorage from '@react-native-async-storage/async-storage';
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
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { getSecurelyStoredKey } from '../utils/keyStorage';

export default function SignIn() {
  const router = useRouter();
  const { login } = useAuth();
  
  const [isLoading, setIsLoading] = useState(false);
  const [userName, setUserName] = useState('');
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [isBiometricEnrolled, setIsBiometricEnrolled] = useState(false);
  
  useEffect(() => {
    // Check for existing user and biometric capabilities
    const initializeSignIn = async () => {
      try {
        // Check if user data exists
        const userDataString = await AsyncStorage.getItem('userData');
        const storedDid = await AsyncStorage.getItem('did');
        const storedFullName = await AsyncStorage.getItem('fullName');
        
        // If no user data at all, redirect to signup
        if (!userDataString && !storedDid && !storedFullName) {
          Alert.alert(
            'No Account Found',
            'It looks like you haven\'t created an account yet.',
            [{ text: 'Sign Up', onPress: () => router.replace('/signup') }]
          );
          return;
        }
        
        // Check if we have complete user data
        let hasValidUserData = false;
        let userFullName = '';
        
        // Try to get fullName from various sources
        if (storedFullName && storedFullName.trim()) {
          userFullName = storedFullName;
          hasValidUserData = true;
        } else if (userDataString) {
          try {
            const userData = JSON.parse(userDataString);
            if (userData.fullName && userData.fullName.trim()) {
              userFullName = userData.fullName;
              hasValidUserData = true;
            }
          } catch (e) {
            console.warn('Failed to parse userData');
          }
        }
        
        // If we have DID but no valid fullName, clear everything and redirect to signup
        if (!hasValidUserData) {
          console.log('Incomplete user data found, clearing and redirecting to signup');
          await AsyncStorage.multiRemove([
            'userData', 'did', 'fullName', 'patientDid', 'patientFullName',
            'registrationData', 'ehrData', 'ipfsHash', 'ehrIpfsHash'
          ]);
          
          Alert.alert(
            'Incomplete Account',
            'Your account setup is incomplete. Please complete the registration process.',
            [{ text: 'Sign Up', onPress: () => router.replace('/signup') }]
          );
          return;
        }
        
        // Set the valid user name
        setUserName(userFullName);
        
        // Check for biometric capabilities
        const hardware = await LocalAuthentication.hasHardwareAsync();
        const enrolled = hardware && await LocalAuthentication.isEnrolledAsync();
        setIsBiometricAvailable(enrolled);
        setIsBiometricEnrolled(enrolled);
        
        console.log('Sign-in initialization:', {
          hasValidUserData,
          biometricsAvailable: enrolled,
          userName: userFullName
        });
        
      } catch (error) {
        console.error('Error during sign-in initialization:', error);
        // On error, redirect to signup to be safe
        Alert.alert(
          'Error',
          'There was an issue accessing your account. Please sign up again.',
          [{ text: 'Sign Up', onPress: () => router.replace('/signup') }]
        );
      }
    };
    
    initializeSignIn();
  }, []);
  
  // Main authentication function
  const authenticateUser = async () => {
    setIsLoading(true);
    
    try {
      // Get stored credentials
      const credentials = await getSecurelyStoredKey();
      
      if (!credentials || !credentials.did) {
        setIsLoading(false);
        Alert.alert(
          'Authentication Error',
          'No credentials found. Please sign up first.',
          [{ text: 'Sign Up', onPress: () => router.replace('/signup') }]
        );
        return;
      }
      
      // Get user data from AsyncStorage
      const userDataString = await AsyncStorage.getItem('userData');
      let fullName = '';
      let did = credentials.did;
      
      if (userDataString) {
        try {
          const userData = JSON.parse(userDataString);
          fullName = userData.fullName || '';
        } catch (e) {
          console.warn('Error parsing user data:', e);
        }
      }
      
      // If biometrics are available, authenticate
      if (isBiometricAvailable) {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Authenticate to access your health records',
          disableDeviceFallback: false,
        });
        
        console.log('Biometric authentication result:', result);
        
        if (!result.success) {
          setIsLoading(false);
          Alert.alert('Authentication Failed', 'Please try again.');
          return;
        }
      } else {
        // If no biometrics, display a warning but allow access
        console.log('No biometrics available, proceeding with basic authentication');
        Alert.alert(
          'Security Notice',
          'Biometric authentication is not available. For better security, consider enabling biometrics on your device.',
          [{ text: 'Continue', style: 'default' }]
        );
      }
      
      // Update authentication state
      console.log('Signing in user:', { did, fullName });
      await login(did, fullName);
      
      setIsLoading(false);
      router.replace('/(tabs)');
      
    } catch (error) {
      setIsLoading(false);
      console.error('Authentication error:', error);
      Alert.alert(
        'Authentication Failed',
        error.message || 'An error occurred during authentication.',
        [{ text: 'Try Again' }]
      );
    }
  };
  
  const checkUserExists = async (enteredName) => {
    try {
      // Check multiple storage keys for user data
      const storedDid = await AsyncStorage.getItem('did');
      const storedFullName = await AsyncStorage.getItem('fullName');
      const userData = await AsyncStorage.getItem('userData');
      const registrationData = await AsyncStorage.getItem('registrationData');
      
      // If no primary identifiers exist, user doesn't exist
      if (!storedDid && !storedFullName && !userData && !registrationData) {
        return { exists: false, reason: 'no_account' };
      }
      
      // Check if name matches
      let nameMatch = false;
      
      if (storedFullName) {
        nameMatch = storedFullName.toLowerCase() === enteredName.toLowerCase();
      }
      
      if (!nameMatch && userData) {
        try {
          const userDataObj = JSON.parse(userData);
          nameMatch = userDataObj.fullName?.toLowerCase() === enteredName.toLowerCase();
        } catch (e) {
          console.warn('Failed to parse userData');
        }
      }
      
      if (!nameMatch && registrationData) {
        try {
          const regDataObj = JSON.parse(registrationData);
          nameMatch = regDataObj.userData?.fullName?.toLowerCase() === enteredName.toLowerCase();
        } catch (e) {
          console.warn('Failed to parse registrationData');
        }
      }
      
      if (!nameMatch) {
        return { exists: false, reason: 'name_mismatch' };
      }
      
      return { 
        exists: true, 
        did: storedDid,
        fullName: storedFullName 
      };
      
    } catch (error) {
      console.error('Error checking user existence:', error);
      return { exists: false, reason: 'error' };
    }
  };
  
  const handleSignIn = async () => {
    if (!userName.trim()) {
      Alert.alert('Error', 'Please enter your full name');
      return;
    }

    setIsLoading(true);

    try {
      // Check if user exists
      const userCheck = await checkUserExists(userName.trim());
      
      if (!userCheck.exists) {
        // User not found - redirect to signup
        const message = userCheck.reason === 'name_mismatch' 
          ? 'No account found with this name. Would you like to create a new account?'
          : 'No account found. Would you like to create a new account?';
          
        Alert.alert(
          'Account Not Found',
          message,
          [
            { 
              text: 'Try Again', 
              style: 'cancel',
              onPress: () => setIsLoading(false)
            },
            { 
              text: 'Sign Up', 
              onPress: () => {
                setIsLoading(false);
                // Pre-fill the name in signup if available
                router.replace({
                  pathname: '/signup',
                  params: { prefillName: userName.trim() }
                });
              }
            }
          ]
        );
        return;
      }

      // User found - proceed with authentication
      if (isBiometricAvailable && isBiometricEnrolled) {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Authenticate to access your account',
          disableDeviceFallback: false,
        });

        if (result.success) {
          const loginSuccess = await login(userCheck.did, userCheck.fullName);
          
          if (loginSuccess) {
            router.replace('/(tabs)');
          } else {
            throw new Error('Failed to update login state');
          }
        } else {
          Alert.alert('Authentication Failed', 'Biometric authentication failed. Please try again.');
        }
      } else {
        const loginSuccess = await login(userCheck.did, userCheck.fullName);
        
        if (loginSuccess) {
          router.replace('/(tabs)');
        } else {
          throw new Error('Failed to update login state');
        }
      }

    } catch (error) {
      console.error('Sign in error:', error);
      Alert.alert(
        'Sign In Failed', 
        error.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}>
          
        <View style={styles.content}>
          <Image
            source={require('../assets/images/logo_splash.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          
          <Text style={styles.welcomeText}>
            {userName ? `Welcome back, ${userName}` : 'Welcome back'}
          </Text>
          
          <Text style={styles.instructionText}>
            Use your fingerprint to securely access your health records
          </Text>
          
          {isLoading ? (
            <ActivityIndicator size="large" color="#007BFF" style={styles.loader} />
          ) : (
            <TouchableOpacity
              style={styles.authButton}
              onPress={handleSignIn}
            >
              <View style={styles.buttonContent}>
                <Image
                  source={require('../assets/images/fingerprint.png')}
                  style={styles.fingerprintIcon}
                />
                <Text style={styles.authButtonText}>Sign In</Text>
              </View>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => router.replace('/signup')}
          >
            <Text style={styles.linkText}>Don't have an account? Sign Up</Text>
          </TouchableOpacity>
        </View>
        
      </KeyboardAvoidingView>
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
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 30,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  instructionText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
    textAlign: 'center',
  },
  authButton: {
    backgroundColor: '#007BFF',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 30,
    width: '80%',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fingerprintIcon: {
    width: 24,
    height: 24,
    marginRight: 10,
    tintColor: 'white',
  },
  authButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  loader: {
    marginVertical: 30,
  },
  linkButton: {
    alignItems: 'center',
    marginTop: 30,
    padding: 10,
  },
  linkText: {
    color: '#007BFF',
    fontSize: 16,
  },
});