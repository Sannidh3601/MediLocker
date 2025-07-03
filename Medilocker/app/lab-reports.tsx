import * as DocumentPicker from 'expo-document-picker';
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
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Searchbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Types for lab reports
interface TestResult {
  name: string;
  value: string;
  unit: string;
  referenceRange: string;
  flag?: 'normal' | 'high' | 'low' | 'critical';
}

interface LabReport {
  id: string;
  title: string;
  date: string;
  laboratory: string;
  doctor: string;
  category: string;
  fileUrl?: string;
  thumbnailUrl?: string;
  status: 'normal' | 'abnormal';
  results: TestResult[];
  notes?: string;
}

// Sample categories for filtering
const categories = [
  'All',
  'Blood Test',
  'Urine Test',
  'Imaging',
  'Pathology',
  'Microbiology',
  'Cardiology',
  'Other'
];

// Sample lab reports data - in a real app, you would fetch this from your API
const sampleLabReports: LabReport[] = [
  {
    id: '1',
    title: 'Complete Blood Count (CBC)',
    date: '2025-06-15',
    laboratory: 'City Medical Labs',
    doctor: 'Dr. Sarah Johnson',
    category: 'Blood Test',
    status: 'normal',
    results: [
      {
        name: 'Hemoglobin',
        value: '14.2',
        unit: 'g/dL',
        referenceRange: '13.5-17.5',
        flag: 'normal'
      },
      {
        name: 'White Blood Cells',
        value: '7.5',
        unit: 'x10^9/L',
        referenceRange: '4.5-11.0',
        flag: 'normal'
      },
      {
        name: 'Platelets',
        value: '250',
        unit: 'x10^9/L',
        referenceRange: '150-450',
        flag: 'normal'
      },
      {
        name: 'Red Blood Cells',
        value: '5.2',
        unit: 'x10^12/L',
        referenceRange: '4.5-5.9',
        flag: 'normal'
      },
      {
        name: 'Hematocrit',
        value: '42',
        unit: '%',
        referenceRange: '38.8-50.0',
        flag: 'normal'
      }
    ],
    notes: 'All parameters within normal ranges.'
  },
  {
    id: '2',
    title: 'Lipid Profile',
    date: '2025-06-10',
    laboratory: 'City Medical Labs',
    doctor: 'Dr. Sarah Johnson',
    category: 'Blood Test',
    status: 'abnormal',
    results: [
      {
        name: 'Total Cholesterol',
        value: '210',
        unit: 'mg/dL',
        referenceRange: '<200',
        flag: 'high'
      },
      {
        name: 'LDL Cholesterol',
        value: '145',
        unit: 'mg/dL',
        referenceRange: '<100',
        flag: 'high'
      },
      {
        name: 'HDL Cholesterol',
        value: '45',
        unit: 'mg/dL',
        referenceRange: '>40',
        flag: 'normal'
      },
      {
        name: 'Triglycerides',
        value: '120',
        unit: 'mg/dL',
        referenceRange: '<150',
        flag: 'normal'
      }
    ],
    notes: 'Elevated LDL and total cholesterol. Recommend lifestyle modifications and follow-up in 3 months.'
  },
  {
    id: '3',
    title: 'Chest X-Ray',
    date: '2025-05-22',
    laboratory: 'Metro Imaging Center',
    doctor: 'Dr. Robert Chen',
    category: 'Imaging',
    status: 'normal',
    thumbnailUrl: 'https://example.com/xray-thumbnail.jpg',
    results: [
      {
        name: 'Findings',
        value: 'Normal cardiac silhouette. Clear lung fields. No acute cardiopulmonary process.',
        unit: '',
        referenceRange: '',
        flag: 'normal'
      }
    ]
  },
  {
    id: '4',
    title: 'Urinalysis',
    date: '2025-05-15',
    laboratory: 'City Medical Labs',
    doctor: 'Dr. Lisa Wong',
    category: 'Urine Test',
    status: 'abnormal',
    results: [
      {
        name: 'pH',
        value: '6.0',
        unit: '',
        referenceRange: '4.5-8.0',
        flag: 'normal'
      },
      {
        name: 'Protein',
        value: 'Positive (+1)',
        unit: '',
        referenceRange: 'Negative',
        flag: 'high'
      },
      {
        name: 'Glucose',
        value: 'Negative',
        unit: '',
        referenceRange: 'Negative',
        flag: 'normal'
      },
      {
        name: 'White Blood Cells',
        value: '5-10',
        unit: 'per HPF',
        referenceRange: '0-5',
        flag: 'high'
      },
      {
        name: 'Red Blood Cells',
        value: '0-2',
        unit: 'per HPF',
        referenceRange: '0-3',
        flag: 'normal'
      }
    ],
    notes: 'Mild proteinuria and presence of white blood cells suggest possible urinary tract infection. Clinical correlation advised.'
  },
  {
    id: '5',
    title: 'Thyroid Function Tests',
    date: '2025-04-30',
    laboratory: 'City Medical Labs',
    doctor: 'Dr. Sarah Johnson',
    category: 'Blood Test',
    status: 'normal',
    results: [
      {
        name: 'TSH',
        value: '2.5',
        unit: 'mIU/L',
        referenceRange: '0.4-4.0',
        flag: 'normal'
      },
      {
        name: 'Free T4',
        value: '1.2',
        unit: 'ng/dL',
        referenceRange: '0.8-1.8',
        flag: 'normal'
      },
      {
        name: 'Free T3',
        value: '3.2',
        unit: 'pg/mL',
        referenceRange: '2.3-4.2',
        flag: 'normal'
      }
    ],
    notes: 'Thyroid function within normal limits.'
  },
  {
    id: '6',
    title: 'Abdominal Ultrasound',
    date: '2025-04-10',
    laboratory: 'Metro Imaging Center',
    doctor: 'Dr. Robert Chen',
    category: 'Imaging',
    status: 'abnormal',
    thumbnailUrl: 'https://example.com/ultrasound-thumbnail.jpg',
    results: [
      {
        name: 'Findings',
        value: 'Liver appears normal in size and echogenicity. Gallbladder contains multiple small stones. No biliary dilatation. Pancreas, spleen, and kidneys appear normal.',
        unit: '',
        referenceRange: '',
        flag: 'high'
      }
    ],
    notes: 'Cholelithiasis (gallstones) identified. Patient is asymptomatic. Recommend monitoring and follow-up if symptoms develop.'
  }
];

const LabReportsScreen = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<LabReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<LabReport[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedReport, setSelectedReport] = useState<LabReport | null>(null);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [sortOption, setSortOption] = useState<'date' | 'name'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    // In a real app, fetch lab reports from API
    const fetchLabReports = async () => {
      try {
        // Simulate API fetch
        setTimeout(() => {
          setReports(sampleLabReports);
          setFilteredReports(sampleLabReports);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching lab reports:', error);
        Alert.alert('Error', 'Failed to load lab reports');
        setLoading(false);
      }
    };

    fetchLabReports();
  }, []);

  useEffect(() => {
    // Apply filters and sorting
    let result = [...reports];
    
    // Apply category filter
    if (selectedCategory !== 'All') {
      result = result.filter(report => report.category === selectedCategory);
    }
    
    // Apply search filter
    if (searchQuery) {
      result = result.filter(report => 
        report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.laboratory.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.doctor.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply sorting
    result.sort((a, b) => {
      if (sortOption === 'date') {
        return sortDirection === 'desc' 
          ? new Date(b.date).getTime() - new Date(a.date).getTime()
          : new Date(a.date).getTime() - new Date(b.date).getTime();
      } else { // sort by name
        return sortDirection === 'desc'
          ? b.title.localeCompare(a.title)
          : a.title.localeCompare(b.title);
      }
    });
    
    setFilteredReports(result);
  }, [reports, selectedCategory, searchQuery, sortOption, sortDirection]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
  };

  const handleToggleSort = () => {
    if (sortOption === 'date') {
      setSortOption('name');
    } else {
      setSortOption('date');
    }
  };

  const handleToggleSortDirection = () => {
    setSortDirection(sortDirection === 'desc' ? 'asc' : 'desc');
  };

  const handleViewReport = (report: LabReport) => {
    setSelectedReport(report);
    setReportModalVisible(true);
  };

  const handleShareReport = async (report: LabReport) => {
    try {
      // In a real app, you'd share the actual file
      await Share.share({
        title: report.title,
        message: `${report.title} from ${report.laboratory} on ${formatDate(report.date)}`,
      });
    } catch (error) {
      console.error('Error sharing report:', error);
      Alert.alert('Error', 'Failed to share report');
    }
  };

  const handleDownloadReport = async (report: LabReport) => {
    // In a real app, you'd download the actual file
    Alert.alert('Download Started', `Downloading ${report.title}...`);
    // Simulate download success
    setTimeout(() => {
      Alert.alert('Download Complete', `${report.title} has been saved to your device`);
    }, 2000);
  };

  const handleDeleteReport = (reportId: string) => {
    Alert.alert(
      'Delete Report',
      'Are you sure you want to delete this report?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            const updatedReports = reports.filter(report => report.id !== reportId);
            setReports(updatedReports);
            
            if (selectedReport?.id === reportId) {
              setReportModalVisible(false);
              setSelectedReport(null);
            }
            
            Alert.alert('Success', 'Report deleted successfully');
          }
        }
      ]
    );
  };

  const handleUploadNewReport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      
      if (result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setUploadModalVisible(false);
        
        // In a real app, you'd upload the file to your backend
        Alert.alert('Upload Successful', `${file.name} has been uploaded successfully.`);
        
        // Add the new report to the list
        const newReport: LabReport = {
          id: Date.now().toString(),
          title: file.name.replace(/\.[^/.]+$/, ""), // Remove file extension
          date: new Date().toISOString().split('T')[0],
          laboratory: 'Manually Uploaded',
          doctor: '',
          category: 'Other',
          fileUrl: file.uri,
          status: 'normal',
          results: []
        };
        
        setReports([newReport, ...reports]);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to upload document');
    }
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':
        return '#4caf50'; // green
      case 'abnormal':
        return '#ff9800'; // orange
      default:
        return '#757575'; // gray
    }
  };

  const getFlagColor = (flag: string | undefined) => {
    switch (flag) {
      case 'normal':
        return '#4caf50'; // green
      case 'high':
        return '#f44336'; // red
      case 'low':
        return '#2196f3'; // blue
      case 'critical':
        return '#9c27b0'; // purple
      default:
        return '#757575'; // gray
    }
  };

  const renderCategoryItem = ({ item }: { item: string }) => {
    const isSelected = selectedCategory === item;
    
    return (
      <TouchableOpacity
        style={[
          styles.categoryItem,
          isSelected && { backgroundColor: '#007bff' }
        ]}
        onPress={() => handleCategorySelect(item)}
      >
        <Text 
          style={[
            styles.categoryText,
            isSelected && { color: '#fff' }
          ]}
        >
          {item}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderReportItem = ({ item }: { item: LabReport }) => {
    return (
      <TouchableOpacity
        style={styles.reportCard}
        onPress={() => handleViewReport(item)}
      >
        <View style={styles.reportHeader}>
          <View style={styles.reportTitleContainer}>
            <Text style={styles.reportTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.reportDate}>{formatDate(item.date)}</Text>
          </View>
          
          <View 
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) }
            ]}
          >
            <Text style={styles.statusText}>
              {item.status === 'normal' ? 'Normal' : 'Abnormal'}
            </Text>
          </View>
        </View>
        
        <View style={styles.reportDetails}>
          <View style={styles.detailItem}>
            <Icon name="hospital-building" size={16} color="#666" />
            <Text style={styles.detailText}>{item.laboratory}</Text>
          </View>
          
          {item.doctor && (
            <View style={styles.detailItem}>
              <Icon name="doctor" size={16} color="#666" />
              <Text style={styles.detailText}>{item.doctor}</Text>
            </View>
          )}
          
          <View style={styles.detailItem}>
            <Icon name="tag" size={16} color="#666" />
            <Text style={styles.detailText}>{item.category}</Text>
          </View>
        </View>
        
        <View style={styles.reportActions}>
          <TouchableOpacity 
            style={styles.reportAction}
            onPress={() => handleViewReport(item)}
          >
            <Icon name="eye" size={18} color="#007bff" />
            <Text style={styles.actionText}>View</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.reportAction}
            onPress={() => handleShareReport(item)}
          >
            <Icon name="share-variant" size={18} color="#4caf50" />
            <Text style={styles.actionText}>Share</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.reportAction}
            onPress={() => handleDownloadReport(item)}
          >
            <Icon name="download" size={18} color="#ff9800" />
            <Text style={styles.actionText}>Save</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderReportModal = () => {
    if (!selectedReport) return null;
    
    return (
      <Modal
        visible={reportModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setReportModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedReport.title}</Text>
              <TouchableOpacity
                onPress={() => setReportModalVisible(false)}
              >
                <Icon name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalScrollView}>
              <View style={styles.reportInfoSection}>
                <View style={styles.infoRow}>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Date</Text>
                    <Text style={styles.infoValue}>{formatDate(selectedReport.date)}</Text>
                  </View>
                  
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Status</Text>
                    <View 
                      style={[
                        styles.statusChip,
                        { backgroundColor: getStatusColor(selectedReport.status) }
                      ]}
                    >
                      <Text style={styles.statusChipText}>
                        {selectedReport.status === 'normal' ? 'Normal' : 'Abnormal'}
                      </Text>
                    </View>
                  </View>
                </View>
                
                <View style={styles.infoRow}>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Laboratory</Text>
                    <Text style={styles.infoValue}>{selectedReport.laboratory}</Text>
                  </View>
                  
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Doctor</Text>
                    <Text style={styles.infoValue}>{selectedReport.doctor || 'Not specified'}</Text>
                  </View>
                </View>
                
                <View style={styles.infoRow}>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Category</Text>
                    <Text style={styles.infoValue}>{selectedReport.category}</Text>
                  </View>
                </View>
              </View>
              
              {selectedReport.thumbnailUrl && (
                <View style={styles.imageContainer}>
                  <Image
                    source={{ uri: selectedReport.thumbnailUrl }}
                    style={styles.reportImage}
                    resizeMode="contain"
                  />
                  <TouchableOpacity style={styles.fullImageButton}>
                    <Icon name="fullscreen" size={20} color="#fff" />
                    <Text style={styles.fullImageButtonText}>View Full Image</Text>
                  </TouchableOpacity>
                </View>
              )}
              
              <View style={styles.resultsSection}>
                <Text style={styles.sectionTitle}>Test Results</Text>
                
                {selectedReport.results.map((result, index) => (
                  <View key={index} style={styles.resultItem}>
                    <View style={styles.resultHeader}>
                      <Text style={styles.resultName}>{result.name}</Text>
                      {result.flag && (
                        <View 
                          style={[
                            styles.flagIndicator,
                            { backgroundColor: getFlagColor(result.flag) }
                          ]}
                        >
                          <Text style={styles.flagText}>{result.flag.toUpperCase()}</Text>
                        </View>
                      )}
                    </View>
                    
                    <View style={styles.resultValues}>
                      <View style={styles.resultValue}>
                        <Text style={styles.valueLabel}>Result</Text>
                        <Text 
                          style={[
                            styles.valueText,
                            result.flag && result.flag !== 'normal' && { 
                              color: getFlagColor(result.flag),
                              fontWeight: 'bold'
                            }
                          ]}
                        >
                          {result.value} {result.unit}
                        </Text>
                      </View>
                      
                      {result.referenceRange && (
                        <View style={styles.resultValue}>
                          <Text style={styles.valueLabel}>Reference</Text>
                          <Text style={styles.valueText}>{result.referenceRange} {result.unit}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </View>
              
              {selectedReport.notes && (
                <View style={styles.notesSection}>
                  <Text style={styles.sectionTitle}>Notes</Text>
                  <Text style={styles.notesText}>{selectedReport.notes}</Text>
                </View>
              )}
            </ScrollView>
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalAction, styles.deleteButton]}
                onPress={() => {
                  setReportModalVisible(false);
                  handleDeleteReport(selectedReport.id);
                }}
              >
                <Icon name="delete" size={20} color="#fff" />
                <Text style={styles.modalActionText}>Delete</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalAction, styles.downloadButton]}
                onPress={() => handleDownloadReport(selectedReport)}
              >
                <Icon name="download" size={20} color="#fff" />
                <Text style={styles.modalActionText}>Save</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalAction, styles.shareButton]}
                onPress={() => handleShareReport(selectedReport)}
              >
                <Icon name="share-variant" size={20} color="#fff" />
                <Text style={styles.modalActionText}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const renderUploadModal = () => {
    return (
      <Modal
        visible={uploadModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setUploadModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, { height: 300 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload Lab Report</Text>
              <TouchableOpacity
                onPress={() => setUploadModalVisible(false)}
              >
                <Icon name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.uploadContent}>
              <Icon name="file-upload" size={60} color="#007bff" />
              <Text style={styles.uploadTitle}>Select a File to Upload</Text>
              <Text style={styles.uploadSubtitle}>
                Supported formats: PDF, JPG, PNG
              </Text>
              
              <TouchableOpacity 
                style={styles.uploadButton}
                onPress={handleUploadNewReport}
              >
                <Icon name="folder-open" size={20} color="#fff" />
                <Text style={styles.uploadButtonText}>Browse Files</Text>
              </TouchableOpacity>
            </View>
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
        <Text style={styles.headerTitle}>Lab Reports</Text>
      </View>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search reports"
          onChangeText={handleSearch}
          value={searchQuery}
          style={styles.searchBar}
          iconColor="#007bff"
        />
      </View>
      
      <View style={styles.filtersContainer}>
        <FlatList
          data={categories}
          renderItem={renderCategoryItem}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesList}
        />
      </View>
      
      <View style={styles.sortContainer}>
        <View style={styles.sortInfo}>
          <Text style={styles.resultsCount}>
            {filteredReports.length} {filteredReports.length === 1 ? 'report' : 'reports'} found
          </Text>
        </View>
        
        <View style={styles.sortButtons}>
          <TouchableOpacity 
            style={styles.sortButton}
            onPress={handleToggleSort}
          >
            <Icon 
              name={sortOption === 'date' ? 'calendar' : 'alphabetical'} 
              size={18} 
              color="#666"
            />
            <Text style={styles.sortButtonText}>
              Sort by {sortOption === 'date' ? 'Date' : 'Name'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.sortDirectionButton}
            onPress={handleToggleSortDirection}
          >
            <Icon 
              name={sortDirection === 'desc' ? 'arrow-down' : 'arrow-up'} 
              size={18} 
              color="#666"
            />
          </TouchableOpacity>
        </View>
      </View>
      
      {filteredReports.length === 0 ? (
        <View style={styles.emptyState}>
          <Image
            source={require('../assets/images/no-results.jpg')}
            style={styles.emptyStateImage}
            resizeMode="contain"
          />
          <Text style={styles.emptyStateTitle}>No Reports Found</Text>
          <Text style={styles.emptyStateText}>
            No lab reports match your current search or filter criteria.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredReports}
          renderItem={renderReportItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.reportsList}
        />
      )}
      
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setUploadModalVisible(true)}
      >
        <Icon name="plus" size={24} color="#fff" />
      </TouchableOpacity>
      
      {renderReportModal()}
      {renderUploadModal()}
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
  searchContainer: {
    padding: 16,
    paddingBottom: 8,
    backgroundColor: '#fff',
  },
  searchBar: {
    elevation: 0,
    borderWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#f5f5f5',
  },
  filtersContainer: {
    backgroundColor: '#fff',
    paddingBottom: 16,
  },
  categoriesList: {
    paddingLeft: 16,
  },
  categoryItem: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
  },
  categoryText: {
    fontWeight: '500',
    color: '#333',
  },
  sortContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sortInfo: {
    flex: 1,
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
  },
  sortButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginRight: 8,
  },
  sortButtonText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  sortDirectionButton: {
    backgroundColor: '#f0f0f0',
    padding: 6,
    borderRadius: 16,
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
    color: '#333',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  reportsList: {
    padding: 16,
    paddingBottom: 80, // Extra padding for FAB
  },
  reportCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reportTitleContainer: {
    flex: 1,
    marginRight: 8,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  reportDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  reportDetails: {
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  reportActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
  },
  reportAction: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  actionText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#555',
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
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '100%',
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  modalScrollView: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  reportInfoSection: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusChipText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },
  imageContainer: {
    marginVertical: 16,
    alignItems: 'center',
  },
  reportImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  fullImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    position: 'absolute',
    bottom: 16,
    right: 16,
  },
  fullImageButtonText: {
    color: '#fff',
    marginLeft: 4,
    fontSize: 14,
  },
  resultsSection: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  resultItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  flagIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  flagText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  resultValues: {
    flexDirection: 'row',
  },
  resultValue: {
    flex: 1,
  },
  valueLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  valueText: {
    fontSize: 15,
    color: '#333',
  },
  notesSection: {
    marginVertical: 16,
  },
  notesText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
  },
  modalActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  modalAction: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
  },
  deleteButton: {
    backgroundColor: '#f44336',
  },
  downloadButton: {
    backgroundColor: '#ff9800',
  },
  shareButton: {
    backgroundColor: '#4caf50',
  },
  modalActionText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 6,
  },
  uploadContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  uploadTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  uploadSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007bff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  uploadButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  }
});

export default LabReportsScreen;
