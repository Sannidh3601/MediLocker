import { AntDesign, Feather, FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

// Types
interface CareTeamMember {
  name: string;
  role: string;
  contact?: string;
  profileImageUrl?: string;
}

interface CarePlan {
  encounter_id: string;
  type: string;
  date: string;
  goal: string;
  planned_activities: string[];
  timeline: string;
  care_team: CareTeamMember[];
  discharge_instructions?: string;
  medications?: {
    name: string;
    dosage: string;
    frequency: string;
  }[];
  follow_up_date?: string;
  follow_up_with?: string;
  status?: 'active' | 'completed' | 'draft';
}

export default function EncounterDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  
  const [isLoading, setIsLoading] = useState(false);
  const [carePlan, setCarePlan] = useState<CarePlan>({
    encounter_id: "enc-2024-001",
    type: "Outpatient",
    date: "2024-04-15",
    goal: "Manage Hypertension",
    planned_activities: ["Take BP daily", "Walk 30 mins", "Low sodium diet", "Medication compliance"],
    timeline: "3 months",
    care_team: [
      {
        name: "Dr. Sharma",
        role: "Cardiologist",
        contact: "+91 9876543210",
        profileImageUrl: "https://randomuser.me/api/portraits/men/32.jpg"
      },
      {
        name: "Nurse Patel",
        role: "Primary Care Nurse",
        contact: "+91 8765432109",
        profileImageUrl: "https://randomuser.me/api/portraits/women/67.jpg"
      }
    ],
    discharge_instructions: "Monitor blood pressure daily and maintain a log. Contact clinic if systolic BP exceeds 160 mmHg or diastolic exceeds 100 mmHg. Continue with prescribed medications.",
    medications: [
      {
        name: "Lisinopril",
        dosage: "10mg",
        frequency: "Once daily"
      },
      {
        name: "Amlodipine",
        dosage: "5mg",
        frequency: "Once daily"
      }
    ],
    follow_up_date: "2024-07-15",
    follow_up_with: "Dr. Sharma",
    status: "active"
  });
  
  // State for modals
  const [showAddActivityModal, setShowAddActivityModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [newActivity, setNewActivity] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [newTeamMember, setNewTeamMember] = useState<CareTeamMember>({
    name: '',
    role: '',
    contact: ''
  });
  
  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      return format(parseISO(dateString), 'MMMM d, yyyy');
    } catch (error) {
      return dateString;
    }
  };
  
  // Add a new planned activity
  const addActivity = () => {
    if (!newActivity.trim()) {
      Alert.alert("Error", "Please enter an activity");
      return;
    }
    
    const updatedPlan = {
      ...carePlan,
      planned_activities: [...carePlan.planned_activities, newActivity.trim()]
    };
    
    setCarePlan(updatedPlan);
    setNewActivity('');
    setShowAddActivityModal(false);
  };
  
  // Add a new care team member
  const addTeamMember = () => {
    if (!newTeamMember.name.trim() || !newTeamMember.role.trim()) {
      Alert.alert("Error", "Please enter name and role for the team member");
      return;
    }
    
    const updatedPlan = {
      ...carePlan,
      care_team: [...carePlan.care_team, newTeamMember]
    };
    
    setCarePlan(updatedPlan);
    setNewTeamMember({
      name: '',
      role: '',
      contact: ''
    });
    setShowAddMemberModal(false);
  };
  
  // Share care plan
  const sharePlan = () => {
    Alert.alert(
      "Share Care Plan",
      "Choose how you would like to share this care plan",
      [
        {
          text: "Email",
          onPress: () => console.log("Email sharing not implemented in this demo")
        },
        {
          text: "WhatsApp",
          onPress: () => console.log("WhatsApp sharing not implemented in this demo")
        },
        {
          text: "Generate PDF",
          onPress: () => console.log("PDF generation not implemented in this demo")
        },
        {
          text: "Cancel",
          style: "cancel"
        }
      ]
    );
  };
  
  // Add a note to the care plan
  const addNote = () => {
    if (!noteContent.trim()) {
      setShowNoteModal(false);
      return;
    }
    
    // In a real app, this would call an API to add a note
    Alert.alert(
      "Note Added",
      "Your note has been added to this care plan record.",
      [{ text: "OK", onPress: () => setShowNoteModal(false) }]
    );
    
    setNoteContent('');
  };
  
  // Handle completion of care plan
  const completePlan = () => {
    Alert.alert(
      "Complete Care Plan",
      "Are you sure you want to mark this care plan as completed?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Complete",
          onPress: () => {
            setCarePlan({
              ...carePlan,
              status: "completed"
            });
            Alert.alert("Success", "Care plan has been marked as completed");
          }
        }
      ]
    );
  };
  
  // Get status badge style based on status
  const getStatusStyle = () => {
    switch(carePlan.status) {
      case 'active':
        return styles.statusActive;
      case 'completed':
        return styles.statusCompleted;
      case 'draft':
        return styles.statusDraft;
      default:
        return styles.statusActive;
    }
  };
  
  // Get status label based on status
  const getStatusLabel = () => {
    switch(carePlan.status) {
      case 'active':
        return 'Active';
      case 'completed':
        return 'Completed';
      case 'draft':
        return 'Draft';
      default:
        return 'Active';
    }
  };

  // Render the activity item
  const renderActivityItem = (activity: string, index: number) => (
    <View key={index} style={styles.activityItem}>
      <View style={styles.activityIconContainer}>
        <AntDesign name="checkcircle" size={16} color="#4CAF50" />
      </View>
      <Text style={styles.activityText}>{activity}</Text>
    </View>
  );
  
  // Render the care team member item
  const renderCareTeamMember = (member: CareTeamMember, index: number) => (
    <View key={index} style={styles.teamMemberItem}>
      <View style={styles.teamMemberAvatar}>
        {member.profileImageUrl ? (
          <Image 
            source={{ uri: member.profileImageUrl }} 
            style={styles.teamMemberImage}
          />
        ) : (
          <Text style={styles.avatarText}>
            {member.name.substring(0, 2).toUpperCase()}
          </Text>
        )}
      </View>
      <View style={styles.teamMemberInfo}>
        <Text style={styles.teamMemberName}>{member.name}</Text>
        <Text style={styles.teamMemberRole}>{member.role}</Text>
        {member.contact && (
          <Text style={styles.teamMemberContact}>{member.contact}</Text>
        )}
      </View>
      <TouchableOpacity style={styles.contactButton}>
        <Feather name="phone" size={18} color="#0066cc" />
      </TouchableOpacity>
    </View>
  );
  
  // Render the medication item
  const renderMedicationItem = (medication: {name: string, dosage: string, frequency: string}, index: number) => (
    <View key={index} style={styles.medicationItem}>
      <View style={styles.medicationIconContainer}>
        <MaterialCommunityIcons name="pill" size={18} color="#FF9800" />
      </View>
      <View style={styles.medicationInfo}>
        <Text style={styles.medicationName}>{medication.name}</Text>
        <Text style={styles.medicationDosage}>
          {medication.dosage} - {medication.frequency}
        </Text>
      </View>
    </View>
  );
  
  // Render add activity modal
  const renderAddActivityModal = () => (
    <Modal
      visible={showAddActivityModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowAddActivityModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Activity</Text>
            <TouchableOpacity 
              onPress={() => setShowAddActivityModal(false)}
              style={styles.modalCloseButton}
            >
              <Feather name="x" size={22} color="#333" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.modalLabel}>Planned Activity</Text>
          <TextInput
            style={styles.modalInput}
            value={newActivity}
            onChangeText={setNewActivity}
            placeholder="Enter a new planned activity"
            multiline
          />
          
          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setShowAddActivityModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton]}
              onPress={addActivity}
            >
              <Text style={styles.saveButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
  
  // Render add team member modal
  const renderAddTeamMemberModal = () => (
    <Modal
      visible={showAddMemberModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowAddMemberModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Team Member</Text>
            <TouchableOpacity 
              onPress={() => setShowAddMemberModal(false)}
              style={styles.modalCloseButton}
            >
              <Feather name="x" size={22} color="#333" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.modalLabel}>Name</Text>
          <TextInput
            style={styles.modalInput}
            value={newTeamMember.name}
            onChangeText={(text) => setNewTeamMember({...newTeamMember, name: text})}
            placeholder="Enter provider's name"
          />
          
          <Text style={styles.modalLabel}>Role</Text>
          <TextInput
            style={styles.modalInput}
            value={newTeamMember.role}
            onChangeText={(text) => setNewTeamMember({...newTeamMember, role: text})}
            placeholder="Enter provider's role"
          />
          
          <Text style={styles.modalLabel}>Contact (Optional)</Text>
          <TextInput
            style={styles.modalInput}
            value={newTeamMember.contact}
            onChangeText={(text) => setNewTeamMember({...newTeamMember, contact: text})}
            placeholder="Enter contact information"
            keyboardType="phone-pad"
          />
          
          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setShowAddMemberModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton]}
              onPress={addTeamMember}
            >
              <Text style={styles.saveButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
  
  // Render add note modal
  const renderAddNoteModal = () => (
    <Modal
      visible={showNoteModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowNoteModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Note</Text>
            <TouchableOpacity 
              onPress={() => setShowNoteModal(false)}
              style={styles.modalCloseButton}
            >
              <Feather name="x" size={22} color="#333" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.modalLabel}>Note Content</Text>
          <TextInput
            style={[styles.modalInput, styles.multilineInput]}
            value={noteContent}
            onChangeText={setNoteContent}
            placeholder="Enter your notes about this care plan"
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />
          
          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setShowNoteModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton]}
              onPress={addNote}
            >
              <Text style={styles.saveButtonText}>Add Note</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Care Plan Details</Text>
        <TouchableOpacity style={styles.headerButton} onPress={sharePlan}>
          <Feather name="share-2" size={22} color="#0066cc" />
        </TouchableOpacity>
      </View>
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0066cc" />
          <Text style={styles.loadingText}>Loading care plan details...</Text>
        </View>
      ) : (
        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Encounter Summary Card */}
          <View style={styles.card}>
            <View style={styles.encounterHeader}>
              <View>
                <Text style={styles.encounterType}>{carePlan.type} Encounter</Text>
                <Text style={styles.encounterId}>ID: {carePlan.encounter_id}</Text>
              </View>
              <View style={[styles.statusBadge, getStatusStyle()]}>
                <Text style={styles.statusText}>{getStatusLabel()}</Text>
              </View>
            </View>
            
            <View style={styles.encounterInfo}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Date:</Text>
                <Text style={styles.infoValue}>{formatDate(carePlan.date)}</Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Goal:</Text>
                <Text style={styles.infoValue}>{carePlan.goal}</Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Timeline:</Text>
                <Text style={styles.infoValue}>{carePlan.timeline}</Text>
              </View>
              
              {carePlan.follow_up_date && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Follow-up:</Text>
                  <Text style={styles.infoValue}>
                    {formatDate(carePlan.follow_up_date)} with {carePlan.follow_up_with}
                  </Text>
                </View>
              )}
            </View>
          </View>
          
          {/* Planned Activities Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <FontAwesome5 name="clipboard-list" size={18} color="#0066cc" />
                <Text style={styles.sectionTitle}>Planned Activities</Text>
              </View>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => setShowAddActivityModal(true)}
              >
                <Text style={styles.addButtonLabel}>Add</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.sectionContent}>
              {carePlan.planned_activities.length > 0 ? (
                carePlan.planned_activities.map((activity, index) => 
                  renderActivityItem(activity, index)
                )
              ) : (
                <Text style={styles.emptyText}>No activities planned</Text>
              )}
            </View>
          </View>
          
          {/* Medications Section */}
          {carePlan.medications && carePlan.medications.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleContainer}>
                  <MaterialCommunityIcons name="pill" size={18} color="#0066cc" />
                  <Text style={styles.sectionTitle}>Medications</Text>
                </View>
              </View>
              
              <View style={styles.sectionContent}>
                {carePlan.medications.map((medication, index) => 
                  renderMedicationItem(medication, index)
                )}
              </View>
            </View>
          )}
          
          {/* Care Team Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <FontAwesome5 name="user-md" size={18} color="#0066cc" />
                <Text style={styles.sectionTitle}>Care Team</Text>
              </View>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => setShowAddMemberModal(true)}
              >
                <Text style={styles.addButtonLabel}>Add</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.sectionContent}>
              {carePlan.care_team.length > 0 ? (
                carePlan.care_team.map((member, index) => 
                  renderCareTeamMember(member, index)
                )
              ) : (
                <Text style={styles.emptyText}>No care team members assigned</Text>
              )}
            </View>
          </View>
          
          {/* Instructions Section */}
          {carePlan.discharge_instructions && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleContainer}>
                  <Feather name="file-text" size={18} color="#0066cc" />
                  <Text style={styles.sectionTitle}>Instructions</Text>
                </View>
              </View>
              
              <View style={styles.sectionContent}>
                <View style={styles.instructionsContainer}>
                  <Text style={styles.instructionsText}>
                    {carePlan.discharge_instructions}
                  </Text>
                </View>
              </View>
            </View>
          )}
          
          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => setShowNoteModal(true)}
            >
              <Feather name="edit-3" size={18} color="#0066cc" />
              <Text style={styles.actionButtonText}>Add Note</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('./edit-care-plan')}
            >
              <Feather name="edit" size={18} color="#0066cc" />
              <Text style={styles.actionButtonText}>Edit Plan</Text>
            </TouchableOpacity>
            
            {carePlan.status !== 'completed' && (
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={completePlan}
              >
                <Feather name="check-circle" size={18} color="#4CAF50" />
                <Text style={[styles.actionButtonText, { color: '#4CAF50' }]}>Complete</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      )}
      
      {renderAddActivityModal()}
      {renderAddTeamMemberModal()}
      {renderAddNoteModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e4e8',
    paddingTop: 50, // Adjust for status bar
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  headerButton: {
    padding: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  encounterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  encounterType: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  encounterId: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 50,
  },
  statusActive: {
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
  },
  statusCompleted: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  statusDraft: {
    backgroundColor: 'rgba(150, 150, 150, 0.1)',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#0066cc',
  },
  encounterInfo: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoLabel: {
    width: 80,
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  addButton: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(0, 102, 204, 0.1)',
    borderRadius: 4,
  },
  addButtonLabel: {
    color: '#0066cc',
    fontSize: 13,
    fontWeight: '500',
  },
  sectionContent: {
    // No specific styling needed, just a container
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  activityIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  teamMemberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  teamMemberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0066cc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  avatarText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  teamMemberImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  teamMemberInfo: {
    flex: 1,
  },
  teamMemberName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  teamMemberRole: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  teamMemberContact: {
    fontSize: 13,
    color: '#0066cc',
    marginTop: 2,
  },
  contactButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 102, 204, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  medicationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  medicationIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 152, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  medicationInfo: {
    flex: 1,
  },
  medicationName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  medicationDosage: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  instructionsContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
  },
  instructionsText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
  },
  emptyText: {
    fontSize: 15,
    color: '#888',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  actionButton: {
    alignItems: 'center',
    padding: 10,
  },
  actionButtonText: {
    color: '#0066cc',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 6,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 30,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e4e8',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalCloseButton: {
    padding: 5,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#e1e4e8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 20,
    backgroundColor: '#f9f9f9',
  },
  multilineInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    marginRight: 8,
    backgroundColor: '#f0f0f0',
  },
  saveButton: {
    marginLeft: 8,
    backgroundColor: '#0066cc',
  },
  cancelButtonText: {
    color: '#555',
    fontSize: 15,
    fontWeight: '500',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '500',
  },
});