import ConsentService from '@/services/ConsentService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format } from 'date-fns';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface AccessLog {
  logID: string;
  accessorDID: string;
  accessorName: string;
  accessorOrg: string;
  dataAccessed: string;
  accessType: string;
  accessedAt: string;
}

const AccessLogsScreen = () => {
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<AccessLog[]>([]);

  useEffect(() => {
    const loadUserAndLogs = async () => {
      try {
        const userData = await AsyncStorage.getItem('userData');
        if (userData) {
          const parsedUserData = JSON.parse(userData);
          
          if (parsedUserData.did) {
            const accessLogs = await ConsentService.getAccessLogs(parsedUserData.did);
            setLogs(accessLogs);
          }
        }
      } catch (error) {
        console.error('Error loading access logs:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserAndLogs();
  }, []);

  const getAccessTypeIcon = (accessType: string) => {
    switch (accessType.toLowerCase()) {
      case 'read':
        return <Icon name="eye" size={20} color="#2196F3" />;
      case 'write':
        return <Icon name="pencil" size={20} color="#FF9800" />;
      case 'full':
        return <Icon name="key" size={20} color="#F44336" />;
      default:
        return <Icon name="help-circle" size={20} color="#9E9E9E" />;
    }
  };

  const renderLogItem = ({ item }: { item: AccessLog }) => {
    return (
      <View style={styles.logCard}>
        <View style={styles.logHeader}>
          {getAccessTypeIcon(item.accessType)}
          <Text style={styles.accessType}>{item.accessType.toUpperCase()}</Text>
          <Text style={styles.accessTime}>
            {format(new Date(item.accessedAt), 'MMM dd, HH:mm')}
          </Text>
        </View>
        
        <Text style={styles.accessorName}>{item.accessorName}</Text>
        <Text style={styles.orgName}>{item.accessorOrg}</Text>
        
        <Text style={styles.dataLabel}>Data Accessed:</Text>
        <Text style={styles.dataAccessed}>{item.dataAccessed}</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Access Logs</Text>
      
      {logs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="shield-check" size={60} color="#ccc" />
          <Text style={styles.emptyText}>No access logs found</Text>
        </View>
      ) : (
        <FlatList
          data={logs}
          renderItem={renderLogItem}
          keyExtractor={(item) => item.logID}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f9f9f9',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  listContainer: {
    paddingBottom: 20,
  },
  logCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  accessType: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#555',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  accessTime: {
    marginLeft: 'auto',
    fontSize: 12,
    color: '#666',
  },
  accessorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  orgName: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  dataLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
    marginTop: 4,
  },
  dataAccessed: {
    fontSize: 13,
    color: '#333',
    backgroundColor: '#f5f5f5',
    padding: 6,
    borderRadius: 4,
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  }
});

export default AccessLogsScreen;