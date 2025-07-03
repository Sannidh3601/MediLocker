import ConsentService from '@/services/ConsentService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface Permission {
  permissionID: string;
  requesterDID: string;
  requesterName: string;
  requesterOrg: string;
  accessType: string;
  grantedAt: string;
  expiresAt: string;
  purpose: string;
}

const ConsentManageScreen = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [userDID, setUserDID] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    const loadUserAndPermissions = async () => {
      try {
        const userData = await AsyncStorage.getItem('userData');
        if (userData) {
          const parsedUserData = JSON.parse(userData);
          setUserDID(parsedUserData.did);
          
          if (parsedUserData.did) {
            const userPermissions = await ConsentService.getPatientAccessPermissions(parsedUserData.did);
            setPermissions(userPermissions);
          }
        }
      } catch (error) {
        console.error('Error loading permissions:', error);
        Alert.alert('Error', 'Failed to load permission data');
      } finally {
        setLoading(false);
      }
    };

    loadUserAndPermissions();
  }, []);

  const handleRevoke = async (permissionID: string) => {
    try {
      setLoading(true);
      await ConsentService.revokeEHRAccess(permissionID);
      
      // Update local state
      setPermissions(permissions.filter(perm => perm.permissionID !== permissionID));
      
      Alert.alert('Success', 'Access permission has been revoked');
    } catch (error) {
      console.error('Error revoking access:', error);
      Alert.alert('Error', 'Failed to revoke access. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isPermissionActive = (permission: Permission) => {
    return new Date(permission.expiresAt) > new Date();
  };

  const filteredPermissions = permissions.filter(permission => {
    const isActive = isPermissionActive(permission);
    return activeTab === 'active' ? isActive : !isActive;
  });

  const renderPermissionItem = ({ item }: { item: Permission }) => {
    const isActive = isPermissionActive(item);
    
    return (
      <View style={styles.permissionCard}>
        <View style={styles.permissionHeader}>
          <Text style={styles.requesterName}>{item.requesterName}</Text>
          <View style={[
            styles.statusIndicator, 
            isActive ? styles.activeIndicator : styles.expiredIndicator
          ]} />
        </View>
        
        <Text style={styles.orgName}>{item.requesterOrg}</Text>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Access Type:</Text>
          <Text style={styles.detailValue}>{item.accessType}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Purpose:</Text>
          <Text style={styles.detailValue}>{item.purpose}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Granted:</Text>
          <Text style={styles.detailValue}>
            {format(new Date(item.grantedAt), 'MMM dd, yyyy HH:mm')}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Expires:</Text>
          <Text style={styles.detailValue}>
            {format(new Date(item.expiresAt), 'MMM dd, yyyy HH:mm')}
          </Text>
        </View>
        
        {isActive && (
          <TouchableOpacity 
            style={styles.revokeButton}
            onPress={() => handleRevoke(item.permissionID)}
          >
            <Icon name="close-circle-outline" size={16} color="#fff" style={styles.buttonIcon} />
            <Text style={styles.revokeButtonText}>Revoke Access</Text>
          </TouchableOpacity>
        )}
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
      <Text style={styles.title}>Access Permissions</Text>
      
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'active' && styles.activeTab]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.activeTabText]}>Active</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'expired' && styles.activeTab]}
          onPress={() => setActiveTab('expired')}
        >
          <Text style={[styles.tabText, activeTab === 'expired' && styles.activeTabText]}>Expired</Text>
        </TouchableOpacity>
      </View>
      
      {filteredPermissions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="shield-check-outline" size={60} color="#ccc" />
          <Text style={styles.emptyText}>
            No {activeTab} permissions found
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredPermissions}
          renderItem={renderPermissionItem}
          keyExtractor={(item) => item.permissionID}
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#eee',
    borderRadius: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#007bff',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },
  listContainer: {
    paddingBottom: 20,
  },
  permissionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  permissionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  requesterName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  orgName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  activeIndicator: {
    backgroundColor: '#4CAF50',
  },
  expiredIndicator: {
    backgroundColor: '#9E9E9E',
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  detailLabel: {
    width: 80,
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  detailValue: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  revokeButton: {
    flexDirection: 'row',
    backgroundColor: '#f44336',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  buttonIcon: {
    marginRight: 6,
  },
  revokeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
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
    textAlign: 'center',
  }
});

export default ConsentManageScreen;