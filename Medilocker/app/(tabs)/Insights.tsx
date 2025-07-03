import React from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart, LineChart, PieChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

const vitalsData = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [
    {
      data: [120, 125, 130, 128, 122, 126, 124],
      color: (opacity = 1) => `rgba(0, 102, 204, ${opacity})`, // BP
      strokeWidth: 2,
    },
    {
      data: [80, 82, 85, 83, 81, 84, 82],
      color: (opacity = 1) => `rgba(255, 45, 85, ${opacity})`, // HR
      strokeWidth: 2,
    },
  ],
  legend: ['Blood Pressure (Systolic)', 'Heart Rate'],
};

const stepsData = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [
    {
      data: [6500, 7200, 8000, 9000, 7500, 10000, 8500],
    },
  ],
};

const pieData = [
  {
    name: 'Medications',
    population: 2,
    color: '#34C759',
    legendFontColor: '#333',
    legendFontSize: 14,
  },
  {
    name: 'Allergies',
    population: 1,
    color: '#FF9500',
    legendFontColor: '#333',
    legendFontSize: 14,
  },
  {
    name: 'Procedures',
    population: 1,
    color: '#5856D6',
    legendFontColor: '#333',
    legendFontSize: 14,
  },
];

export default function Insights() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Health Insights</Text>

      <View style={styles.chartSection}>
        <Text style={styles.sectionTitle}>Weekly Vitals Trend</Text>
        <LineChart
          data={vitalsData}
          width={screenWidth - 32}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
        />
      </View>

      <View style={styles.chartSection}>
        <Text style={styles.sectionTitle}>Weekly Steps</Text>
        <BarChart
          data={stepsData}
          width={screenWidth - 32}
          height={200}
          yAxisLabel=""
          chartConfig={chartConfig}
          style={styles.chart}
        />
      </View>

      <View style={styles.chartSection}>
        <Text style={styles.sectionTitle}>Clinical Summary</Text>
        <PieChart
          data={pieData}
          width={screenWidth - 32}
          height={180}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
        />
      </View>
    </ScrollView>
  );
}

const chartConfig = {
  backgroundGradientFrom: '#f5f7fa',
  backgroundGradientTo: '#f5f7fa',
  color: (opacity = 1) => `rgba(0, 102, 204, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(51, 51, 51, ${opacity})`,
  strokeWidth: 2,
  barPercentage: 0.7,
  useShadowColorFromDataset: false,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  content: { padding: 16, alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#0066cc', marginBottom: 18 },
  chartSection: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 18, width: '100%', alignItems: 'center', elevation: 1 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  chart: { borderRadius: 12 },
});