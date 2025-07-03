import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { getSecurelyStoredKey } from '../utils/keyStorage';

export default function Auth() {
  const router = useRouter();
  const { authState, login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    // Try to get user info to display name
    const getUserInfo = async () => {
      try {
        const userDataString = await AsyncStorage.getItem('userData');
        if (userDataString) {
          const userData = JSON.parse(userDataString);
          if (userData && userData.fullName) {
            setUserName(userData.fullName);
          }
        }
      } catch (error) {
        console.error('Error getting user info:', error);
      }
    };
    
    getUserInfo();
    
    // Automatically try to authenticate after a short delay
    const timer = setTimeout(() => {
      if (!authState.isAuthenticated) {
        authenticate();
      }
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  const authenticate = async () => {
    console.log('Starting authentication process');
    setIsLoading(true);
    
    try {
      // First check if user has DID and keys
      const credentials = await getSecurelyStoredKey();
      console.log('Retrieved credentials:', credentials ? 'Found' : 'Not found');
      
      if (!credentials) {
        // No keys found, redirect to signup
        Alert.alert(
          'No Account Found',
          'Please create an account first.',
          [{ text: 'Sign Up', onPress: () => router.replace('/signup') }]
        );
        setIsLoading(false);
        return;
      }
      
      // Get user info
      const userDataString = await AsyncStorage.getItem('userData');
      let fullName = '';
      
      if (userDataString) {
        try {
          const userData = JSON.parse(userDataString);
          fullName = userData.fullName || '';
        } catch (parseError) {
          console.warn('Failed to parse user data:', parseError);
        }
      }
      
      // Check if biometrics are available
      const isBiometricAvailable = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = isBiometricAvailable && await LocalAuthentication.isEnrolledAsync();
      
      console.log('Biometric status:', { isBiometricAvailable, isEnrolled });
      
      if (isEnrolled) {
        // Show an alert to prepare the user for biometric authentication
        Alert.alert(
          'Authentication Required',
          'Please authenticate to access your health records.',
          [
            {
              text: 'Authenticate',
              onPress: async () => {
                try {
                  const biometricAuth = await LocalAuthentication.authenticateAsync({
                    promptMessage: 'Authenticate to access your health records',
                    disableDeviceFallback: false,
                  });
                  
                  console.log('Biometric result:', biometricAuth);
                  
                  if (biometricAuth.success) {
                    // Update auth state via context
                    await login(credentials.did, fullName, credentials.privateKey);
                    
                    // Authentication successful
                    setIsLoading(false);
                    router.replace('/(tabs)');
                  } else {
                    // Authentication failed
                    setIsLoading(false);
                    Alert.alert('Authentication Failed', 'Please try again.');
                  }
                } catch (error) {
                  setIsLoading(false);
                  console.error('Biometric auth error:', error);
                  Alert.alert('Authentication Error', 'There was a problem with authentication.');
                }
              }
            },
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {
                setIsLoading(false);
              }
            }
          ]
        );
      } else {
        // Biometrics not available, proceed with alternative authentication or just proceed
        console.log('No biometrics available, proceeding with alternative authentication');
        
        Alert.alert(
          'Biometrics Not Available',
          'Would you like to proceed with a less secure sign-in method?',
          [
            {
              text: 'Continue',
              onPress: async () => {
                await login(credentials.did, fullName, credentials.privateKey);
                setIsLoading(false);
                router.replace('/(tabs)');
              }
            },
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {
                setIsLoading(false);
              }
            }
          ]
        );
      }
    } catch (error) {
      setIsLoading(false);
      console.error('Authentication error:', error);
      Alert.alert('Authentication Error', 'Something went wrong. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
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
          <ActivityIndicator size="large" color="#FFFFFF" style={styles.loader} />
        ) : (
          <TouchableOpacity
            style={styles.authButton}
            onPress={authenticate}
          >
            <View style={styles.buttonContent}>
              <Image
                source={require('../assets/images/fingerprint.png')}
                style={styles.fingerprintIcon}
              />
              <Text style={styles.authButtonText}>Authenticate</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0066cc',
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
    color: 'white',
    marginBottom: 15,
    textAlign: 'center',
  },
  instructionText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 40,
    textAlign: 'center',
  },
  authButton: {
    backgroundColor: 'white',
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
  },
  authButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0066cc',
  },
  loader: {
    marginVertical: 30,
  },
});