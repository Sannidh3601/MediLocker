import { Feather, FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

// EHR types based on your EHR structure
type EHR = {
  clinical_data: {
    vitals: {
      BP?: string;
      Temperature?: string;
      [key: string]: string | undefined;
    };
    medications: { drug: string; dosage: string }[];
    allergies: string[];
    immunizations: { vaccine: string; date: string }[];
    procedures: { procedure: string; date: string }[];
  };
};

export default function HealthDataScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [ehr, setEhr] = useState<EHR | null>(null);
  const [activeTab, setActiveTab] = useState('vitals');

  useEffect(() => {
    fetchEHR();
  }, []);

  const fetchEHR = async () => {
    setIsLoading(true);
    try {
      // Try to get EHR from AsyncStorage
      const ehrData = await AsyncStorage.getItem('ehrData');
      if (ehrData) {
        setEhr(JSON.parse(ehrData));
      } else {
        setEhr(null);
      }
    } catch (error) {
      console.error("Error fetching EHR:", error);
      setEhr(null);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchEHR();
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Vitals Tab
  const renderVitalsTab = () => {
    const vitals = ehr?.clinical_data?.vitals || {};
    return (
      <View style={styles.tabContent}>
        <View style={styles.sectionHeader}>
          <FontAwesome5 name="heartbeat" size={22} color="#0066cc" />
          <Text style={styles.sectionTitle}>Vital Signs</Text>
        </View>
        <View style={styles.vitalsGrid}>
          {vitals.BP && (
            <View style={styles.vitalCard}>
              <FontAwesome5 name="heart" size={24} color="#ff4757" style={styles.vitalIcon} />
              <Text style={styles.vitalLabel}>Blood Pressure</Text>
              <Text style={styles.vitalValue}>{vitals.BP}</Text>
              <Text style={styles.vitalUnit}>mmHg</Text>
            </View>
          )}
          {vitals.Temperature && (
            <View style={styles.vitalCard}>
              <FontAwesome5 name="thermometer" size={24} color="#ff6b81" style={styles.vitalIcon} />
              <Text style={styles.vitalLabel}>Temperature</Text>
              <Text style={styles.vitalValue}>{vitals.Temperature.replace(/[^\d.]/g, '')}</Text>
              <Text style={styles.vitalUnit}>°F</Text>
            </View>
          )}
          {Object.entries(vitals).map(([key, value]) => {
            if (key === "BP" || key === "Temperature") return null;
            return (
              <View key={key} style={styles.vitalCard}>
                <MaterialCommunityIcons name="chart-bar" size={24} color="#1e90ff" style={styles.vitalIcon} />
                <Text style={styles.vitalLabel}>{key}</Text>
                <Text style={styles.vitalValue}>{value}</Text>
                <Text style={styles.vitalUnit}></Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  // Medications Tab
  const renderMedicationsTab = () => {
    const meds = ehr?.clinical_data?.medications || [];
    return (
      <View style={styles.tabContent}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="pill" size={22} color="#0066cc" />
          <Text style={styles.sectionTitle}>Medications</Text>
        </View>
        {meds.length > 0 ? (
          <View style={styles.listContainer}>
            {meds.map((med, idx) => (
              <View key={idx} style={styles.listItem}>
                <MaterialCommunityIcons name="pill" size={22} color="#0066cc" style={styles.listIcon} />
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{med.drug}</Text>
                  <Text style={styles.listItemSubtitle}>Dosage: {med.dosage}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyStateText}>No medications recorded</Text>
        )}
      </View>
    );
  };

  // Allergies Tab
  const renderAllergiesTab = () => {
    const allergies = ehr?.clinical_data?.allergies || [];
    return (
      <View style={styles.tabContent}>
        <View style={styles.sectionHeader}>
          <FontAwesome5 name="allergies" size={22} color="#0066cc" />
          <Text style={styles.sectionTitle}>Allergies</Text>
        </View>
        {allergies.length > 0 ? (
          <View style={styles.allergiesContainer}>
            {allergies.map((allergy, idx) => (
              <View key={idx} style={styles.allergyTag}>
                <MaterialCommunityIcons name="alert-circle" size={16} color="#ff6348" />
                <Text style={styles.allergyText}>{allergy}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyStateText}>No allergies recorded</Text>
        )}
      </View>
    );
  };

  // Immunizations Tab
  const renderImmunizationsTab = () => {
    const immunizations = ehr?.clinical_data?.immunizations || [];
    return (
      <View style={styles.tabContent}>
        <View style={styles.sectionHeader}>
          <FontAwesome5 name="syringe" size={22} color="#0066cc" />
          <Text style={styles.sectionTitle}>Immunizations</Text>
        </View>
        {immunizations.length > 0 ? (
          <View style={styles.listContainer}>
            {immunizations.map((imm, idx) => (
              <View key={idx} style={styles.listItem}>
                <FontAwesome5 name="shield-virus" size={18} color="#0066cc" style={styles.listIcon} />
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{imm.vaccine}</Text>
                  <Text style={styles.listItemSubtitle}>Date: {formatDate(imm.date)}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyStateText}>No immunizations recorded</Text>
        )}
      </View>
    );
  };

  // Procedures Tab
  const renderProceduresTab = () => {
    const procedures = ehr?.clinical_data?.procedures || [];
    return (
      <View style={styles.tabContent}>
        <View style={styles.sectionHeader}>
          <FontAwesome5 name="hospital" size={22} color="#0066cc" />
          <Text style={styles.sectionTitle}>Procedures</Text>
        </View>
        {procedures.length > 0 ? (
          <View style={styles.listContainer}>
            {procedures.map((proc, idx) => (
              <View style={styles.listContainer}>
                {procedures.map((proc, idx) => (
                  <View key={idx} style={styles.listItem}>
                    <Ionicons name="medical" size={22} color="#0066cc" style={styles.listIcon} />
                    <View style={styles.listItemContent}>
                      <Text style={styles.listItemTitle}>{proc.procedure}</Text>
                      <Text style={styles.listItemSubtitle}>Date: {formatDate(proc.date)}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyStateText}>No procedures recorded</Text>
        )}
      </View>
    );
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'vitals':
        return renderVitalsTab();
      case 'medications':
        return renderMedicationsTab();
      case 'allergies':
        return renderAllergiesTab();
      case 'immunizations':
        return renderImmunizationsTab();
      case 'procedures':
        return renderProceduresTab();
      default:
        return renderVitalsTab();
    }
  };

  const renderTab = (tab: string, icon: React.ReactNode, label: string) => (
    <TouchableOpacity
      key={tab}
      style={[
        styles.tabPill,
        activeTab === tab && styles.activeTabPill
      ]}
      onPress={() => setActiveTab(tab)}
      activeOpacity={0.8}
    >
      {icon}
      <Text style={[
        styles.tabPillText,
        activeTab === tab && styles.activeTabPillText
      ]}>{label}</Text>
    </TouchableOpacity>
  );
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Health Records</Text>
        <View style={styles.headerAction} />
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0066cc" />
          <Text style={styles.loadingText}>Loading health data...</Text>
        </View>
      ) : ehr ? (
        <>
          <View style={styles.tabsBar}>
            {renderTab('vitals', <FontAwesome5 name="heartbeat" size={16} color={activeTab === 'vitals' ? "#fff" : "#0066cc"} />, 'Vitals')}
            {renderTab('medications', <MaterialCommunityIcons name="pill" size={16} color={activeTab === 'medications' ? "#fff" : "#0066cc"} />, 'Medications')}
            {renderTab('allergies', <FontAwesome5 name="allergies" size={16} color={activeTab === 'allergies' ? "#fff" : "#0066cc"} />, 'Allergies')}
            {renderTab('immunizations', <FontAwesome5 name="syringe" size={16} color={activeTab === 'immunizations' ? "#fff" : "#0066cc"} />, 'Immunizations')}
            {renderTab('procedures', <FontAwesome5 name="hospital" size={16} color={activeTab === 'procedures' ? "#fff" : "#0066cc"} />, 'Procedures')}
          </View>
          <ScrollView
            style={styles.contentContainer}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            {renderActiveTabContent()}
          </ScrollView>
        </>
      ) : (
        <View style={styles.errorContainer}>
          <Image
            source={require('../assets/images/no-data.png')}
            style={styles.errorImage}
            resizeMode="contain"
          />
          <Text style={styles.errorTitle}>No Health Data Found</Text>
          <Text style={styles.errorMessage}>
            We couldn't find any health records. Start by adding your vitals or medical information.
          </Text>
          <TouchableOpacity
            style={styles.errorButton}
            onPress={fetchEHR}
          >
            <Text style={styles.errorButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e4e8',
    paddingTop: 50,
  },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  headerAction: { width: 24 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#666' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorImage: { width: 150, height: 150, marginBottom: 20 },
  errorTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 10 },
  errorMessage: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 20 },
  errorButton: { backgroundColor: '#0066cc', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  errorButtonText: { color: 'white', fontWeight: '600' },
  tabsContent: { paddingHorizontal: 10 },
  activeTabIndicator: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, backgroundColor: '#0066cc', borderTopLeftRadius: 2, borderTopRightRadius: 2 },
  contentContainer: { flex: 1 },
  tabContent: { padding: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginLeft: 10, flex: 1 },
  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
  vitalCard: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 15, marginRight: 15, width: '44%', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2, alignItems: 'center' },
  vitalIcon: { marginBottom: 8 },
  vitalLabel: { fontSize: 12, color: '#666', marginBottom: 5 },
  vitalValue: { fontSize: 24, fontWeight: '600', color: '#333' },
  vitalUnit: { fontSize: 12, color: '#999', marginTop: 2 },
  listContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 10,
    paddingHorizontal: 0,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    width: '100%',
  },
  listIcon: { marginRight: 15 },
  listItemContent: { flex: 1 },
  listItemTitle: { fontSize: 16, fontWeight: '500', color: '#333' },
  listItemSubtitle: { fontSize: 14, color: '#666', marginTop: 3 },
  emptyStateText: { color: '#999', fontSize: 16, marginTop: 10 },
  allergiesContainer: {
    flexDirection: 'column',
    flexWrap: 'wrap',
    marginBottom: 15,
    gap: 8,
  },
  allergyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#ff6348',
    width: '100%',
  },
  allergyText: { color: '#ff6348', marginLeft: 6, fontWeight: '500' },
  tabsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#eaf3fa',
    borderRadius: 30,
    marginHorizontal: 12,
    marginTop: 16,
    marginBottom: 8,
    padding: 4,
    elevation: 2,
  },
  tabPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginHorizontal: 3,
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  activeTabPill: {
    backgroundColor: '#0066cc',
    shadowColor: '#0066cc',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  tabPillText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#0066cc',
    fontWeight: '500',
  },
  activeTabPillText: {
    color: '#fff',
    fontWeight: '700',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e4e8',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    flexDirection: 'row',
    position: 'relative',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#0066cc',
    backgroundColor: 'rgba(0, 102, 204, 0.05)',
  },
  tabText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#666',
  },
  activeTabText: {
    color: '#0066cc',
    fontWeight: '600',
  },

});