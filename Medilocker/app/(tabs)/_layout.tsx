import TabBarBackground from '@/components/ui/TabBarBackground';
import { Tabs, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Platform, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../../contexts/AuthContext';

// Custom tab button component
const CustomTab = ({ children, onPress }) => (
  <TouchableOpacity
    style={styles.tabButton}
    activeOpacity={0.7}
    onPress={onPress}
  >
    {children}
  </TouchableOpacity>
);

export default function TabLayout() {
  const { authState } = useAuth();
  const router = useRouter();
  
  // Redirect to auth page if not authenticated
  useEffect(() => {
    if (!authState.isLoading && !authState.isAuthenticated) {
      router.replace('/auth');
    }
  }, [authState.isAuthenticated, authState.isLoading]);

  // Don't render tabs until authentication is checked
  if (authState.isLoading || !authState.isAuthenticated) {
    return null;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007BFF', // Blue theme color for active tab
        tabBarInactiveTintColor: '#777777',
        headerShown: false,
        tabBarButton: (props) => <CustomTab {...props} />,
        tabBarBackground: TabBarBackground,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Icon name="home" size={26} color={color} />,
        }}
      />
      <Tabs.Screen
        name="Records"
        options={{
          title: 'Records',
          tabBarIcon: ({ color, size }) => <Icon name="folder" size={26} color={color} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add',
          tabBarIcon: ({ color, size }) => (
            <Icon name="add-circle" size={26} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="Insights"
        options={{
          title: 'Insights',
          tabBarIcon: ({ color, size }) => <Icon name="insights" size={26} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <Icon name="person" size={26} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 70, // Increased height of tab bar
    paddingBottom: 10,
    paddingTop: 10,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tabBarLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  }
});
