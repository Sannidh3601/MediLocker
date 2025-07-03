import ConsentService from '@/services/ConsentService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const ConsentRequestScreen = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    patientDID: '',
    purpose: '',
    justification: '',
    urgencyLevel: 'normal',
    expirationHours: '24',
    accessType: 'read',
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.patientDID || !formData.purpose || !formData.justification) {
      Alert.alert('Missing Information', 'Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);

      // Get requester DID and organization from storage
      const userData = await AsyncStorage.getItem('userData');
      if (!userData) {
        Alert.alert('Error', 'User data not found. Please log in again.');
        return;
      }

      const parsedUserData = JSON.parse(userData);
      const requesterDID = parsedUserData.did;
      const org = parsedUserData.organization || 'Org1';

      const requestData = {
        requesterDID,
        patientDID: formData.patientDID,
        accessType: formData.accessType,
        purpose: formData.purpose,
        justification: formData.justification,
        urgencyLevel: formData.urgencyLevel,
        expirationHours: formData.expirationHours,
        org
      };

      const response = await ConsentService.requestEHRAccess(requestData);

      Alert.alert(
        'Request Submitted',
        'Your request for access has been sent to the patient.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Error submitting consent request:', error);
      Alert.alert('Error', 'Failed to submit request. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
  
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
      </View>
      <Text style={styles.title}>Request Patient Record Access</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Patient DID *</Text>
        <TextInput
          style={styles.input}
          value={formData.patientDID}
          onChangeText={(text) => handleChange('patientDID', text)}
          placeholder="Enter patient's DID"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Access Type</Text>
        <View style={styles.radioGroup}>
          {['read', 'write', 'full'].map(type => (
            <TouchableOpacity
              key={type}
              style={[
                styles.radioButton,
                formData.accessType === type && styles.radioButtonSelected
              ]}
              onPress={() => handleChange('accessType', type)}
            >
              <Text style={[
                styles.radioText,
                formData.accessType === type && styles.radioTextSelected
              ]}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Purpose *</Text>
        <TextInput
          style={styles.input}
          value={formData.purpose}
          onChangeText={(text) => handleChange('purpose', text)}
          placeholder="Reason for accessing records"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Justification *</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          value={formData.justification}
          onChangeText={(text) => handleChange('justification', text)}
          placeholder="Detailed explanation for access need"
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Urgency Level</Text>
        <View style={styles.radioGroup}>
          {['normal', 'urgent', 'emergency'].map(level => (
            <TouchableOpacity
              key={level}
              style={[
                styles.radioButton,
                formData.urgencyLevel === level && styles.radioButtonSelected
              ]}
              onPress={() => handleChange('urgencyLevel', level)}
            >
              <Text style={[
                styles.radioText,
                formData.urgencyLevel === level && styles.radioTextSelected
              ]}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Access Duration (hours)</Text>
        <TextInput
          style={styles.input}
          value={formData.expirationHours}
          onChangeText={(text) => handleChange('expirationHours', text)}
          placeholder="24"
          keyboardType="numeric"
        />
      </View>

      <TouchableOpacity
        style={styles.submitButton}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Submit Request</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f9f9f9',
  },
  title: {
    paddingTop: 25,
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  formGroup: {
    marginBottom: 20,
  },
  // Add these to your existing styles
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingTop: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f2f2f2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 22,
    color: '#333',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
    color: '#444',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  textarea: {
    height: 100,
    textAlignVertical: 'top',
  },
  radioGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  radioButton: {
    backgroundColor: '#eee',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 6,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  radioButtonSelected: {
    backgroundColor: '#007bff',
  },
  radioText: {
    color: '#555',
    fontWeight: '500',
  },
  radioTextSelected: {
    color: '#fff',
  },
  submitButton: {
    backgroundColor: '#007bff',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ConsentRequestScreen;