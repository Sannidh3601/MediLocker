import AsyncStorage from '@react-native-async-storage/async-storage';
import SHA256 from 'crypto-js/sha256';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Alert, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const index = () => {
  const router = useRouter();
  const colorScheme = 'light'; // Detect light or dark mode

  useEffect(() => {
   
  }, []);

  const generateHash = (data: string) => {
    // Generate a SHA256 hash of the data
    return SHA256(data).toString();
  };

  const authenticateUser = async () => {
    try {
      const isBiometricSupported = await LocalAuthentication.hasHardwareAsync();
      if (!isBiometricSupported) {
        Alert.alert('Error', 'Biometric authentication is not supported on this device.');
        return;
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        Alert.alert('Error', 'No biometric records found. Please set up biometrics on your device.');
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Scan your fingerprint to continue',
        fallbackLabel: 'Use Passcode',
      });

      if (result.success) {
        const hash = generateHash('user-unique-data');
        sendHashToBackend(hash);
        Alert.alert('Authentication Successful', 'Hash sent to backend!');
      } else {
        Alert.alert('Authentication Failed', result.error || 'Authentication was canceled.');
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const sendHashToBackend = (hash: string) => {
    console.log('Hash sent to backend:', hash);
  };


  const navigateTo = (screen) => {
    router.push(screen);
  };

 const userdata=async()=>{
  const userDataString = await AsyncStorage.getItem('userData');
   console.log(userDataString);
 }
  return (
    <SafeAreaView style={styles.container}>
      {/* Blue top section */}
      <View style={styles.topSection}>
        <View style={styles.welcomeContainer}>
          <Image
            source={require('../../assets/images/logo_splash.png')}
            style={styles.image}
            resizeMode="contain"
          />
          <View style={styles.welcomeTextContainer}>
            <Text style={styles.appTitle}>Medilocker</Text>
          </View>
        </View>
        <View style={styles.welcomeTextContainer}>
            <View style={styles.userInfoContainer}>
              {/*
                Fetch and display the user's name from AsyncStorage.
                We'll use a state variable and useEffect to load it.
              */}
              {(() => {
                const [userName, setUserName] = React.useState<string | null>(null);

                React.useEffect(() => {
                  const fetchUserName = async () => {
                    try {
                      const userDataString = await AsyncStorage.getItem('userData');
                      if (userDataString) {
                        const userData = JSON.parse(userDataString);
                        console.log(userData)
                        setUserName(userData?.fullName || 'User');
                      } else {
                        setUserName('User');
                      }
                    } catch {
                      setUserName('User');
                    }
                  };
                  fetchUserName();
                }, []);

                return (
                  <Text style={styles.welcomeText}>
                    Welcome {userName}
                  </Text>
                );
              })()}
              <Text style={styles.guidelinesText}>Medilocker follows all the National and International guidelines listed for EHRs.</Text>
            </View>
          </View>
      </View>

      {/* Main content area */}
      <ScrollView style={styles.contentSection} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Medilocker Utility</Text>
        
        {/* Grid of icon boxes */}
        <View style={styles.grid}>
          {/* Row 1 */}
          <View style={styles.row}>
            <TouchableOpacity 
              style={styles.gridItem} 
              onPress={() => navigateTo('/profile')}
            >
              <Icon name="account" size={32} color="#007BFF" />
              <Text style={styles.gridItemText}>Patient Profile</Text>
              <Text style={styles.gridItemSubtext}>ABHA ID, Contact</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.gridItem}
              onPress={() => navigateTo('/health-data')}
            >
              <Icon name="heart-pulse" size={32} color="#FF2D55" />
              <Text style={styles.gridItemText}>Vitals</Text>
              <Text style={styles.gridItemSubtext}>BP, Temp, Meds</Text>
            </TouchableOpacity>
          </View>
          
          {/* Row 2 */}
          <View style={styles.row}>
            <TouchableOpacity 
              style={styles.gridItem}
              onPress={() => navigateTo('/encounters')}
            >
              <Icon name="hospital-building" size={32} color="#5856D6" />
              <Text style={styles.gridItemText}>Last Encounter</Text>
              <Text style={styles.gridItemSubtext}>Hospital visits</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.gridItem}
              onPress={() => navigateTo('/immunizations')}
            >
              <Icon name="needle" size={32} color="#34C759" />
              <Text style={styles.gridItemText}>Immunizations</Text>
              <Text style={styles.gridItemSubtext}>Vaccine records</Text>
            </TouchableOpacity>
          </View>
          
          {/* Row 3 */}
          <View style={styles.row}>
            <TouchableOpacity 
              style={styles.gridItem}
              onPress={() => navigateTo('/trends')}
            >
              <Icon name="chart-line" size={32} color="#FF9500" />
              <Text style={styles.gridItemText}>Trends</Text>
              <Text style={styles.gridItemSubtext}>Health metrics</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.gridItem}
              onPress={() => navigateTo('/family-history')}
            >
              <Icon name="dna" size={32} color="#AF52DE" />
              <Text style={styles.gridItemText}>Family History</Text>
              <Text style={styles.gridItemSubtext}>Hereditary risks</Text>
            </TouchableOpacity>
          </View>
          
          {/* Row 4 */}
          <View style={styles.row}>
            <TouchableOpacity 
              style={styles.gridItem}
              onPress={() => navigateTo('/access-logs')}
            >
              <Icon name="lock-check" size={32} color="#30B0C7" />
              <Text style={styles.gridItemText}>Access Logs</Text>
              <Text style={styles.gridItemSubtext}>Recent access</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.gridItem}
              onPress={() => navigateTo('/lab-reports')}
            >
              <Icon name="test-tube" size={32} color="#FF3B30" />
              <Text style={styles.gridItemText}>Lab Reports</Text>
              <Text style={styles.gridItemSubtext}>Latest results</Text>
            </TouchableOpacity>
          </View>

          {/* Row 5 - Consent Management */}
          <View style={styles.row}>
            <TouchableOpacity 
              style={styles.gridItem}
              onPress={() => navigateTo('/consent/request')}
            >
              <Icon name="file-document-edit" size={32} color="#FF5722" />
              <Text style={styles.gridItemText}>Request Access</Text>
              <Text style={styles.gridItemSubtext}>EHR permissions</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.gridItem}
              onPress={() => navigateTo('/consent/respond')}
            >
              <Icon name="checkbox-marked-circle" size={32} color="#009688" />
              <Text style={styles.gridItemText}>Consent Requests</Text>
              <Text style={styles.gridItemSubtext}>Pending requests</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.row}>
            <TouchableOpacity 
              style={styles.gridItem}
              onPress={() => navigateTo('/consent/manage')}
            >
              <Icon name="shield-account" size={32} color="#3F51B5" />
              <Text style={styles.gridItemText}>Manage Access</Text>
              <Text style={styles.gridItemSubtext}>Active permissions</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.gridItem}
              onPress={() => navigateTo('/consent/logs')}
            >
              <Icon name="history" size={32} color="#607D8B" />
              <Text style={styles.gridItemText}>Access Logs</Text>
              <Text style={styles.gridItemSubtext}>Record access history</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  topSection: {
    height: '33%',
    backgroundColor: 'blue', 
    paddingTop: 40,
    paddingHorizontal: 20,
    justifyContent: 'flex-start',
  },
  welcomeContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start', 
    paddingRight: 10,
  },
  image: {
    width: 60,
    height: 60,
    marginRight: 10,
    marginTop: 5,
  },
  welcomeTextContainer: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  userInfoContainer: {
    marginTop: 15, 
    alignItems: 'flex-start',
  },
  appTitle: {
    fontSize: 25,
    color: 'white',
    fontWeight: 'bold',
    marginTop: 20,
    textAlign: 'left',
  },
  welcomeText: {
    fontSize: 18,
    color: 'white',
    fontWeight: '500',
    marginBottom: 5, 
    textAlign:'left'
  },
  guidelinesText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'left',
  },
  contentSection: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 30,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  grid: {
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  gridItem: {
    width: '48%',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 0.5,
    borderColor: '#e0e0e0',
    height: 110,
  },
  gridItemText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 10,
    color: '#333',
    textAlign: 'center',
  },
  gridItemSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 3,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#888',
    marginTop: 10,
  },
});

export default index;