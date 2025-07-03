import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Types for family member health history
interface HealthCondition {
  id: string;
  name: string;
  diagnosisAge?: number;
  notes?: string;
  severity: 'mild' | 'moderate' | 'severe';
}

interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  age?: number;
  deceased?: boolean;
  deceasedAge?: number;
  deceasedCause?: string;
  conditions: HealthCondition[];
  notes?: string;
}

// Sample data - in a real app, you would fetch this from your API
const sampleFamilyHistory: FamilyMember[] = [
  {
    id: '1',
    name: 'John Smith',
    relationship: 'Father',
    age: 68,
    conditions: [
      {
        id: '1-1',
        name: 'Type 2 Diabetes',
        diagnosisAge: 45,
        severity: 'moderate',
        notes: 'Managed with medication and diet'
      },
      {
        id: '1-2',
        name: 'Hypertension',
        diagnosisAge: 50,
        severity: 'mild',
        notes: 'Well controlled with medication'
      }
    ],
    notes: 'Regular check-ups every 6 months'
  },
  {
    id: '2',
    name: 'Mary Smith',
    relationship: 'Mother',
    age: 65,
    conditions: [
      {
        id: '2-1',
        name: 'Osteoarthritis',
        diagnosisAge: 60,
        severity: 'moderate',
        notes: 'Affecting knees and hands'
      }
    ]
  },
  {
    id: '3',
    name: 'James Wilson',
    relationship: 'Grandfather',
    deceased: true,
    deceasedAge: 72,
    deceasedCause: 'Heart Attack',
    conditions: [
      {
        id: '3-1',
        name: 'Coronary Artery Disease',
        diagnosisAge: 65,
        severity: 'severe',
        notes: 'Required bypass surgery at age 67'
      },
      {
        id: '3-2',
        name: 'High Cholesterol',
        diagnosisAge: 55,
        severity: 'moderate'
      }
    ]
  }
];

// Common health conditions for picker
const commonHealthConditions = [
  'Select a condition',
  'Type 1 Diabetes',
  'Type 2 Diabetes',
  'Hypertension',
  'Heart Disease',
  'Stroke',
  'Cancer',
  'Asthma',
  'COPD',
  'Arthritis',
  'Alzheimer\'s Disease',
  'Depression',
  'Anxiety Disorder',
  'Kidney Disease',
  'Liver Disease',
  'Thyroid Disorder',
  'Osteoporosis',
  'Migraine',
  'Multiple Sclerosis',
  'Parkinson\'s Disease',
  'Other'
];

// Relationship options
const relationshipOptions = [
  'Select a relationship',
  'Mother',
  'Father',
  'Sister',
  'Brother',
  'Daughter',
  'Son',
  'Grandmother (Maternal)',
  'Grandfather (Maternal)',
  'Grandmother (Paternal)',
  'Grandfather (Paternal)',
  'Aunt',
  'Uncle',
  'Cousin',
  'Other'
];

const FamilyHistoryScreen = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [conditionModalVisible, setConditionModalVisible] = useState(false);
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  
  const [newMember, setNewMember] = useState<Partial<FamilyMember>>({
    name: '',
    relationship: '',
    age: undefined,
    deceased: false,
    conditions: []
  });
  
  const [newCondition, setNewCondition] = useState<Partial<HealthCondition>>({
    name: '',
    diagnosisAge: undefined,
    severity: 'moderate',
    notes: ''
  });

  const [editMode, setEditMode] = useState(false);
  const [selectedMemberForCondition, setSelectedMemberForCondition] = useState<FamilyMember | null>(null);

  useEffect(() => {
    const fetchFamilyHistory = async () => {
      try {
        // In a real app, fetch data from API or AsyncStorage
        // For now, use sample data
        setTimeout(() => {
          setFamilyMembers(sampleFamilyHistory);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching family history:', error);
        setLoading(false);
      }
    };

    fetchFamilyHistory();
  }, []);

  const handleAddMember = () => {
    if (!newMember.name || !newMember.relationship || newMember.relationship === 'Select a relationship') {
      Alert.alert('Missing Information', 'Please enter name and relationship');
      return;
    }

    const memberToAdd: FamilyMember = {
      id: Date.now().toString(),
      name: newMember.name || '',
      relationship: newMember.relationship || '',
      age: newMember.age,
      deceased: newMember.deceased || false,
      deceasedAge: newMember.deceasedAge,
      deceasedCause: newMember.deceasedCause,
      conditions: [],
      notes: newMember.notes
    };

    setFamilyMembers([...familyMembers, memberToAdd]);
    setModalVisible(false);
    setNewMember({
      name: '',
      relationship: '',
      age: undefined,
      deceased: false,
      conditions: []
    });
  };

  const handleEditMember = () => {
    if (!selectedMember) return;

    const updatedMembers = familyMembers.map(member => 
      member.id === selectedMember.id ? selectedMember : member
    );

    setFamilyMembers(updatedMembers);
    setModalVisible(false);
    setSelectedMember(null);
    setEditMode(false);
  };

  const handleDeleteMember = (id: string) => {
    Alert.alert(
      'Confirm Deletion',
      'Are you sure you want to delete this family member?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            const updatedMembers = familyMembers.filter(member => member.id !== id);
            setFamilyMembers(updatedMembers);
          } 
        }
      ]
    );
  };

  const handleAddCondition = () => {
    if (!selectedMemberForCondition) return;
    if (!newCondition.name || newCondition.name === 'Select a condition') {
      Alert.alert('Missing Information', 'Please select a health condition');
      return;
    }

    const conditionToAdd: HealthCondition = {
      id: Date.now().toString(),
      name: newCondition.name || '',
      diagnosisAge: newCondition.diagnosisAge,
      severity: newCondition.severity || 'moderate',
      notes: newCondition.notes
    };

    const updatedMember = {
      ...selectedMemberForCondition,
      conditions: [...selectedMemberForCondition.conditions, conditionToAdd]
    };

    const updatedMembers = familyMembers.map(member => 
      member.id === selectedMemberForCondition.id ? updatedMember : member
    );

    setFamilyMembers(updatedMembers);
    setConditionModalVisible(false);
    setNewCondition({
      name: '',
      diagnosisAge: undefined,
      severity: 'moderate',
      notes: ''
    });
  };

  const handleDeleteCondition = (memberId: string, conditionId: string) => {
    const member = familyMembers.find(m => m.id === memberId);
    if (!member) return;

    const updatedConditions = member.conditions.filter(c => c.id !== conditionId);
    const updatedMember = { ...member, conditions: updatedConditions };
    const updatedMembers = familyMembers.map(m => 
      m.id === memberId ? updatedMember : m
    );

    setFamilyMembers(updatedMembers);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'mild': return '#4caf50';
      case 'moderate': return '#ff9800';
      case 'severe': return '#f44336';
      default: return '#757575';
    }
  };

  const renderMemberItem = ({ item }: { item: FamilyMember }) => {
    return (
      <View style={styles.memberCard}>
        <View style={styles.memberHeader}>
          <View>
            <Text style={styles.memberName}>{item.name}</Text>
            <Text style={styles.memberRelationship}>{item.relationship}</Text>
          </View>
          <View style={styles.memberActions}>
            <TouchableOpacity 
              style={styles.iconButton}
              onPress={() => {
                setSelectedMember(item);
                setEditMode(true);
                setModalVisible(true);
              }}
            >
              <Icon name="pencil" size={20} color="#007bff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.iconButton}
              onPress={() => handleDeleteMember(item.id)}
            >
              <Icon name="delete" size={20} color="#dc3545" />
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.memberDetails}>
          {item.deceased ? (
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>Deceased at age {item.deceasedAge}</Text>
            </View>
          ) : (
            <Text style={styles.memberAge}>Age: {item.age || 'Unknown'}</Text>
          )}
          
          {item.deceasedCause && (
            <Text style={styles.deceasedCause}>Cause: {item.deceasedCause}</Text>
          )}
        </View>
        
        <View style={styles.divider} />
        
        <Text style={styles.sectionTitle}>Health Conditions</Text>
        
        {item.conditions.length === 0 ? (
          <Text style={styles.noConditions}>No health conditions recorded</Text>
        ) : (
          <View style={styles.conditionsList}>
            {item.conditions.map(condition => (
              <View key={condition.id} style={styles.conditionItem}>
                <View style={styles.conditionHeader}>
                  <View style={styles.conditionNameContainer}>
                    <View 
                      style={[
                        styles.severityIndicator, 
                        { backgroundColor: getSeverityColor(condition.severity) }
                      ]} 
                    />
                    <Text style={styles.conditionName}>{condition.name}</Text>
                  </View>
                  <TouchableOpacity 
                    style={styles.deleteCondition}
                    onPress={() => handleDeleteCondition(item.id, condition.id)}
                  >
                    <Icon name="close" size={16} color="#777" />
                  </TouchableOpacity>
                </View>
                
                {condition.diagnosisAge && (
                  <Text style={styles.diagnosisAge}>
                    Diagnosed at age {condition.diagnosisAge}
                  </Text>
                )}
                
                {condition.notes && (
                  <Text style={styles.conditionNotes}>{condition.notes}</Text>
                )}
              </View>
            ))}
          </View>
        )}
        
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {
            setSelectedMemberForCondition(item);
            setConditionModalVisible(true);
          }}
        >
          <Icon name="plus" size={16} color="#fff" />
          <Text style={styles.addButtonText}>Add Health Condition</Text>
        </TouchableOpacity>
        
        {item.notes && (
          <>
            <View style={styles.divider} />
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.memberNotes}>{item.notes}</Text>
          </>
        )}
      </View>
    );
  };

  const renderAddMemberModal = () => {
    return (
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setModalVisible(false);
          setSelectedMember(null);
          setEditMode(false);
        }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editMode ? 'Edit Family Member' : 'Add Family Member'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  setSelectedMember(null);
                  setEditMode(false);
                }}
              >
                <Icon name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalScrollView}>
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter name"
                  value={editMode && selectedMember ? selectedMember.name : newMember.name}
                  onChangeText={(text) => {
                    if (editMode && selectedMember) {
                      setSelectedMember({...selectedMember, name: text});
                    } else {
                      setNewMember({...newMember, name: text});
                    }
                  }}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Relationship</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={editMode && selectedMember ? selectedMember.relationship : newMember.relationship}
                    onValueChange={(itemValue) => {
                      if (editMode && selectedMember) {
                        setSelectedMember({...selectedMember, relationship: itemValue});
                      } else {
                        setNewMember({...newMember, relationship: itemValue});
                      }
                    }}
                    style={styles.picker}
                  >
                    {relationshipOptions.map((relationship, index) => (
                      <Picker.Item 
                        key={index} 
                        label={relationship} 
                        value={relationship === 'Select a relationship' ? '' : relationship} 
                      />
                    ))}
                  </Picker>
                </View>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Age</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter age"
                  keyboardType="numeric"
                  value={
                    editMode && selectedMember && selectedMember.age 
                      ? selectedMember.age.toString() 
                      : newMember.age?.toString() || ''
                  }
                  onChangeText={(text) => {
                    const age = text ? parseInt(text, 10) : undefined;
                    if (editMode && selectedMember) {
                      setSelectedMember({...selectedMember, age});
                    } else {
                      setNewMember({...newMember, age});
                    }
                  }}
                />
              </View>
              
              <View style={styles.formGroup}>
                <View style={styles.checkboxContainer}>
                  <Text style={styles.inputLabel}>Deceased?</Text>
                  <TouchableOpacity
                    style={styles.checkbox}
                    onPress={() => {
                      if (editMode && selectedMember) {
                        setSelectedMember({
                          ...selectedMember, 
                          deceased: !selectedMember.deceased
                        });
                      } else {
                        setNewMember({
                          ...newMember, 
                          deceased: !newMember.deceased
                        });
                      }
                    }}
                  >
                    {((editMode && selectedMember && selectedMember.deceased) || 
                      (!editMode && newMember.deceased)) && (
                      <Icon name="check" size={18} color="#007bff" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>
              
              {((editMode && selectedMember && selectedMember.deceased) || 
                (!editMode && newMember.deceased)) && (
                <>
                  <View style={styles.formGroup}>
                    <Text style={styles.inputLabel}>Age at Death</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Enter age at death"
                      keyboardType="numeric"
                      value={
                        editMode && selectedMember && selectedMember.deceasedAge 
                          ? selectedMember.deceasedAge.toString() 
                          : newMember.deceasedAge?.toString() || ''
                      }
                      onChangeText={(text) => {
                        const deceasedAge = text ? parseInt(text, 10) : undefined;
                        if (editMode && selectedMember) {
                          setSelectedMember({...selectedMember, deceasedAge});
                        } else {
                          setNewMember({...newMember, deceasedAge});
                        }
                      }}
                    />
                  </View>
                  
                  <View style={styles.formGroup}>
                    <Text style={styles.inputLabel}>Cause of Death</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Enter cause of death"
                      value={
                        editMode && selectedMember 
                          ? selectedMember.deceasedCause || '' 
                          : newMember.deceasedCause || ''
                      }
                      onChangeText={(text) => {
                        if (editMode && selectedMember) {
                          setSelectedMember({...selectedMember, deceasedCause: text});
                        } else {
                          setNewMember({...newMember, deceasedCause: text});
                        }
                      }}
                    />
                  </View>
                </>
              )}
              
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Additional Notes</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Enter additional notes"
                  multiline
                  value={
                    editMode && selectedMember 
                      ? selectedMember.notes || '' 
                      : newMember.notes || ''
                  }
                  onChangeText={(text) => {
                    if (editMode && selectedMember) {
                      setSelectedMember({...selectedMember, notes: text});
                    } else {
                      setNewMember({...newMember, notes: text});
                    }
                  }}
                />
              </View>
            </ScrollView>
            
            <TouchableOpacity
              style={styles.submitButton}
              onPress={editMode ? handleEditMember : handleAddMember}
            >
              <Text style={styles.submitButtonText}>
                {editMode ? 'Update' : 'Add'} Family Member
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderAddConditionModal = () => {
    return (
      <Modal
        visible={conditionModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setConditionModalVisible(false);
          setNewCondition({
            name: '',
            diagnosisAge: undefined,
            severity: 'moderate',
            notes: ''
          });
        }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Health Condition</Text>
              <TouchableOpacity
                onPress={() => {
                  setConditionModalVisible(false);
                  setNewCondition({
                    name: '',
                    diagnosisAge: undefined,
                    severity: 'moderate',
                    notes: ''
                  });
                }}
              >
                <Icon name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalScrollView}>
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Health Condition</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={newCondition.name || ''}
                    onValueChange={(itemValue) => {
                      setNewCondition({...newCondition, name: itemValue});
                    }}
                    style={styles.picker}
                  >
                    {commonHealthConditions.map((condition, index) => (
                      <Picker.Item 
                        key={index} 
                        label={condition} 
                        value={condition === 'Select a condition' ? '' : condition} 
                      />
                    ))}
                  </Picker>
                </View>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Age at Diagnosis</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter age at diagnosis"
                  keyboardType="numeric"
                  value={newCondition.diagnosisAge?.toString() || ''}
                  onChangeText={(text) => {
                    const diagnosisAge = text ? parseInt(text, 10) : undefined;
                    setNewCondition({...newCondition, diagnosisAge});
                  }}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Severity</Text>
                <View style={styles.severityContainer}>
                  {['mild', 'moderate', 'severe'].map((severity) => (
                    <TouchableOpacity
                      key={severity}
                      style={[
                        styles.severityOption,
                        newCondition.severity === severity && 
                          { backgroundColor: getSeverityColor(severity) }
                      ]}
                      onPress={() => {
                        setNewCondition({
                          ...newCondition, 
                          severity: severity as 'mild' | 'moderate' | 'severe'
                        });
                      }}
                    >
                      <Text 
                        style={[
                          styles.severityText,
                          newCondition.severity === severity && styles.activeSeverityText
                        ]}
                      >
                        {severity.charAt(0).toUpperCase() + severity.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.inputLabel}>Notes</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Enter notes about the condition"
                  multiline
                  value={newCondition.notes || ''}
                  onChangeText={(text) => {
                    setNewCondition({...newCondition, notes: text});
                  }}
                />
              </View>
            </ScrollView>
            
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleAddCondition}
            >
              <Text style={styles.submitButtonText}>Add Condition</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
        <Text style={styles.headerTitle}>Family Health History</Text>
      </View>

      <View style={styles.infoCard}>
        <Icon name="information-outline" size={24} color="#007bff" />
        <Text style={styles.infoText}>
          Family health history helps your healthcare providers understand your risk factors and recommend appropriate screenings.
        </Text>
      </View>
      
      {familyMembers.length === 0 ? (
        <View style={styles.emptyState}>
          <Image
            source={require('../assets/images/family.jpg')}
            style={styles.emptyStateImage}
            resizeMode="contain"
          />
          <Text style={styles.emptyStateTitle}>No Family History Yet</Text>
          <Text style={styles.emptyStateText}>
            Add your family members and their health conditions to help your healthcare provider understand your health risks.
          </Text>
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => setModalVisible(true)}
          >
            <Icon name="account-plus" size={20} color="#fff" />
            <Text style={styles.primaryButtonText}>Add Family Member</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={familyMembers}
            renderItem={renderMemberItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
          />
          
          <TouchableOpacity
            style={styles.fab}
            onPress={() => setModalVisible(true)}
          >
            <Icon name="plus" size={24} color="#fff" />
          </TouchableOpacity>
        </>
      )}
      
      {renderAddMemberModal()}
      {renderAddConditionModal()}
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 16,
  },
  backButton: {
    padding: 4,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e7f5ff',
    borderRadius: 8,
    padding: 16,
    margin: 16,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyStateImage: {
    width: 150,
    height: 150,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007bff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80, // Extra space at the bottom for FAB
  },
  memberCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  memberName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  memberRelationship: {
    fontSize: 14,
    color: '#666',
  },
  memberActions: {
    flexDirection: 'row',
  },
  iconButton: {
    padding: 8,
    marginLeft: 8,
  },
  memberDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  memberAge: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    backgroundColor: '#6c757d',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  deceasedCause: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  noConditions: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 16,
  },
  conditionsList: {
    marginBottom: 16,
  },
  conditionItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  conditionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  conditionNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  severityIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  conditionName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  deleteCondition: {
    padding: 4,
  },
  diagnosisAge: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  conditionNotes: {
    fontSize: 14,
    color: '#333',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007bff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '500',
    marginLeft: 6,
  },
  memberNotes: {
    fontSize: 14,
    color: '#333',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007bff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalContent: {
    backgroundColor: '#fff',
    width: '100%',
    maxHeight: '90%',
    borderRadius: 12,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalScrollView: {
    maxHeight: 500,
  },
  formGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
  },
  severityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  severityOption: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  severityText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  activeSeverityText: {
    color: '#fff',
  },
  submitButton: {
    backgroundColor: '#007bff',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default FamilyHistoryScreen;