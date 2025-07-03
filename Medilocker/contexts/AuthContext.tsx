import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSecurelyStoredKey, logAuthStatus, storeKeySecurely } from '../utils/keyStorage';

// Define the shape of your auth state
type AuthState = {
  isAuthenticated: boolean;
  did: string | null;
  fullName: string | null;
  isLoading: boolean;
};

// Define the shape of your context
type AuthContextType = {
  authState: AuthState;
  login: (did: string, fullName: string, privateKey?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
};

// Create the context with default values
const AuthContext = createContext<AuthContextType>({
  authState: {
    isAuthenticated: false,
    did: null,
    fullName: null,
    isLoading: true,
  },
  login: async () => false,
  logout: async () => {},
  checkAuth: async () => false,
});

// Create a provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    did: null,
    fullName: null,
    isLoading: true,
  });

  // Initialize auth state on mount
  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        console.log('Initializing authentication state...');
        
        // Log auth status for debugging
        await logAuthStatus();
        
        // Check for secure credentials
        const credentials = await getSecurelyStoredKey();
        console.log('Credentials check:', credentials ? 'Found' : 'Not found');
        
        // Check for user data
        const userDataString = await AsyncStorage.getItem('userData');
        console.log('User data:', userDataString ? 'Found' : 'Not found');
        
        if (credentials && credentials.did && userDataString) {
          // Parse user data
          let userData;
          try {
            userData = JSON.parse(userDataString);
          } catch (e) {
            console.error('Failed to parse user data:', e);
            userData = {};
          }
          
          // Set auth state as authenticated
          setAuthState({
            isAuthenticated: true,
            did: credentials.did,
            fullName: userData.fullName || '',
            isLoading: false,
          });
          
          console.log('User authenticated automatically:', credentials.did);
        } else {
          // No credentials or user data
          setAuthState({
            isAuthenticated: false,
            did: null,
            fullName: null,
            isLoading: false,
          });
          
          console.log('No valid authentication found');
        }
      } catch (error) {
        console.error('Error bootstrapping auth:', error);
        
        // Set to not authenticated on error
        setAuthState({
          isAuthenticated: false,
          did: null,
          fullName: null,
          isLoading: false,
        });
      }
    };

    bootstrapAsync();
  }, []);

  // Login function
  const login = async (did: string, fullName: string, privateKey?: string) => {
    try {
      console.log('Login called with:', { did, fullName, hasPrivateKey: !!privateKey });
      
      // Store user data in AsyncStorage
      await AsyncStorage.setItem('userData', JSON.stringify({
        did,
        fullName,
        isRegistered: true,
        lastLogin: new Date().toISOString()
      }));
      
      // If private key is provided, store it
      if (privateKey) {
        console.log('Private key provided, storing securely');
        await storeKeySecurely(did, privateKey);
      }
      
      // Update auth state
      setAuthState({
        isAuthenticated: true,
        did,
        fullName,
        isLoading: false,
      });
      
      console.log('Login successful');
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      console.log('Logging out user');
      
      // Don't delete keys, just mark as not authenticated
      // This allows easy re-login later
      const userDataString = await AsyncStorage.getItem('userData');
      
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        userData.isRegistered = false;
        userData.lastLogout = new Date().toISOString();
        
        await AsyncStorage.setItem('userData', JSON.stringify(userData));
      }
      
      // Update auth state
      setAuthState({
        isAuthenticated: false,
        did: null,
        fullName: null,
        isLoading: false,
      });
      
      console.log('Logout successful');
    } catch (error) {
      console.error('Logout error:', error);
      throw new Error('Failed to logout');
    }
  };

  // Check if user is authenticated
  const checkAuth = async () => {
    try {
      const credentials = await getSecurelyStoredKey();
      return !!credentials;
    } catch (error) {
      console.error('Error checking auth:', error);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        authState,
        login,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Create a custom hook for using the auth context
export const useAuth = () => useContext(AuthContext);