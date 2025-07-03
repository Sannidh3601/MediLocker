import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, SafeAreaView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

export default function Settings() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [cloudBackupEnabled, setCloudBackupEnabled] = useState(false);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => {/* Add logout logic here */} }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.settingRow}>
          <Feather name="bell" size={20} color="#0066cc" style={styles.icon} />
          <Text style={styles.settingLabel}>Enable Notifications</Text>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            thumbColor={notificationsEnabled ? "#0066cc" : "#f4f3f4"}
            trackColor={{ false: "#d9d9d9", true: "#b3d9ff" }}
          />
        </View>
        <View style={styles.settingRow}>
          <Feather name="cloud" size={20} color="#0066cc" style={styles.icon} />
          <Text style={styles.settingLabel}>Cloud Backup</Text>
          <Switch
            value={cloudBackupEnabled}
            onValueChange={setCloudBackupEnabled}
            thumbColor={cloudBackupEnabled ? "#0066cc" : "#f4f3f4"}
            trackColor={{ false: "#d9d9d9", true: "#b3d9ff" }}
          />
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Feather name="log-out" size={18} color="#fff" style={styles.icon} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#0066cc', marginBottom: 24, alignSelf: 'center' },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  settingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  icon: { marginRight: 12 },
  settingLabel: { flex: 1, fontSize: 16, color: '#333' },
  logoutButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ff3b30', padding: 12, borderRadius: 8, marginTop: 8 },
  logoutText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
});