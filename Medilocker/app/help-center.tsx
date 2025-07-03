import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Linking, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HelpCenter() {
  const openEmail = () => {
    Linking.openURL('mailto:neelamanagaraj99@gmail.com?subject=Support%20Request');
  };

  const openFAQ = () => {
    // Replace with your FAQ URL if available
    Linking.openURL('https://medilocker.nagarajneelam.me/help-center');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Help Center</Text>
        <Text style={styles.subtitle}>How can we help you?</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          <TouchableOpacity style={styles.menuItem} onPress={openFAQ}>
            <Feather name="book-open" size={20} color="#0066cc" style={styles.menuIcon} />
            <Text style={styles.menuText}>View FAQs</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Support</Text>
          <TouchableOpacity style={styles.menuItem} onPress={openEmail}>
            <Feather name="mail" size={20} color="#0066cc" style={styles.menuIcon} />
            <Text style={styles.menuText}>Email support@Medilocker.com</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Version</Text>
          <Text style={styles.version}>v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  content: { padding: 24, alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#0066cc', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#333', marginBottom: 24 },
  section: { width: '100%', marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  menuIcon: { marginRight: 12 },
  menuText: { fontSize: 16, color: '#0066cc' },
  version: { fontSize: 14, color: '#888', marginTop: 4 },
});