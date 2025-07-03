import ConsentService, { ConsentResponse } from '@/services/ConsentService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const ConsentRespondScreen = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<ConsentResponse[]>([]);
  const [userDID, setUserDID] = useState<string | null>(null);

  useEffect(() => {
    const loadUserAndRequests = async () => {
      try {
        const userData = await AsyncStorage.getItem('userData');
        if (userData) {
          const parsedUserData = JSON.parse(userData);
          setUserDID(parsedUserData.did);
          
          if (parsedUserData.did) {
            const accessRequests = await ConsentService.getPatientAccessRequests(parsedUserData.did);
            setRequests(accessRequests);
          }
        }
      } catch (error) {
        console.error('Error loading consent requests:', error);
        Alert.alert('Error', 'Failed to load consent requests');
      } finally {
        setLoading(false);
      }
    };

    loadUserAndRequests();
  }, []);

  const handleResponse = async (requestID: string, approved: boolean, patientDID: string) => {
    try {
      setLoading(true);
      
      // Get user data for org information
      const userData = await AsyncStorage.getItem('userData');
      let org = 'Org1';
      if (userData) {
        const parsedUserData = JSON.parse(userData);
        org = parsedUserData.org || 'Org1';
      }
      
      // Default empty conditions - you could add UI to collect this if needed
      const conditions = '';
      
      await ConsentService.respondToAccessRequest(
        requestID, 
        approved, 
        patientDID,
        conditions, 
        org
      );
      
      // Update the local state
      setRequests(prevRequests => 
        prevRequests.map(req => 
          req.requestID === requestID 
            ? {...req, status: approved ? 'approved' : 'denied'} 
            : req
        )
      );
      
      Alert.alert(
        'Response Submitted',
        `You have ${approved ? 'approved' : 'denied'} the access request.`
      );
    } catch (error) {
      console.error('Error responding to request:', error);
      Alert.alert('Error', 'Failed to submit your response. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderRequestItem = ({ item }: { item: ConsentResponse }) => {
    const isPending = item.status === 'pending';
    
    return (
      <View style={styles.requestCard}>
        <View style={styles.requestHeader}>
          <Text style={styles.requesterName}>{item.requester.name}</Text>
          <Text style={[
            styles.statusBadge, 
            item.status === 'approved' ? styles.approvedBadge : 
            item.status === 'denied' ? styles.deniedBadge :
            styles.pendingBadge
          ]}>
            {item.status.toUpperCase()}
          </Text>
        </View>
        
        <Text style={styles.orgName}>{item.requester.org}</Text>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Purpose:</Text>
          <Text style={styles.detailValue}>{item.details.purpose}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Access Type:</Text>
          <Text style={styles.detailValue}>{item.details.accessType}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Urgency:</Text>
          <Text style={styles.detailValue}>{item.details.urgencyLevel}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Expires After:</Text>
          <Text style={styles.detailValue}>{item.details.expirationHours} hours</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Requested:</Text>
          <Text style={styles.detailValue}>
            {format(new Date(item.details.requestedAt), 'MMM dd, yyyy HH:mm')}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Requester DID:</Text>
          <Text style={styles.detailValue}>{item.requester.did} </Text>
        </View>

        <Text style={styles.justificationLabel}>Justification:</Text>
        <Text style={styles.justificationText}>{item.details.justification}</Text>
        
        {isPending && (
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[styles.actionButton, styles.denyButton]}
              onPress={() => handleResponse(item.requestID, false, item.requester.did)}
            >
              <Text style={styles.actionButtonText}>Deny</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionButton, styles.approveButton]}
              onPress={() => handleResponse(item.requestID, true, item.requester.did)}
            >
              <Text style={styles.actionButtonText}>Approve</Text>
            </TouchableOpacity>
          </View>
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

  if (requests.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.noRequestsText}>No access requests found</Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Access Requests</Text>
      
      <FlatList
        data={requests}
        renderItem={renderRequestItem}
        keyExtractor={(item) => item.requestID}
        contentContainerStyle={styles.listContainer}
      />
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
    paddingTop:25,
  },
  listContainer: {
    paddingBottom: 20,
  },
  requestCard: {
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
  requestHeader: {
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
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 'bold',
    overflow: 'hidden',
  },
  pendingBadge: {
    backgroundColor: '#FFB74D',
    color: '#fff',
  },
  approvedBadge: {
    backgroundColor: '#4CAF50',
    color: '#fff',
  },
  deniedBadge: {
    backgroundColor: '#F44336',
    color: '#fff',
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  detailLabel: {
    width: 100,
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  detailValue: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  justificationLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginTop: 8,
    marginBottom: 4,
  },
  justificationText: {
    fontSize: 14,
    color: '#333',
    backgroundColor: '#f5f5f5',
    padding: 8,
    borderRadius: 6,
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  denyButton: {
    backgroundColor: '#f44336',
  },
  approveButton: {
    backgroundColor: '#4caf50',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  noRequestsText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 6,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  }
});

export default ConsentRespondScreen;