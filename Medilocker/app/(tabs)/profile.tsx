import { AntDesign, Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Clipboard,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useAuth } from '../../contexts/AuthContext';

const Profile = () => {
  const { authState, logout } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('🇮🇳 +91'); // Default country code
  const [address, setAddress] = useState('');
  const [aadhar, setAadhar] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Profile state
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [userName, setUserName] = useState(authState.fullName || 'User');
  const [userDid, setUserDid] = useState(authState.did || '');
  const [isLoading, setIsLoading] = useState(false);

  // Settings state
  const [useBiometrics, setUseBiometrics] = useState(true);
  const [allowNotifications, setAllowNotifications] = useState(true);
  const [useCloudBackup, setUseCloudBackup] = useState(false);

  // Modal states
  const [showQRCode, setShowQRCode] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const handlePhoneChange = (text: string) => {
    // Allow only numbers and limit to 10 digits
    const sanitizedText = text.replace(/[^0-9]/g, '').slice(0, 10);
    setPhone(sanitizedText);
  };

  const handleEmergencyChange = (text: string) => {
    // Allow only numbers and limit to 10 digits
    const sanitizedText = text.replace(/[^0-9]/g, '').slice(0, 10);
    setEmergencyContact(sanitizedText);
  };

  const handleAadharChange = (text: string) => {
    // Allow only numbers and limit to 12 digits
    const sanitizedText = text.replace(/[^0-9]/g, '').slice(0, 12);
    setAadhar(sanitizedText);
  }

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false); // Close the date picker
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
      setDob(formattedDate);
    }
  };

  // Complete logout with data cleanup
  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout? This will remove all your local data and you will need to sign in again.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoading(true);

              // Call the logout function from AuthContext first
              await logout();

              // Clear all AsyncStorage data
              await clearAllUserData();

              // Navigate to auth screen
              router.replace('/signin');

            } catch (error) {
              console.error('Logout error:', error);
              setIsLoading(false);
              Alert.alert('Error', 'Failed to logout completely. Some data may remain. Please try again.');
            }
          },
        },
      ]
    );
  };

  // Clear all user data from AsyncStorage
  const clearAllUserData = async () => {
    try {
      // List of all keys that should be cleared on logout
      const keysToRemove = [
        // Authentication data
        'isAuthenticated',
        'did',
        'fullName',
        'patientDid',
        'patientFullName',
        'userData',
        'authToken',
        'privateKey',
        'publicKey',

        // Registration data
        'registrationData',
        'ehrData',
        'blockchainResult',

        // Profile data
        'profileImage',
        'profileData',

        // Settings
        'useBiometrics',
        'allowNotifications',
        'useCloudBackup',
        'appSettings',

        // Health records data
        'standardEHR',
        'uploadedRecords',
        'issuedRecords',
        'healthRecords',

        // App state
        'lastLoginTime',
        'sessionData',
        'tempData',
        'cachedData',

        // Any other app-specific keys you might have
        'onboardingCompleted',
        'deviceSettings',
        'accessTokens',
        'refreshTokens',
      ];

      // Remove all specified keys
      await AsyncStorage.multiRemove(keysToRemove);

      // Alternative: Clear everything (use this if you want to remove ALL data)
      // await AsyncStorage.clear();

      console.log('All user data cleared from AsyncStorage');

    } catch (error) {
      console.error('Error clearing user data:', error);
      // Even if there's an error, try to clear everything
      try {
        await AsyncStorage.clear();
        console.log('Fallback: Cleared all AsyncStorage data');
      } catch (fallbackError) {
        console.error('Fallback clear also failed:', fallbackError);
        throw new Error('Failed to clear user data');
      }
    }
  };

  // Enhanced logout with confirmation and loading state
  const handleSecureLogout = async () => {
    Alert.alert(
      'Secure Logout',
      'This will:\n• Sign you out of your account\n• Clear all stored data\n• Remove cached health records\n• Reset app settings\n\nYou will need your credentials to sign in again.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout & Clear Data',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoading(true);

              // Show progress to user
              setTimeout(() => {
                if (isLoading) {
                  // Still loading after 2 seconds, show progress message
                  Alert.alert('Please Wait', 'Securely clearing your data...');
                }
              }, 2000);

              // Step 1: Call AuthContext logout
              console.log('Step 1: Calling AuthContext logout...');
              await logout();

              // Step 2: Clear all local data
              console.log('Step 2: Clearing all local data...');
              await clearAllUserData();

              // Step 3: Reset component state
              console.log('Step 3: Resetting component state...');
              resetComponentState();

              // Step 4: Navigate to sign in
              console.log('Step 4: Navigating to sign in...');
              setIsLoading(false);

              // Show success message before navigation
              Alert.alert(
                'Logged Out Successfully',
                'All your data has been cleared securely.',
                [
                  {
                    text: 'OK',
                    onPress: () => router.replace('/signin')
                  }
                ]
              );

            } catch (error) {
              console.error('Secure logout error:', error);
              setIsLoading(false);

              Alert.alert(
                'Logout Error',
                'There was an issue during logout. Some data may still be stored locally. Please restart the app or try again.',
                [
                  {
                    text: 'Force Clear & Restart',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await AsyncStorage.clear();
                        router.replace('/signin');
                      } catch (clearError) {
                        console.error('Force clear failed:', clearError);
                        Alert.alert('Error', 'Please restart the app manually.');
                      }
                    }
                  },
                  {
                    text: 'Try Again',
                    onPress: () => handleSecureLogout()
                  },
                  {
                    text: 'Cancel',
                    style: 'cancel'
                  }
                ]
              );
            }
          },
        },
      ]
    );
  };

  // Reset component state
  const resetComponentState = () => {
    setName('');
    setEmail('');
    setGender('');
    setDob('');
    setPhone('');
    setAddress('');
    setAadhar('');
    setEmergencyContact('');
    setProfileImage(null);
    setUserName('User');
    setUserDid('');
    setUseBiometrics(true);
    setAllowNotifications(true);
    setUseCloudBackup(false);
    setShowQRCode(false);
    setShowAbout(false);
  };

  // Load profile data
  useEffect(() => {
    const loadProfileData = async () => {
      try {
        // Load user data from AsyncStorage
        const userDataString = await AsyncStorage.getItem('userData');
        if (userDataString) {
          const userData = JSON.parse(userDataString);
          setUserName(userData.fullName || 'User');
          setUserDid(userData.did || '');
        }

        // Load profile image if saved
        const savedImage = await AsyncStorage.getItem('profileImage');
        if (savedImage) setProfileImage(savedImage);

        // Get settings
        const biometricsSetting = await AsyncStorage.getItem('useBiometrics');
        if (biometricsSetting !== null) setUseBiometrics(biometricsSetting === 'true');

        const notificationSetting = await AsyncStorage.getItem('allowNotifications');
        if (notificationSetting !== null) setAllowNotifications(notificationSetting === 'true');

        const cloudBackupSetting = await AsyncStorage.getItem('useCloudBackup');
        if (cloudBackupSetting !== null) setUseCloudBackup(cloudBackupSetting === 'true');
      } catch (error) {
        console.error('Error loading profile data:', error);
      }
    };

    loadProfileData();
  }, []);

  // Pick image from gallery
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets[0].uri) {
        const selectedImage = result.assets[0].uri;
        setProfileImage(selectedImage);
        await AsyncStorage.setItem('profileImage', selectedImage);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select profile picture.');
    }
  };

  // Handle settings toggle
  const toggleSetting = async (setting: string, value: boolean) => {
    try {
      await AsyncStorage.setItem(setting, value.toString());

      // Update state based on setting type
      switch (setting) {
        case 'useBiometrics':
          setUseBiometrics(value);
          break;
        case 'allowNotifications':
          setAllowNotifications(value);
          break;
        case 'useCloudBackup':
          setUseCloudBackup(value);
          break;
      }
    } catch (error) {
      console.error(`Error toggling ${setting}:`, error);
    }
  };

  // Share DID
  const shareDID = async () => {
    try {
      await Share.share({
        message: `My Medilocker ID: ${userDid}`,
        title: 'My Medilocker Identity',
      });
    } catch (error) {
      console.error('Error sharing DID:', error);
      Alert.alert('Error', 'Failed to share your ID.');
    }
  };

  // Copy DID to clipboard
  const copyDID = async () => {
    try {
      await Clipboard.setString(userDid);
      Alert.alert('Copied', 'Your DID has been copied to clipboard');
    } catch (error) {
      console.error('Error copying DID:', error);
    }
  };

  // Render QR code modal
  const renderQRCodeModal = () => (
    <Modal
      visible={showQRCode}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowQRCode(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Your Medilocker QR</Text>
          <Text style={styles.modalSubtitle}>Scan to share your identity</Text>

          <View style={styles.qrContainer}>
            {/* Generate QR Code based on DID */}
            {userDid ? (
              <QRCode
                value={userDid}
                size={200}
                color="#0066cc"
                backgroundColor="white"
              />
            ) : (
              <Text style={styles.qrErrorText}>No DID available</Text>
            )}
          </View>

          <Text style={styles.didDisplaySmall} numberOfLines={1} ellipsizeMode="middle">
            {userDid}
          </Text>

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.modalButton} onPress={shareDID}>
              <Text style={styles.modalButtonText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.modalButtonPrimary]}
              onPress={() => setShowQRCode(false)}
            >
              <Text style={styles.modalButtonTextPrimary}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // Render about modal
  const renderAboutModal = () => (
    <Modal
      visible={showAbout}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowAbout(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>About MediLocker</Text>

          <ScrollView style={styles.aboutScrollView}>
            <Text style={styles.aboutVersion}>Version 1.0.0</Text>

            <Text style={styles.aboutHeader}>Healthcare Data at Your Fingertips</Text>
            <Text style={styles.aboutText}>
              MediLocker is a secure platform that gives you control over your health records.
              Your data is stored using decentralized identity (DID) technology, ensuring that
              you remain in control of who can access your information.
            </Text>

            <Text style={styles.aboutHeader}>Privacy Focused</Text>
            <Text style={styles.aboutText}>
              Your health records are encrypted and only accessible with your permission.
              We never share your data without your explicit consent.
            </Text>

            <Text style={styles.aboutHeader}>One EHR for One Bharat</Text>
            <Text style={styles.aboutText}>
              As part of India's digital health initiative, MediLocker serves as a
              unified electronic health record (EHR) system, allowing seamless sharing
              of medical information across healthcare providers nationwide.
            </Text>
          </ScrollView>

          <TouchableOpacity
            style={[styles.modalButton, styles.modalButtonPrimary, styles.fullWidthButton]}
            onPress={() => setShowAbout(false)}
          >
            <Text style={styles.modalButtonTextPrimary}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#0066cc" />
          <Text style={styles.loadingText}>Securely logging out...</Text>
        </View>
      )}

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.profileSection}>
          <TouchableOpacity style={styles.profileImageContainer} onPress={pickImage}>
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.profileImage} />
            ) : (
              <View style={styles.profileImagePlaceholder}>
                <Text style={styles.profileImagePlaceholderText}>
                  {userName.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.editIconContainer}>
              <Feather name="edit-2" size={16} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          <Text style={styles.userName}>{userName}</Text>

          <View style={styles.didContainer}>
            <Text style={styles.didLabel}>Digital Identity (DID)</Text>
            <View style={styles.didRow}>
              <Text style={styles.didDisplay} numberOfLines={1} ellipsizeMode="middle">
                {userDid}
              </Text>
              <TouchableOpacity style={styles.didAction} onPress={copyDID}>
                <Feather name="copy" size={18} color="#0066cc" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.didAction} onPress={() => setShowQRCode(true)}>
                <AntDesign name="qrcode" size={18} color="#0066cc" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Security & Privacy</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Feather name="fingerprint" size={22} color="#333" />
              <Text style={styles.settingText}>Use Biometric Authentication</Text>
            </View>
            <Switch
              value={useBiometrics}
              onValueChange={value => toggleSetting('useBiometrics', value)}
              trackColor={{ false: '#d9d9d9', true: '#b3d9ff' }}
              thumbColor={useBiometrics ? '#0066cc' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Feather name="bell" size={22} color="#333" />
              <Text style={styles.settingText}>Enable Notifications</Text>
            </View>
            <Switch
              value={allowNotifications}
              onValueChange={value => toggleSetting('allowNotifications', value)}
              trackColor={{ false: '#d9d9d9', true: '#b3d9ff' }}
              thumbColor={allowNotifications ? '#0066cc' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Feather name="cloud" size={22} color="#333" />
              <Text style={styles.settingText}>Cloud Backup</Text>
            </View>
            <Switch
              value={useCloudBackup}
              onValueChange={value => toggleSetting('useCloudBackup', value)}
              trackColor={{ false: '#d9d9d9', true: '#b3d9ff' }}
              thumbColor={useCloudBackup ? '#0066cc' : '#f4f3f4'}
            />
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Account</Text>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/health-data')}>
            <View style={styles.menuItemContent}>
              <MaterialCommunityIcons name="medical-bag" size={22} color="#333" />
              <Text style={styles.menuItemText}>My Health Records</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/access-control')}>
            <View style={styles.menuItemContent}>
              <Feather name="shield" size={22} color="#333" />
              <Text style={styles.menuItemText}>Access Control</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/export-data')}>
            <View style={styles.menuItemContent}>
              <Feather name="download" size={22} color="#333" />
              <Text style={styles.menuItemText}>Export My Data</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#999" />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>App</Text>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/help-center')}>
            <View style={styles.menuItemContent}>
              <Feather name="help-circle" size={22} color="#333" />
              <Text style={styles.menuItemText}>Help Center</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => setShowAbout(true)}>
            <View style={styles.menuItemContent}>
              <Ionicons name="information-circle-outline" size={22} color="#333" />
              <Text style={styles.menuItemText}>About Medilocker</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/settings')}>
            <View style={styles.menuItemContent}>
              <Feather name="settings" size={22} color="#333" />
              <Text style={styles.menuItemText}>Settings</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#999" />
          </TouchableOpacity>
        </View>

        {/* Updated logout button to use secure logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleSecureLogout}>
          <Feather name="log-out" size={18} color="#ff3b30" style={{ marginRight: 8 }} />
          <Text style={styles.logoutButtonText}>Secure Logout</Text>
        </TouchableOpacity>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>Medilocker v1.0.0</Text>
        </View>
      </ScrollView>

      {/* Render modals */}
      {renderQRCodeModal()}
      {renderAboutModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomColor: '#e1e4e8',
    borderBottomWidth: 1,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: 30,
  },
  profileSection: {
    backgroundColor: 'white',
    padding: 20,
    alignItems: 'center',
    borderBottomColor: '#e1e4e8',
    borderBottomWidth: 1,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#0066cc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImagePlaceholderText: {
    fontSize: 40,
    color: 'white',
    fontWeight: 'bold',
  },
  editIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0066cc',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  userName: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  didContainer: {
    width: '100%',
    marginTop: 10,
  },
  didLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
    textAlign: 'center',
  },
  didRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f7fa',
    borderRadius: 8,
    padding: 10,
  },
  didDisplay: {
    fontSize: 14,
    color: '#444',
    flex: 1,
    textAlign: 'center',
  },
  didDisplaySmall: {
    fontSize: 14,
    color: '#666',
    marginVertical: 10,
    paddingHorizontal: 20,
  },
  didAction: {
    padding: 5,
  },
  sectionContainer: {
    backgroundColor: 'white',
    marginTop: 20,
    paddingVertical: 5,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e1e4e8',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0066cc',
    padding: 15,
    paddingBottom: 5,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 15,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 15,
  },
  logoutButton: {
    marginTop: 20,
    marginHorizontal: 20,
    backgroundColor: '#fff5f5',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ffebee',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#ff3b30',
    fontSize: 16,
    fontWeight: '600',
  },
  versionContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  versionText: {
    color: '#999',
    fontSize: 14,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#0066cc',
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    alignItems: 'center',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 5,
    color: '#333',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  qrContainer: {
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e4e8',
    marginVertical: 10,
  },
  qrCode: {
    width: 200,
    height: 200,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e4e8',
    alignItems: 'center',
    margin: 5,
  },
  modalButtonPrimary: {
    backgroundColor: '#0066cc',
    borderColor: '#0066cc',
  },
  modalButtonText: {
    fontSize: 20,
    color: '#0066cc',
  },
  modalButtonTextPrimary: {
    fontSize: 16,
    color: 'white',
  },
  fullWidthButton: {
    marginTop: 15,
    width: '100%',
  },
  aboutScrollView: {
    maxHeight: 350,
    width: '100%',
    marginVertical: 10,
  },
  aboutVersion: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  aboutHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 15,
    marginBottom: 5,
  },
  aboutText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 22,
  },
  qrErrorText: {
  fontSize: 14,
  color: '#ff3b30',
  textAlign: 'center',
  marginTop: 10,
},
});

export default Profile;