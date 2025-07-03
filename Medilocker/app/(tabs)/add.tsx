import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import * as Camera from 'expo-camera';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function DocumentUploadScreen() {
  const router = useRouter();
  const ORGANIZATION = "Org1";
  const USER_ID = "user2";

  const [formData, setFormData] = useState({
    file: null,
    fileName: '',
    patientName: '',
    providerName: '',
    providerId: '',
    patientId: '',
    documentType: '',
    description: '',
    isConfidential: false
  });

  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isLoadingUserData, setIsLoadingUserData] = useState(true);
  const [hasPermission, setHasPermission] = useState<null | boolean>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoadingUserData(true);
        const did = await AsyncStorage.getItem('did');
        const fullName = await AsyncStorage.getItem('fullName');
        const patientDid = did || await AsyncStorage.getItem('patientDid');
        const patientName = fullName || await AsyncStorage.getItem('patientFullName');

        if (patientName && patientDid) {
          setFormData(prevData => ({
            ...prevData,
            patientName,
            patientId: patientDid
          }));
        } else {
          const userProfileString = await AsyncStorage.getItem('userData');
          if (userProfileString) {
            const userProfile = JSON.parse(userProfileString);
            if (userProfile.did && userProfile.fullName) {
              setFormData(prevData => ({
                ...prevData,
                patientName: userProfile.fullName,
                patientId: userProfile.did
              }));
              return;
            }
          }
          Alert.alert('Information Missing', 'Patient information could not be retrieved automatically. Please enter your details manually.');
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setIsLoadingUserData(false);
      }
    };
    fetchUserData();
  }, []);

  useEffect(() => {

    const fetchProviderDID = async () => {
      try {
        const providerDID = await AsyncStorage.getItem('did');
        if (providerDID) {
          setFormData(prevData => ({
            ...prevData,
            providerName: 'Your Name',
            providerId: providerDID
          }));
        }
      } catch (error) {
        console.error('Error fetching provider DID:', error);
      }
    };
    fetchProviderDID();
  }, []);

  const handleBarCodeScanned = ({ data }) => {
    setFormData(prevData => ({
      ...prevData,
      patientId: data
    }));
    setIsScanning(false);
  };
  useEffect(() => {
    console.log('Camera permission state:', hasPermission);
  }, [hasPermission]);
  const renderQRCodeScanner = () => (
    <Modal
      visible={isScanning}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setIsScanning(false)}
    >
      <View style={styles.qrScannerContainer}>
        {hasPermission === null ? (
          <Text style={styles.qrScannerText}>Requesting camera permission...</Text>
        ) : hasPermission === false ? (
          <>
            <Text style={styles.qrScannerText}>Camera permission denied.</Text>
            <TouchableOpacity
              style={styles.qrScannerCloseButton}
              onPress={() => {
                Alert.alert(
                  "Permission Required",
                  "Please enable camera permission in your device settings."
                );
              }}
            >
              <Text style={styles.qrScannerCloseButtonText}>Open Settings</Text>
            </TouchableOpacity>
          </>
        ) : (
          <Camera.Camera
            style={{ flex: 1, width: '100%' }}
            onBarCodeScanned={handleBarCodeScanned}
            barCodeScannerSettings={{
              barCodeTypes: ['qr'],
            }}
          />
        )}
        <TouchableOpacity
          style={styles.qrScannerCloseButton}
          onPress={() => setIsScanning(false)}
        >
          <Text style={styles.qrScannerCloseButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const document = result.assets[0];
        setFormData({
          ...formData,
          file: document,
          fileName: document.name
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select document. Please try again.');
    }
  };

  const validateForm = () => {
    if (!formData.file || !formData.patientName.trim() || !formData.patientId.trim() || !formData.documentType.trim()) {
      Alert.alert('Error', 'All required fields must be filled.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsLoading(true);
    setProgress(0);
    try {
      const apiFormData = new FormData();
      apiFormData.append('file', {
        uri: formData.file.uri,
        type: formData.file.mimeType || 'application/octet-stream',
        name: formData.file.name
      });
      apiFormData.append('org', ORGANIZATION);
      apiFormData.append('requestorId', USER_ID);
      apiFormData.append('aiServiceUrl', 'http://localhost:8000/process-document');
      apiFormData.append('updateReason', 'Blood pressure report analysis and EHR update');
      apiFormData.append('patientDID', formData.patientId);
      apiFormData.append('uploaderDID', formData.providerId);
      apiFormData.append('documentType', formData.documentType);

      const response = await fetch('https://0zsl0d7v-12000.inc1.devtunnels.ms/api/documents/process-and-update-ehr', {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        body: apiFormData
      });

      if (!response.ok) throw new Error('Failed to process document');
      const responseData = await response.json();
      Alert.alert('Success', 'Document processed and EHR updated successfully!', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (error) {
      Alert.alert('Error', `Failed to process document. ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upload Medical Document</Text>
        <View style={styles.placeholder} />
      </View>
      {isLoadingUserData ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0066cc" />
          <Text style={styles.loadingText}>Loading patient information...</Text>
        </View>
      ) : (
        <>
          <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Document Selection</Text>
              {!formData.file ? (
                <TouchableOpacity style={styles.filePickerButton} onPress={pickDocument}>
                  <Feather name="upload-cloud" size={32} color="#0066cc" style={styles.uploadIcon} />
                  <Text style={styles.filePickerText}>Select Document</Text>
                  <Text style={styles.filePickerSubtext}>PDF, Images are supported</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.selectedFileContainer}>
                  <View style={styles.selectedFileIconContainer}>
                    <Feather name={formData.file.mimeType?.includes('pdf') ? 'file-text' : 'image'} size={28} color="#0066cc" />
                  </View>
                  <View style={styles.selectedFileDetails}>
                    <Text style={styles.selectedFileName} numberOfLines={1}>{formData.file.name}</Text>
                    <Text style={styles.selectedFileSize}>{(formData.file.size / 1024).toFixed(1)} KB</Text>
                  </View>
                  <TouchableOpacity style={styles.changeFileButton} onPress={pickDocument}>
                    <Text style={styles.changeFileText}>Change</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Patient Information</Text>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Patient Name*</Text>
                <TextInput
                  style={styles.input}
                  value={formData.patientName}
                  onChangeText={text => setFormData({ ...formData, patientName: text })}
                  placeholder="Full name of the patient"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Patient ID (DID)*</Text>
                <View style={styles.didInputContainer}>
                  <TextInput
                    style={styles.input}
                    value={formData.patientId}
                    onChangeText={text => setFormData({ ...formData, patientId: text })}
                    placeholder="Patient's digital identifier"
                    editable={true} // <-- Make editable
                  />
                  <TouchableOpacity style={styles.scanButton} onPress={() => setIsScanning(true)}>
                    <Feather name="camera" size={20} color="#0066cc" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Document Details</Text>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Organization</Text>
                <View style={[styles.input, styles.readOnlyInput]}>
                  <Text style={styles.readOnlyText}>{ORGANIZATION}</Text>
                </View>
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Document Type*</Text>
                <View style={styles.input}>
                  <Picker
                    selectedValue={formData.documentType}
                    onValueChange={itemValue => setFormData({ ...formData, documentType: itemValue })}
                    style={{ height: 40 }}
                  >
                    <Picker.Item label="Select document type..." value="" />
                    <Picker.Item label="Medical Report" value="Medical Report" />
                    <Picker.Item label="Prescription" value="Prescription" />
                    <Picker.Item label="Lab Result" value="Lab Result" />
                    <Picker.Item label="Discharge Summary" value="Discharge Summary" />

                  </Picker>
                </View>
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Provider Name</Text>
                <TextInput style={styles.input} value={formData.providerName} onChangeText={(text) => setFormData({ ...formData, providerName: text })} placeholder="Doctor or healthcare provider name" />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput style={[styles.input, styles.textArea]} value={formData.description} onChangeText={(text) => setFormData({ ...formData, description: text })} placeholder="Brief description of the document" multiline numberOfLines={3} textAlignVertical="top" />
              </View>
              <View style={styles.switchContainer}>
                <View>
                  <Text style={styles.switchLabel}>Mark as Confidential</Text>
                  <Text style={styles.switchSubtext}>Adds extra security measures</Text>
                </View>
                <Switch value={formData.isConfidential} onValueChange={(value) => setFormData({ ...formData, isConfidential: value })} trackColor={{ false: "#e1e1e1", true: "#0066cc" }} thumbColor={formData.isConfidential ? "#ffffff" : "#f4f3f4"} />
              </View>
            </View>
            {isLoading && (
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${progress}%` }]} />
                </View>
                <Text style={styles.progressText}>{progress}% Uploaded</Text>
              </View>
            )}
          </ScrollView>
          <View style={styles.footer}>
            <TouchableOpacity style={[styles.submitButton, isLoading && styles.disabledButton]} onPress={handleSubmit} disabled={isLoading}>
              {isLoading ? <ActivityIndicator size="small" color="#ffffff" /> : <Text style={styles.submitButtonText}>Upload Document</Text>}
            </TouchableOpacity>
          </View>
        </>
      )}
      {renderQRCodeScanner()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'white', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#e1e4e8', paddingTop: 50 },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  placeholder: { width: 34 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16, color: '#666' },
  content: { flex: 1 },
  contentContainer: { padding: 16, paddingBottom: 30 },
  section: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 16 },
  filePickerButton: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#e1e4e8', borderStyle: 'dashed', borderRadius: 12, padding: 24, backgroundColor: '#f9fafb' },
  uploadIcon: { marginBottom: 12 },
  filePickerText: { color: '#0066cc', fontSize: 16, fontWeight: '500', marginBottom: 4 },
  filePickerSubtext: { color: '#666', fontSize: 13 },
  selectedFileContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e1e4e8', borderRadius: 8, padding: 12, backgroundColor: '#f9fafb' },
  selectedFileIconContainer: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0, 102, 204, 0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  selectedFileDetails: { flex: 1 },
  selectedFileName: { fontSize: 14, fontWeight: '500', color: '#333', marginBottom: 4 },
  selectedFileSize: { fontSize: 12, color: '#666' },
  changeFileButton: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#e1e4e8', borderRadius: 6 },
  changeFileText: { color: '#333', fontSize: 13 },
  formGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '500', color: '#555', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#e1e4e8', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12, fontSize: 15, color: '#333', backgroundColor: '#fff' },
  readOnlyInput: { backgroundColor: '#f5f5f5' },
  readOnlyText: { color: '#666', fontSize: 15 },
  textArea: { height: 80, textAlignVertical: 'top' },
  switchContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  switchLabel: { fontSize: 14, fontWeight: '500', color: '#333' },
  switchSubtext: { fontSize: 12, color: '#666', marginTop: 2 },
  progressContainer: { marginVertical: 20, paddingHorizontal: 4 },
  progressBar: { height: 6, backgroundColor: '#e1e4e8', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#0066cc' },
  progressText: { fontSize: 12, color: '#666', marginTop: 8, textAlign: 'right' },
  footer: { padding: 16, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: '#e1e4e8' },
  submitButton: { backgroundColor: '#0066cc', borderRadius: 8, paddingVertical: 14, alignItems: 'center' },
  disabledButton: { backgroundColor: '#a8a8a8' },
  submitButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  qrScannerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20 },
  qrScannerText: { fontSize: 16, color: 'white', textAlign: 'center', marginBottom: 20 },
  qrScannerCloseButton: { padding: 10, backgroundColor: '#0066cc', borderRadius: 8, alignItems: 'center' },
  qrScannerCloseButtonText: { color: 'white', fontSize: 16 },
  didInputContainer: { flexDirection: 'row', alignItems: 'center' },
  scanButton: {
    marginLeft: 10,
    padding: 10,
    backgroundColor: '#e1e4e8',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
});