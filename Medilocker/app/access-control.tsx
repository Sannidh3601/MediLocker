import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, SafeAreaView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

export default function AccessControl() {
  const [shareWithProviders, setShareWithProviders] = useState(false);
  const [shareWithFamily, setShareWithFamily] = useState(false);

  const handleManageConsents = () => {
    Alert.alert(
      'Manage Consents',
      'Here you can view and manage all your data sharing consents. (Feature coming soon!)'
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
      </View>
      <Text style={styles.title}>Access Control</Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Sharing</Text>
        <View style={styles.row}>
          <Feather name="user-check" size={20} color="#0066cc" style={styles.icon} />
          <Text style={styles.label}>Share with Healthcare Providers</Text>
          <Switch
            value={shareWithProviders}
            onValueChange={setShareWithProviders}
            thumbColor={shareWithProviders ? "#0066cc" : "#f4f3f4"}
            trackColor={{ false: "#d9d9d9", true: "#b3d9ff" }}
          />
        </View>
        <View style={styles.row}>
          <Feather name="users" size={20} color="#0066cc" style={styles.icon} />
          <Text style={styles.label}>Share with Family</Text>
          <Switch
            value={shareWithFamily}
            onValueChange={setShareWithFamily}
            thumbColor={shareWithFamily ? "#0066cc" : "#f4f3f4"}
            trackColor={{ false: "#d9d9d9", true: "#b3d9ff" }}
          />
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Consents</Text>
        <TouchableOpacity style={styles.button} onPress={handleManageConsents}>
          <Feather name="file-text" size={18} color="#fff" style={styles.buttonIcon} />
          <Text style={styles.buttonText}>Manage Consents</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  container: { flex: 1, backgroundColor: '#f5f7fa', padding: 24 },
  title: { fontSize: 24, paddingTop: 20, fontWeight: 'bold', color: '#0066cc', marginBottom: 24, alignSelf: 'center' },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  icon: { marginRight: 12 },
  label: { flex: 1, fontSize: 16, color: '#333' },
  button: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0066cc', padding: 12, borderRadius: 8, marginTop: 8 },
  buttonIcon: { marginRight: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});