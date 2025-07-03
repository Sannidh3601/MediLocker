import { Feather, FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

// Type definitions
type ImmunizationStatus = 'completed' | 'scheduled' | 'missed' | 'in-progress' | 'unknown';

interface Immunization {
  id?: string;
  vaccine: string;
  date: string;
  code?: string;
  status?: ImmunizationStatus;
  lotNumber?: string;
  administeredBy?: string;
  notes?: string;
  nextDoseDate?: string;
  doseNumber?: number;
  totalDoses?: number;
  manufacturer?: string;
}

// Vaccine status options with colors
const STATUS_CONFIG = {
  'completed': {
    label: 'Completed',
    color: '#4CAF50',
    icon: 'check-circle'
  },
  'scheduled': {
    label: 'Scheduled',
    color: '#2196F3',
    icon: 'calendar'
  },
  'missed': {
    label: 'Missed',
    color: '#FF5722',
    icon: 'alert-circle'
  },
  'in-progress': {
    label: 'In Progress',
    color: '#FFC107',
    icon: 'clock'
  },
  'unknown': {
    label: 'Unknown',
    color: '#9E9E9E',
    icon: 'help-circle'
  }
};

// Common vaccine types for the dropdown
const COMMON_VACCINES = [
  'COVID-19', 
  'Influenza', 
  'Hepatitis A', 
  'Hepatitis B', 
  'MMR', 
  'Tetanus/Tdap', 
  'Polio', 
  'HPV',
  'Pneumococcal',
  'Varicella',
  'BCG',
  'Rotavirus',
  'Meningococcal',
  'Typhoid',
  'Yellow Fever',
  'Japanese Encephalitis',
  'Rabies'
];

export default function ImmunizationsScreen() {
  const router = useRouter();
  
  // State variables
  const [immunizations, setImmunizations] = useState<Immunization[]>([]);
  const [filteredImmunizations, setFilteredImmunizations] = useState<Immunization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<ImmunizationStatus | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'alphabetical'>('newest');
  
  // Add/Edit modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingImmunization, setEditingImmunization] = useState<Immunization | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showNextDatePicker, setShowNextDatePicker] = useState(false);
  const [currentVaccine, setCurrentVaccine] = useState<Immunization>({
    vaccine: '',
    date: new Date().toISOString().split('T')[0],
    status: 'completed'
  });
  
  // Detail view modal state
  const [selectedImmunization, setSelectedImmunization] = useState<Immunization | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  
  // Load immunization data whenever the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadImmunizationData();
    }, [])
  );
  
  // Apply filters and sorting whenever relevant state changes
  useEffect(() => {
    applyFiltersAndSort();
  }, [immunizations, searchQuery, filterStatus, sortOrder]);
  
  // Load immunization data from storage or API
  const loadImmunizationData = async () => {
    setIsLoading(true);
    try {
      // In a real app, you would fetch this from an API
      // For demo, we'll use AsyncStorage with sample data
      let storedData = await AsyncStorage.getItem('immunizationData');
      
      if (!storedData) {
        // Sample data if none exists
        const sampleData: Immunization[] = [
          {
            id: '1',
            vaccine: "Hepatitis B",
            date: "2020-01-01",
            status: "completed",
            administeredBy: "Dr. Sharma",
            lotNumber: "HB20-001",
            manufacturer: "Serum Institute"
          },
          {
            id: '2',
            vaccine: "BCG",
            code: "J07AN01",
            date: "1990-01-10",
            status: "completed",
            administeredBy: "AIIMS Hospital",
            notes: "Given at birth"
          },
          {
            id: '3',
            vaccine: "COVID-19",
            code: "J07BX03",
            date: "2021-06-15",
            status: "completed",
            doseNumber: 1,
            totalDoses: 2,
            manufacturer: "Bharat Biotech",
            lotNumber: "COVAXIN-2021-06-15",
            nextDoseDate: "2021-09-15",
            administeredBy: "District Hospital"
          },
          {
            id: '4',
            vaccine: "COVID-19",
            code: "J07BX03",
            date: "2021-09-20",
            status: "completed",
            doseNumber: 2,
            totalDoses: 2,
            manufacturer: "Bharat Biotech",
            lotNumber: "COVAXIN-2021-09-20",
            administeredBy: "PHC Center"
          },
          {
            id: '5',
            vaccine: "Influenza",
            date: "2023-10-12",
            status: "completed",
            notes: "Annual flu shot",
            administeredBy: "Dr. Patel",
            lotNumber: "FLU-2023-45B"
          },
          {
            id: '6',
            vaccine: "Tetanus/Tdap",
            date: "2022-05-19",
            status: "completed",
            notes: "Booster dose",
            administeredBy: "Dr. Singh",
            lotNumber: "TD-22-5091"
          },
          {
            id: '7',
            vaccine: "COVID-19 (Booster)",
            date: "2022-02-28",
            status: "completed",
            doseNumber: 3,
            totalDoses: 3,
            manufacturer: "Serum Institute",
            lotNumber: "COVISHIELD-B3",
            administeredBy: "Medicare Hospital"
          },
          {
            id: '8',
            vaccine: "HPV",
            date: "2024-03-15",
            status: "scheduled",
            doseNumber: 1,
            totalDoses: 2,
            notes: "Appointment at 10:30 AM"
          }
        ];
        
        await AsyncStorage.setItem('immunizationData', JSON.stringify(sampleData));
        setImmunizations(sampleData);
      } else {
        setImmunizations(JSON.parse(storedData));
      }
    } catch (error) {
      console.error("Error loading immunization data:", error);
      Alert.alert("Error", "Failed to load your immunization records.");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };
  
  // Apply filters and sort to the immunization data
  const applyFiltersAndSort = () => {
    let filtered = [...immunizations];
    
    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(item => item.status === filterStatus);
    }
    
    // Apply search query filter
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item => 
        item.vaccine.toLowerCase().includes(query) || 
        (item.administeredBy && item.administeredBy.toLowerCase().includes(query)) ||
        (item.notes && item.notes.toLowerCase().includes(query))
      );
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      if (sortOrder === 'newest') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else if (sortOrder === 'oldest') {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortOrder === 'alphabetical') {
        return a.vaccine.localeCompare(b.vaccine);
      }
      return 0;
    });
    
    setFilteredImmunizations(filtered);
  };
  
  // Refresh data
  const onRefresh = () => {
    setRefreshing(true);
    loadImmunizationData();
  };
  
  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (e) {
      console.error("Invalid date format:", dateString);
      return dateString;
    }
  };
  
  // Handle date selection
  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setCurrentVaccine({
        ...currentVaccine,
        date: selectedDate.toISOString().split('T')[0]
      });
    }
  };
  
  // Handle next dose date selection
  const onNextDateChange = (event: any, selectedDate?: Date) => {
    setShowNextDatePicker(false);
    if (selectedDate) {
      setCurrentVaccine({
        ...currentVaccine,
        nextDoseDate: selectedDate.toISOString().split('T')[0]
      });
    }
  };
  
  // Save or update immunization
  const saveImmunization = async () => {
    // Validate required fields
    if (!currentVaccine.vaccine.trim()) {
      Alert.alert("Error", "Please enter the vaccine name");
      return;
    }
    
    try {
      let updatedImmunizations: Immunization[];
      
      if (editingImmunization && editingImmunization.id) {
        // Update existing immunization
        updatedImmunizations = immunizations.map(item => 
          item.id === editingImmunization.id ? { ...currentVaccine, id: item.id } : item
        );
      } else {
        // Add new immunization
        const newImmunization: Immunization = {
          ...currentVaccine,
          id: Date.now().toString()
        };
        updatedImmunizations = [...immunizations, newImmunization];
      }
      
      // Save to storage
      await AsyncStorage.setItem('immunizationData', JSON.stringify(updatedImmunizations));
      
      // Update state
      setImmunizations(updatedImmunizations);
      
      // Reset form and close modal
      setCurrentVaccine({
        vaccine: '',
        date: new Date().toISOString().split('T')[0],
        status: 'completed'
      });
      setEditingImmunization(null);
      setShowAddModal(false);
      
      // Show success message
      const message = editingImmunization ? "Immunization updated successfully" : "Immunization added successfully";
      Alert.alert("Success", message);
    } catch (error) {
      console.error("Error saving immunization:", error);
      Alert.alert("Error", "Failed to save immunization record");
    }
  };
  
  // Delete immunization
  const deleteImmunization = async (id: string) => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this immunization record? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const updatedImmunizations = immunizations.filter(item => item.id !== id);
              await AsyncStorage.setItem('immunizationData', JSON.stringify(updatedImmunizations));
              setImmunizations(updatedImmunizations);
              
              // Close detail modal if open
              if (showDetailModal) {
                setShowDetailModal(false);
                setSelectedImmunization(null);
              }
              
              Alert.alert("Success", "Immunization record deleted successfully");
            } catch (error) {
              console.error("Error deleting immunization:", error);
              Alert.alert("Error", "Failed to delete immunization record");
            }
          }
        }
      ]
    );
  };
  
  // Edit immunization
  const editImmunization = (immunization: Immunization) => {
    setEditingImmunization(immunization);
    setCurrentVaccine({ ...immunization });
    setShowAddModal(true);
    
    // Close detail modal if open
    if (showDetailModal) {
      setShowDetailModal(false);
      setSelectedImmunization(null);
    }
  };
  
  // View immunization details
  const viewImmunizationDetails = (immunization: Immunization) => {
    setSelectedImmunization(immunization);
    setShowDetailModal(true);
  };
  
  // Reset filters
  const resetFilters = () => {
    setSearchQuery('');
    setFilterStatus('all');
    setSortOrder('newest');
    setShowFilters(false);
  };
  
  // Render the status badge
  const renderStatusBadge = (status?: ImmunizationStatus) => {
    const config = status && STATUS_CONFIG[status] ? STATUS_CONFIG[status] : STATUS_CONFIG.unknown;
    
    return (
      <View style={[styles.statusBadge, { backgroundColor: `${config.color}20` }]}>
        <Feather name={config.icon as any} size={12} color={config.color} style={styles.statusIcon} />
        <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
      </View>
    );
  };
  
  // Render immunization list item
  const renderImmunizationItem = ({ item }: { item: Immunization }) => (
    <TouchableOpacity 
      style={styles.immunizationItem}
      onPress={() => viewImmunizationDetails(item)}
    >
      <View style={styles.immunizationContent}>
        <View style={styles.immunizationHeader}>
          <Text style={styles.vaccineName}>{item.vaccine}</Text>
          {renderStatusBadge(item.status)}
        </View>
        
        <View style={styles.immunizationDetails}>
          <View style={styles.detailRow}>
            <Feather name="calendar" size={14} color="#666" style={styles.detailIcon} />
            <Text style={styles.detailText}>{formatDate(item.date)}</Text>
          </View>
          
          {item.administeredBy && (
            <View style={styles.detailRow}>
              <Feather name="user" size={14} color="#666" style={styles.detailIcon} />
              <Text style={styles.detailText}>{item.administeredBy}</Text>
            </View>
          )}
          
          {(item.doseNumber && item.totalDoses) && (
            <View style={styles.detailRow}>
              <FontAwesome5 name="syringe" size={14} color="#666" style={styles.detailIcon} />
              <Text style={styles.detailText}>Dose {item.doseNumber} of {item.totalDoses}</Text>
            </View>
          )}
          
          {item.nextDoseDate && (
            <View style={styles.nextDose}>
              <Text style={styles.nextDoseText}>Next dose: {formatDate(item.nextDoseDate)}</Text>
            </View>
          )}
        </View>
      </View>
      <Feather name="chevron-right" size={20} color="#ccc" />
    </TouchableOpacity>
  );
  
  // Render list header with stats
  const renderListHeader = () => {
    const completedCount = immunizations.filter(item => item.status === 'completed').length;
    const scheduledCount = immunizations.filter(item => item.status === 'scheduled').length;
    
    return (
      <View style={styles.listHeader}>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{immunizations.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{completedCount}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{scheduledCount}</Text>
            <Text style={styles.statLabel}>Scheduled</Text>
          </View>
        </View>
        
        <View style={styles.filterBar}>
          <View style={styles.searchContainer}>
            <Feather name="search" size={16} color="#999" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search vaccines..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              clearButtonMode="while-editing"
            />
          </View>
          
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setShowFilters(!showFilters)}
          >
            <Feather name="filter" size={18} color="#0066cc" />
          </TouchableOpacity>
        </View>
        
        {showFilters && (
          <View style={styles.filtersContainer}>
            <Text style={styles.filtersTitle}>Filters & Sort</Text>
            
            <Text style={styles.filterLabel}>Status</Text>
            <View style={styles.filterOptions}>
              <TouchableOpacity
                style={[styles.filterOption, filterStatus === 'all' && styles.filterOptionSelected]}
                onPress={() => setFilterStatus('all')}
              >
                <Text style={[
                  styles.filterOptionText, 
                  filterStatus === 'all' && styles.filterOptionTextSelected
                ]}>All</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.filterOption, filterStatus === 'completed' && styles.filterOptionSelected]}
                onPress={() => setFilterStatus('completed')}
              >
                <Text style={[
                  styles.filterOptionText, 
                  filterStatus === 'completed' && styles.filterOptionTextSelected
                ]}>Completed</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.filterOption, filterStatus === 'scheduled' && styles.filterOptionSelected]}
                onPress={() => setFilterStatus('scheduled')}
              >
                <Text style={[
                  styles.filterOptionText, 
                  filterStatus === 'scheduled' && styles.filterOptionTextSelected
                ]}>Scheduled</Text>
              </TouchableOpacity>
            </View>
            
            <Text style={styles.filterLabel}>Sort By</Text>
            <View style={styles.filterOptions}>
              <TouchableOpacity
                style={[styles.filterOption, sortOrder === 'newest' && styles.filterOptionSelected]}
                onPress={() => setSortOrder('newest')}
              >
                <Text style={[
                  styles.filterOptionText, 
                  sortOrder === 'newest' && styles.filterOptionTextSelected
                ]}>Newest</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.filterOption, sortOrder === 'oldest' && styles.filterOptionSelected]}
                onPress={() => setSortOrder('oldest')}
              >
                <Text style={[
                  styles.filterOptionText, 
                  sortOrder === 'oldest' && styles.filterOptionTextSelected
                ]}>Oldest</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.filterOption, sortOrder === 'alphabetical' && styles.filterOptionSelected]}
                onPress={() => setSortOrder('alphabetical')}
              >
                <Text style={[
                  styles.filterOptionText, 
                  sortOrder === 'alphabetical' && styles.filterOptionTextSelected
                ]}>A-Z</Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity style={styles.resetFiltersButton} onPress={resetFilters}>
              <Text style={styles.resetFiltersText}>Reset Filters</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };
  // Render list empty state
  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Image
        source={require('../assets/images/empty-records.png')}
        style={styles.emptyImage}
        resizeMode="contain"
      />
      <Text style={styles.emptyTitle}>No Immunizations Found</Text>
      <Text style={styles.emptyDescription}>
        {searchQuery || filterStatus !== 'all' 
          ? "Try changing your filters or search terms"
          : "Start adding your immunization records to keep track of your vaccines"}
      </Text>
      {(searchQuery || filterStatus !== 'all') && (
        <TouchableOpacity style={styles.resetSearchButton} onPress={resetFilters}>
          <Text style={styles.resetSearchText}>Reset Filters</Text>
        </TouchableOpacity>
      )}
    </View>
  );
  
  // Render the add/edit immunization modal
  const renderAddImmunizationModal = () => (
    <Modal
      visible={showAddModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowAddModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingImmunization ? "Edit Immunization" : "Add Immunization"}
            </Text>
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => {
                setShowAddModal(false);
                setEditingImmunization(null);
                setCurrentVaccine({
                  vaccine: '',
                  date: new Date().toISOString().split('T')[0],
                  status: 'completed'
                });
              }}
            >
              <Feather name="x" size={22} color="#333" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalForm}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Vaccine Name*</Text>
              <View style={styles.pickerContainer}>
                {Platform.OS === 'ios' ? (
                  <TouchableOpacity style={styles.pickerButton}>
                    <Picker
                      selectedValue={currentVaccine.vaccine}
                      onValueChange={(value) => setCurrentVaccine({...currentVaccine, vaccine: value})}
                      style={styles.picker}
                    >
                      <Picker.Item label="Select a vaccine..." value="" />
                      {COMMON_VACCINES.map((vaccine) => (
                        <Picker.Item key={vaccine} label={vaccine} value={vaccine} />
                      ))}
                    </Picker>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.androidPickerContainer}>
                    <Picker
                      selectedValue={currentVaccine.vaccine}
                      onValueChange={(value) => setCurrentVaccine({...currentVaccine, vaccine: value})}
                    >
                      <Picker.Item label="Select a vaccine..." value="" />
                      {COMMON_VACCINES.map((vaccine) => (
                        <Picker.Item key={vaccine} label={vaccine} value={vaccine} />
                      ))}
                    </Picker>
                  </View>
                )}
              </View>
              
              {!COMMON_VACCINES.includes(currentVaccine.vaccine) && currentVaccine.vaccine && (
                <TextInput
                  style={styles.input}
                  placeholder="Custom vaccine name"
                  value={currentVaccine.vaccine}
                  onChangeText={(text) => setCurrentVaccine({...currentVaccine, vaccine: text})}
                />
              )}
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Date Administered*</Text>
              <TouchableOpacity 
                style={styles.datePickerButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.datePickerButtonText}>
                  {formatDate(currentVaccine.date)}
                </Text>
                <Feather name="calendar" size={18} color="#666" />
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={new Date(currentVaccine.date)}
                  mode="date"
                  display="default"
                  onChange={onDateChange}
                  maximumDate={new Date()}
                />
              )}
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Status</Text>
              <View style={styles.pickerContainer}>
                {Platform.OS === 'ios' ? (
                  <TouchableOpacity style={styles.pickerButton}>
                    <Picker
                      selectedValue={currentVaccine.status}
                      onValueChange={(value) => setCurrentVaccine({
                        ...currentVaccine, 
                        status: value as ImmunizationStatus
                      })}
                      style={styles.picker}
                    >
                      {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                        <Picker.Item key={key} label={config.label} value={key} color={config.color} />
                      ))}
                    </Picker>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.androidPickerContainer}>
                    <Picker
                      selectedValue={currentVaccine.status}
                      onValueChange={(value) => setCurrentVaccine({
                        ...currentVaccine, 
                        status: value as ImmunizationStatus
                      })}
                    >
                      {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                        <Picker.Item key={key} label={config.label} value={key} />
                      ))}
                    </Picker>
                  </View>
                )}
              </View>
            </View>
            
            <View style={styles.formRow}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.formLabel}>Dose Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Dose #"
                  value={currentVaccine.doseNumber?.toString() || ''}
                  onChangeText={(text) => setCurrentVaccine({
                    ...currentVaccine, 
                    doseNumber: text ? parseInt(text) : undefined
                  })}
                  keyboardType="number-pad"
                />
              </View>
              
              <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.formLabel}>Total Doses</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Total"
                  value={currentVaccine.totalDoses?.toString() || ''}
                  onChangeText={(text) => setCurrentVaccine({
                    ...currentVaccine, 
                    totalDoses: text ? parseInt(text) : undefined
                  })}
                  keyboardType="number-pad"
                />
              </View>
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Lot Number</Text>
              <TextInput
                style={styles.input}
                placeholder="Vaccine lot number"
                value={currentVaccine.lotNumber || ''}
                onChangeText={(text) => setCurrentVaccine({...currentVaccine, lotNumber: text})}
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Administered By</Text>
              <TextInput
                style={styles.input}
                placeholder="Healthcare provider or facility"
                value={currentVaccine.administeredBy || ''}
                onChangeText={(text) => setCurrentVaccine({...currentVaccine, administeredBy: text})}
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Manufacturer</Text>
              <TextInput
                style={styles.input}
                placeholder="Vaccine manufacturer"
                value={currentVaccine.manufacturer || ''}
                onChangeText={(text) => setCurrentVaccine({...currentVaccine, manufacturer: text})}
              />
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Next Dose Date</Text>
              <TouchableOpacity 
                style={styles.datePickerButton}
                onPress={() => setShowNextDatePicker(true)}
              >
                <Text style={styles.datePickerButtonText}>
                  {currentVaccine.nextDoseDate 
                    ? formatDate(currentVaccine.nextDoseDate)
                    : 'Select date (optional)'}
                </Text>
                <Feather name="calendar" size={18} color="#666" />
              </TouchableOpacity>
              {showNextDatePicker && (
                <DateTimePicker
                  value={currentVaccine.nextDoseDate 
                    ? new Date(currentVaccine.nextDoseDate) 
                    : new Date()}
                  mode="date"
                  display="default"
                  onChange={onNextDateChange}
                  minimumDate={new Date()}
                />
              )}
            </View>
            
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Additional notes about this vaccination"
                value={currentVaccine.notes || ''}
                onChangeText={(text) => setCurrentVaccine({...currentVaccine, notes: text})}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </ScrollView>
          
          <View style={styles.modalFooter}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => {
                setShowAddModal(false);
                setEditingImmunization(null);
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton]}
              onPress={saveImmunization}
            >
              <Text style={styles.saveButtonText}>
                {editingImmunization ? "Update" : "Save"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
  
  // Render the immunization details modal
  const renderDetailModal = () => {
    if (!selectedImmunization) return null;
    
    return (
      <Modal
        visible={showDetailModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetailModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Immunization Details</Text>
              <TouchableOpacity 
                style={styles.modalCloseButton}
                onPress={() => {
                  setShowDetailModal(false);
                  setSelectedImmunization(null);
                }}
              >
                <Feather name="x" size={22} color="#333" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.detailModalContent}>
              <View style={styles.detailHeader}>
                <Text style={styles.detailVaccineName}>{selectedImmunization.vaccine}</Text>
                {renderStatusBadge(selectedImmunization.status)}
              </View>
              
              {selectedImmunization.code && (
                <View style={styles.detailInfoRow}>
                  <Text style={styles.detailInfoLabel}>Code:</Text>
                  <Text style={styles.detailInfoValue}>{selectedImmunization.code}</Text>
                </View>
              )}
              
              <View style={styles.detailInfoRow}>
                <Text style={styles.detailInfoLabel}>Date:</Text>
                <Text style={styles.detailInfoValue}>{formatDate(selectedImmunization.date)}</Text>
              </View>
              
              {(selectedImmunization.doseNumber && selectedImmunization.totalDoses) && (
                <View style={styles.detailInfoRow}>
                  <Text style={styles.detailInfoLabel}>Dose:</Text>
                  <Text style={styles.detailInfoValue}>
                    {selectedImmunization.doseNumber} of {selectedImmunization.totalDoses}
                  </Text>
                </View>
              )}
              
              {selectedImmunization.administeredBy && (
                <View style={styles.detailInfoRow}>
                  <Text style={styles.detailInfoLabel}>Administered By:</Text>
                  <Text style={styles.detailInfoValue}>{selectedImmunization.administeredBy}</Text>
                </View>
              )}
              
              {selectedImmunization.manufacturer && (
                <View style={styles.detailInfoRow}>
                  <Text style={styles.detailInfoLabel}>Manufacturer:</Text>
                  <Text style={styles.detailInfoValue}>{selectedImmunization.manufacturer}</Text>
                </View>
              )}
              
              {selectedImmunization.lotNumber && (
                <View style={styles.detailInfoRow}>
                  <Text style={styles.detailInfoLabel}>Lot Number:</Text>
                  <Text style={styles.detailInfoValue}>{selectedImmunization.lotNumber}</Text>
                </View>
              )}
              
              {selectedImmunization.nextDoseDate && (
                <View style={styles.detailInfoRow}>
                  <Text style={styles.detailInfoLabel}>Next Dose:</Text>
                  <Text style={styles.detailInfoValue}>
                    {formatDate(selectedImmunization.nextDoseDate)}
                  </Text>
                </View>
              )}
              
              {selectedImmunization.notes && (
                <View style={styles.notesContainer}>
                  <Text style={styles.notesLabel}>Notes:</Text>
                  <View style={styles.notesBox}>
                    <Text style={styles.notesText}>{selectedImmunization.notes}</Text>
                  </View>
                </View>
              )}
              
              <View style={styles.detailActions}>
                <TouchableOpacity 
                  style={styles.detailActionButton}
                  onPress={() => {
                    setShowDetailModal(false);
                    setTimeout(() => {
                      Alert.alert(
                        "Export Options",
                        "Choose how you want to export this record",
                        [
                          { text: "PDF", onPress: () => console.log("Export as PDF") },
                          { text: "Share", onPress: () => console.log("Share record") },
                          { text: "Cancel", style: "cancel" }
                        ]
                      );
                    }, 300);
                  }}
                >
                  <Feather name="share" size={18} color="#0066cc" />
                  <Text style={styles.detailActionText}>Export</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.detailActionButton}
                  onPress={() => editImmunization(selectedImmunization)}
                >
                  <Feather name="edit-2" size={18} color="#0066cc" />
                  <Text style={styles.detailActionText}>Edit</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.detailActionButton}
                  onPress={() => {
                    if (selectedImmunization.id) {
                      deleteImmunization(selectedImmunization.id);
                    }
                  }}
                >
                  <Feather name="trash-2" size={18} color="#FF3B30" />
                  <Text style={[styles.detailActionText, { color: "#FF3B30" }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Immunization Records</Text>
        <TouchableOpacity style={styles.headerButton}>
          <Feather name="info" size={22} color="#0066cc" />
        </TouchableOpacity>
      </View>
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0066cc" />
          <Text style={styles.loadingText}>Loading immunization records...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredImmunizations}
          keyExtractor={(item) => item.id || item.date}
          renderItem={renderImmunizationItem}
          ListHeaderComponent={renderListHeader}
          ListEmptyComponent={renderEmptyList}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
      
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => {
          setEditingImmunization(null);
          setCurrentVaccine({
            vaccine: '',
            date: new Date().toISOString().split('T')[0],
            status: 'completed'
          });
          setShowAddModal(true);
        }}
      >
        <Feather name="plus" size={24} color="white" />
      </TouchableOpacity>
      
      {renderAddImmunizationModal()}
      {renderDetailModal()}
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
    paddingTop: 50, // Adjust for status bar on iOS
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
  listContent: {
    paddingBottom: 100,
  },
  listHeader: {
    padding: 16,
  },
  statsContainer: {
    flexDirection: 'row',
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
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e1e4e8',
    marginHorizontal: 10,
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    borderWidth: 1,
    borderColor: '#e1e4e8',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#e1e4e8',
  },
  filtersContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e1e4e8',
  },
  filtersTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  filterOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
    marginBottom: 8,
  },
  filterOptionSelected: {
    backgroundColor: 'rgba(0, 102, 204, 0.1)',
  },
  filterOptionText: {
    fontSize: 14,
    color: '#666',
  },
  filterOptionTextSelected: {
    color: '#0066cc',
    fontWeight: '500',
  },
  resetFiltersButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  resetFiltersText: {
    fontSize: 14,
    color: '#0066cc',
    fontWeight: '500',
  },
  immunizationItem: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  immunizationContent: {
    flex: 1,
  },
  immunizationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  vaccineName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusIcon: {
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  immunizationDetails: {
    marginTop: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailIcon: {
    marginRight: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
  },
  nextDose: {
    marginTop: 6,
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  nextDoseText: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyImage: {
    width: 120,
    height: 120,
    marginBottom: 16,
    opacity: 0.7,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  resetSearchButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#0066cc',
    borderRadius: 8,
  },
  resetSearchText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  addButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0066cc',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
    // For bottom inset on newer iPhones
    paddingBottom: Platform.OS === 'ios' ? 36 : 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e4e8',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalForm: {
    padding: 16,
    maxHeight: '70%',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e1e4e8',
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
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  saveButtonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '500',
  },
  formGroup: {
    marginBottom: 20,
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e1e4e8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#333',
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#e1e4e8',
    borderRadius: 8,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  pickerButton: {
    justifyContent: 'center',
    height: 44,
  },
  picker: {
    width: '100%',
  },
  androidPickerContainer: {
    borderWidth: 1,
    borderColor: '#e1e4e8',
    borderRadius: 8,
    overflow: 'hidden',
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e1e4e8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  datePickerButtonText: {
    fontSize: 15,
    color: '#333',
  },
  detailModalContent: {
    padding: 16,
  },
  detailHeader: {
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e4e8',
    paddingBottom: 16,
  },
  detailVaccineName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  detailInfoRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailInfoLabel: {
    width: 120,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  detailInfoValue: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  notesContainer: {
    marginTop: 20,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 8,
  },
  notesBox: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
  },
  notesText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  detailActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 30,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e1e4e8',
  },
  detailActionButton: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  detailActionText: {
    fontSize: 14,
    color: '#0066cc',
    marginTop: 6,
  },
});