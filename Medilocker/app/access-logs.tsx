import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Searchbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Types for audit logs
interface AuditLog {
  log_id: string;
  timestamp: string;
  accessed_by: string;
  action: string;
  reason: string;
  details?: string;
  record_type?: string;
  status?: 'authorized' | 'unauthorized';
}

// Sample audit logs data
const auditLogs: AuditLog[] = [
  {
    log_id: "audit-001",
    timestamp: "2025-05-20T10:20:00Z",
    accessed_by: "Doctor#102",
    action: "view",
    reason: "Emergency care access",
    record_type: "Medical History",
    status: "authorized"
  },
  {
    log_id: "audit-002",
    timestamp: "2025-05-21T09:00:00Z",
    accessed_by: "Patient Portal",
    action: "download",
    reason: "Personal record review",
    record_type: "Lab Reports",
    status: "authorized"
  },
  {
    log_id: "audit-003",
    timestamp: "2025-05-22T14:30:00Z",
    accessed_by: "Specialist#456",
    action: "view",
    reason: "Consultation",
    record_type: "Prescription History",
    status: "authorized"
  },
  {
    log_id: "audit-004",
    timestamp: "2025-05-23T11:15:00Z",
    accessed_by: "Insurance#789",
    action: "view",
    reason: "Claim processing",
    record_type: "Billing Information",
    status: "authorized"
  },
  {
    log_id: "audit-005",
    timestamp: "2025-05-24T16:45:00Z",
    accessed_by: "Unknown IP: 203.0.113.45",
    action: "attempt",
    reason: "Failed login attempt",
    record_type: "Account Access",
    status: "unauthorized"
  },
  {
    log_id: "audit-006",
    timestamp: "2025-05-25T08:30:00Z",
    accessed_by: "Hospital Admin#322",
    action: "update",
    reason: "Record correction",
    record_type: "Personal Information",
    status: "authorized"
  },
  {
    log_id: "audit-007",
    timestamp: "2025-05-26T13:20:00Z",
    accessed_by: "Doctor#102",
    action: "view",
    reason: "Follow-up appointment",
    record_type: "Previous Treatment Plans",
    status: "authorized"
  },
  {
    log_id: "audit-008",
    timestamp: "2025-05-27T10:10:00Z",
    accessed_by: "Pharmacy#556",
    action: "view",
    reason: "Medication verification",
    record_type: "Prescription History",
    status: "authorized"
  }
];

const AccessLogsScreen = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  useEffect(() => {
    // Simulate loading logs from an API
    const loadLogs = async () => {
      try {
        // In a real app, this would be an API call
        setTimeout(() => {
          setLogs(auditLogs);
          setFilteredLogs(auditLogs);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error("Error loading access logs:", error);
        setLoading(false);
        Alert.alert("Error", "Failed to load access logs");
      }
    };

    loadLogs();
  }, []);

  useEffect(() => {
    filterLogs();
  }, [searchQuery, selectedFilter, logs]);

  const filterLogs = () => {
    let result = [...logs];
    
    // Apply search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(log => 
        log.accessed_by.toLowerCase().includes(query) ||
        log.action.toLowerCase().includes(query) ||
        log.reason.toLowerCase().includes(query) ||
        (log.record_type && log.record_type.toLowerCase().includes(query))
      );
    }
    
    // Apply category filter
    if (selectedFilter) {
      if (selectedFilter === 'authorized' || selectedFilter === 'unauthorized') {
        result = result.filter(log => log.status === selectedFilter);
      } else {
        result = result.filter(log => log.action === selectedFilter);
      }
    }
    
    setFilteredLogs(result);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleFilterSelect = (filter: string) => {
    setSelectedFilter(selectedFilter === filter ? null : filter);
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'view':
        return 'eye';
      case 'download':
        return 'download';
      case 'update':
        return 'pencil';
      case 'attempt':
        return 'shield-alert';
      default:
        return 'information';
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'view':
        return '#2196f3';
      case 'download':
        return '#4caf50';
      case 'update':
        return '#ff9800';
      case 'attempt':
        return '#f44336';
      default:
        return '#757575';
    }
  };

  const getStatusColor = (status?: string) => {
    return status === 'unauthorized' ? '#f44336' : '#4caf50';
  };

  const renderFilterChip = (label: string, value: string) => {
    const isSelected = selectedFilter === value;
    
    return (
      <TouchableOpacity
        style={[
          styles.filterChip,
          isSelected && { backgroundColor: '#007bff' }
        ]}
        onPress={() => handleFilterSelect(value)}
      >
        <Text
          style={[
            styles.filterChipText,
            isSelected && { color: '#fff' }
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderLogItem = ({ item }: { item: AuditLog }) => {
    return (
      <View style={styles.logItem}>
        <View style={styles.logHeader}>
          <View style={styles.logMetadata}>
            <View style={[styles.actionBadge, { backgroundColor: getActionColor(item.action) }]}>
              <Icon name={getActionIcon(item.action)} size={16} color="#fff" />
            </View>
            <View>
              <Text style={styles.logTitle}>{item.accessed_by}</Text>
              <Text style={styles.logTimestamp}>{formatDate(item.timestamp)}</Text>
            </View>
          </View>
          
          {item.status && (
            <View 
              style={[
                styles.statusIndicator, 
                { backgroundColor: getStatusColor(item.status) }
              ]}
            >
              <Text style={styles.statusText}>
                {item.status === 'authorized' ? 'Authorized' : 'Unauthorized'}
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.logDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Action:</Text>
            <Text style={styles.detailValue}>
              {item.action.charAt(0).toUpperCase() + item.action.slice(1)}
            </Text>
          </View>
          
          {item.record_type && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Record:</Text>
              <Text style={styles.detailValue}>{item.record_type}</Text>
            </View>
          )}
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Reason:</Text>
            <Text style={styles.detailValue}>{item.reason}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Icon name="arrow-left" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Access Logs</Text>
      </View>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search logs"
          onChangeText={handleSearch}
          value={searchQuery}
          style={styles.searchBar}
          iconColor="#007bff"
        />
      </View>
      
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {renderFilterChip('All Access', 'view')}
          {renderFilterChip('Downloads', 'download')}
          {renderFilterChip('Updates', 'update')}
          {renderFilterChip('Attempts', 'attempt')}
          {renderFilterChip('Authorized', 'authorized')}
          {renderFilterChip('Unauthorized', 'unauthorized')}
        </ScrollView>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statCount}>{logs.length}</Text>
          <Text style={styles.statLabel}>Total Logs</Text>
        </View>
        <View style={[styles.statItem, styles.statDivider]}>
          <Text style={styles.statCount}>
            {logs.filter(log => log.status === 'authorized').length}
          </Text>
          <Text style={styles.statLabel}>Authorized</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statCount}>
            {logs.filter(log => log.status === 'unauthorized').length}
          </Text>
          <Text style={styles.statLabel}>Unauthorized</Text>
        </View>
      </View>

      {filteredLogs.length === 0 ? (
        <View style={styles.emptyState}>
          <Image
            source={require('../assets/images/empty-logs.png')}
            style={styles.emptyStateImage}
            resizeMode="contain"
          />
          <Text style={styles.emptyStateTitle}>No Logs Found</Text>
          <Text style={styles.emptyStateText}>
            No access logs match your current search criteria.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredLogs}
          renderItem={renderLogItem}
          keyExtractor={(item) => item.log_id}
          contentContainerStyle={styles.logsList}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingTop: 50, // Adjusted top padding to move content down
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333333',
    marginLeft: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchBar: {
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    elevation: 0,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    height: 46,
  },
  filtersContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555555',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 8,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#e0e0e0',
  },
  statCount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyStateImage: {
    width: 120,
    height: 120,
    marginBottom: 16,
    opacity: 0.7,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
  logsList: {
    padding: 16,
  },
  logItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  logMetadata: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
  logTimestamp: {
    fontSize: 13,
    color: '#666666',
    marginTop: 2,
  },
  statusIndicator: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  logDetails: {
    padding: 16,
    backgroundColor: '#f9f9f9',
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  detailLabel: {
    width: 60,
    fontSize: 14,
    fontWeight: '500',
    color: '#555555',
  },
  detailValue: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
  },
});

export default AccessLogsScreen;