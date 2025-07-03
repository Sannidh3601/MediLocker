import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const windowWidth = Dimensions.get('window').width;

// Sample data - in a real app, you would fetch this from your API
const sampleData = {
  bloodPressure: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        data: [120, 118, 125, 122, 115, 117], // Systolic
        color: (opacity = 1) => `rgba(220, 53, 69, ${opacity})`,
        strokeWidth: 2
      },
      {
        data: [80, 78, 82, 79, 75, 76], // Diastolic
        color: (opacity = 1) => `rgba(0, 123, 255, ${opacity})`,
        strokeWidth: 2
      }
    ],
    legend: ["Systolic", "Diastolic"]
  },
  bloodSugar: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    data: [95, 98, 102, 94, 92, 90],
    color: (opacity = 1) => `rgba(40, 167, 69, ${opacity})`
  },
  cholesterol: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    data: [180, 175, 168, 170, 165, 160],
    color: (opacity = 1) => `rgba(255, 193, 7, ${opacity})`
  },
  weight: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    data: [75, 74, 73, 73, 72.5, 72],
    color: (opacity = 1) => `rgba(23, 162, 184, ${opacity})`
  },
  activity: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    data: [5200, 6800, 4500, 7300, 8200, 10500, 9800],
    color: (opacity = 1) => `rgba(111, 66, 193, ${opacity})`
  }
};

type MetricKey = 'bloodPressure' | 'bloodSugar' | 'cholesterol' | 'weight' | 'activity';

interface ReferenceRange {
  min: number;
  max: number;
  unit: string;
}

const referenceRanges: Record<MetricKey, ReferenceRange> = {
  bloodPressure: { min: 90, max: 120, unit: 'mmHg' },
  bloodSugar: { min: 70, max: 99, unit: 'mg/dL' },
  cholesterol: { min: 125, max: 200, unit: 'mg/dL' },
  weight: { min: 50, max: 80, unit: 'kg' },
  activity: { min: 7000, max: 10000, unit: 'steps' }
};

const metricInfo = {
  bloodPressure: {
    title: 'Blood Pressure',
    icon: 'heart-pulse',
    color: '#dc3545',
    unit: 'mmHg'
  },
  bloodSugar: {
    title: 'Blood Sugar',
    icon: 'water-percent',
    color: '#28a745',
    unit: 'mg/dL'
  },
  cholesterol: {
    title: 'Cholesterol',
    icon: 'blood-bag',
    color: '#ffc107',
    unit: 'mg/dL'
  },
  weight: {
    title: 'Weight',
    icon: 'scale-bathroom',
    color: '#17a2b8',
    unit: 'kg'
  },
  activity: {
    title: 'Activity',
    icon: 'walk',
    color: '#6f42c1',
    unit: 'steps'
  }
};

const chartConfig = {
  backgroundColor: '#ffffff',
  backgroundGradientFrom: '#ffffff',
  backgroundGradientTo: '#ffffff',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  style: {
    borderRadius: 16,
  },
  propsForDots: {
    r: '6',
    strokeWidth: '2',
  },
};

const TrendsScreen = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeMetric, setActiveMetric] = useState<MetricKey>('bloodPressure');
  const [userData, setUserData] = useState<any>(null);
  const [timeRange, setTimeRange] = useState('6m'); // 1w, 1m, 3m, 6m, 1y

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userDataString = await AsyncStorage.getItem('userData');
        if (userDataString) {
          setUserData(JSON.parse(userDataString));
        }
        // Simulate API call to fetch health data
        setTimeout(() => {
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching user data:', error);
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const renderMetricButton = (metricKey: MetricKey) => {
    const isActive = activeMetric === metricKey;
    const { title, icon, color } = metricInfo[metricKey];
    
    return (
      <TouchableOpacity
        style={[
          styles.metricButton,
          isActive && { backgroundColor: color, borderColor: color }
        ]}
        onPress={() => setActiveMetric(metricKey)}
      >
        <Icon
          name={icon}
          size={24}
          color={isActive ? '#fff' : color}
        />
        <Text
          style={[
            styles.metricButtonText,
            isActive && { color: '#fff' }
          ]}
        >
          {title}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderTimeRangeButton = (range: string, label: string) => {
    const isActive = timeRange === range;
    
    return (
      <TouchableOpacity
        style={[
          styles.timeRangeButton,
          isActive && styles.activeTimeRangeButton
        ]}
        onPress={() => setTimeRange(range)}
      >
        <Text
          style={[
            styles.timeRangeButtonText,
            isActive && styles.activeTimeRangeButtonText
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const getLatestValue = (metricKey: MetricKey): string => {
    if (metricKey === 'bloodPressure') {
      const systolic = sampleData.bloodPressure.datasets[0].data.slice(-1)[0];
      const diastolic = sampleData.bloodPressure.datasets[1].data.slice(-1)[0];
      return `${systolic}/${diastolic} ${metricInfo[metricKey].unit}`;
    } else {
      // @ts-ignore
      const value = sampleData[metricKey].data.slice(-1)[0];
      return `${value} ${metricInfo[metricKey].unit}`;
    }
  };

  const getStatusMessage = (metricKey: MetricKey): { message: string, color: string } => {
    let value: number;
    
    if (metricKey === 'bloodPressure') {
      value = sampleData.bloodPressure.datasets[0].data.slice(-1)[0]; // Systolic
    } else {
      // @ts-ignore
      value = sampleData[metricKey].data.slice(-1)[0];
    }
    
    const range = referenceRanges[metricKey];
    
    if (value < range.min) {
      return { message: 'Below Target', color: '#ffc107' };
    } else if (value > range.max) {
      return { message: 'Above Target', color: '#dc3545' };
    } else {
      return { message: 'Normal Range', color: '#28a745' };
    }
  };

  const renderChart = () => {
    const { color } = metricInfo[activeMetric];
    
    if (activeMetric === 'bloodPressure') {
      return (
        <LineChart
          data={sampleData.bloodPressure}
          width={windowWidth - 32}
          height={220}
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => color,
          }}
          bezier
          style={styles.chart}
          legend={sampleData.bloodPressure.legend}
          fromZero
        />
      );
    } else {
      return (
        <LineChart
          data={{
            labels: sampleData[activeMetric].labels,
            datasets: [
              {
                // @ts-ignore
                data: sampleData[activeMetric].data,
                // @ts-ignore
                color: sampleData[activeMetric].color,
                strokeWidth: 2
              }
            ],
            legend: [metricInfo[activeMetric].title]
          }}
          width={windowWidth - 32}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
          fromZero
        />
      );
    }
  };

  const renderReferenceRange = () => {
    const range = referenceRanges[activeMetric];
    
    return (
      <View style={styles.referenceRangeContainer}>
        <Text style={styles.referenceRangeTitle}>Reference Range</Text>
        <View style={styles.referenceRangeValues}>
          <View style={styles.referenceRangeValue}>
            <Text style={styles.referenceRangeLabel}>Minimum</Text>
            <Text style={styles.referenceRangeNumber}>{range.min}</Text>
            <Text style={styles.referenceRangeUnit}>{range.unit}</Text>
          </View>
          
          <View style={styles.referenceRangeValue}>
            <Text style={styles.referenceRangeLabel}>Maximum</Text>
            <Text style={styles.referenceRangeNumber}>{range.max}</Text>
            <Text style={styles.referenceRangeUnit}>{range.unit}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderDailyActivity = () => {
    if (activeMetric !== 'activity') return null;
    
    return (
      <View style={styles.dailyActivityContainer}>
        <Text style={styles.sectionTitle}>Daily Activity</Text>
        
        <BarChart
          data={{
            labels: sampleData.activity.labels,
            datasets: [
              {
                data: sampleData.activity.data
              }
            ]
          }}
          width={windowWidth - 32}
          height={180}
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(111, 66, 193, ${opacity})`
          }}
          style={styles.chart}
          fromZero
        />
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
        <Text style={styles.headerTitle}>Health Trends</Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Icon name="arrow-left" size={24} color="#000" />
        </TouchableOpacity>
      </View>
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.metricsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {Object.keys(metricInfo).map((key) => (
              <View key={key} style={styles.metricButtonContainer}>
                {renderMetricButton(key as MetricKey)}
              </View>
            ))}
          </ScrollView>
        </View>
        
        <View style={styles.summaryContainer}>
          <View style={styles.summaryHeader}>
            <View>
              <Text style={styles.summaryTitle}>{metricInfo[activeMetric].title}</Text>
              <Text style={styles.summaryValue}>{getLatestValue(activeMetric)}</Text>
            </View>
            
            <View style={[styles.statusBadge, { backgroundColor: getStatusMessage(activeMetric).color }]}>
              <Text style={styles.statusText}>{getStatusMessage(activeMetric).message}</Text>
            </View>
          </View>
          
          <View style={styles.timeRangeContainer}>
            {renderTimeRangeButton('1w', '1W')}
            {renderTimeRangeButton('1m', '1M')}
            {renderTimeRangeButton('3m', '3M')}
            {renderTimeRangeButton('6m', '6M')}
            {renderTimeRangeButton('1y', '1Y')}
          </View>
          
          {renderChart()}
          
          {renderReferenceRange()}
          
          {renderDailyActivity()}
          
          <View style={styles.insightsContainer}>
            <Text style={styles.sectionTitle}>Insights</Text>
            
            <View style={styles.insightCard}>
              <Icon name="trending-down" size={24} color="#28a745" />
              <View style={styles.insightTextContainer}>
                <Text style={styles.insightTitle}>Improving Trend</Text>
                <Text style={styles.insightText}>
                  Your {metricInfo[activeMetric].title.toLowerCase()} levels have improved by 8% over the last 3 months.
                </Text>
              </View>
            </View>
            
            <View style={styles.insightCard}>
              <Icon name="information-outline" size={24} color="#007bff" />
              <View style={styles.insightTextContainer}>
                <Text style={styles.insightTitle}>Health Tip</Text>
                <Text style={styles.insightText}>
                  {activeMetric === 'bloodPressure' && "Regular exercise can help lower your blood pressure."}
                  {activeMetric === 'bloodSugar' && "Try to limit refined carbohydrates to maintain stable blood sugar."}
                  {activeMetric === 'cholesterol' && "Including soluble fiber in your diet can help reduce cholesterol levels."}
                  {activeMetric === 'weight' && "Aim for a balanced diet with portion control to maintain healthy weight."}
                  {activeMetric === 'activity' && "Try to accumulate at least 150 minutes of moderate activity weekly."}
                </Text>
              </View>
            </View>
            
            <View style={styles.insightCard}>
              <Icon name="calendar-check" size={24} color="#6f42c1" />
              <View style={styles.insightTextContainer}>
                <Text style={styles.insightTitle}>Next Check</Text>
                <Text style={styles.insightText}>
                  Schedule your next {metricInfo[activeMetric].title.toLowerCase()} check in 3 months.
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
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
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  backButton: {
    position: 'absolute',
    left: 16,
    padding: 4,
  },
  metricsContainer: {
    paddingVertical: 16,
    backgroundColor: '#fff',
  },
  metricButtonContainer: {
    paddingHorizontal: 8,
  },
  metricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  metricButtonText: {
    marginLeft: 8,
    fontWeight: '500',
  },
  summaryContainer: {
    padding: 16,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  summaryValue: {
    fontSize: 18,
    color: '#666',
    marginTop: 4,
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  statusText: {
    color: '#fff',
    fontWeight: '500',
  },
  timeRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  timeRangeButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#eee',
  },
  activeTimeRangeButton: {
    backgroundColor: '#007bff',
  },
  timeRangeButtonText: {
    fontWeight: '500',
    color: '#666',
  },
  activeTimeRangeButtonText: {
    color: '#fff',
  },
  chart: {
    marginVertical: 16,
    borderRadius: 16,
  },
  referenceRangeContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  referenceRangeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  referenceRangeValues: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  referenceRangeValue: {
    alignItems: 'center',
  },
  referenceRangeLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  referenceRangeNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  referenceRangeUnit: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  dailyActivityContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  insightsContainer: {
    marginTop: 8,
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  insightTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  insightText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default TrendsScreen;