import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ExportData() {
  const handleExport = () => {
    Alert.alert(
      'Export Started',
      'Your data export has started. You will receive an email or download link when it is ready.'
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Export My Data</Text>
      <Text style={styles.subtitle}>
        You can export your health records and documents securely.
      </Text>
      <View style={styles.exportBox}>
        <Feather name="download" size={48} color="#0066cc" style={{ marginBottom: 16 }} />
        <Text style={styles.exportText}>
          Tap the button below to export all your Medilocker data.
        </Text>
        <TouchableOpacity style={styles.exportButton} onPress={handleExport}>
          <Text style={styles.exportButtonText}>Export Data</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.note}>
        Note: Exported data will be sent to your registered email or made available for download.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, 
    paddingTop:20,
    fontWeight: 'bold', color: '#0066cc', marginTop: 24, marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#333', marginBottom: 24, textAlign: 'center' },
  exportBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 24,
    width: '100%',
  },
  exportText: { fontSize: 16, color: '#333', marginBottom: 24, textAlign: 'center' },
  exportButton: {
    backgroundColor: '#0066cc',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  exportButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  note: { fontSize: 13, color: '#888', marginTop: 16, textAlign: 'center' },
});