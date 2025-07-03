import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function Index() {
  const router = useRouter();
  const { authState, checkAuth } = useAuth();
  
  // Animation references for loading dots
  const dot1Animation = useRef(new Animated.Value(0)).current;
  const dot2Animation = useRef(new Animated.Value(0)).current;
  const dot3Animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Create animated loading dots sequence
    const animateDots = () => {
      Animated.sequence([
        // Animate first dot
        Animated.timing(dot1Animation, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true
        }),
        // Animate second dot
        Animated.timing(dot2Animation, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true
        }),
        // Animate third dot
        Animated.timing(dot3Animation, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true
        }),
        // Reset all dots
        Animated.parallel([
          Animated.timing(dot1Animation, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true
          }),
          Animated.timing(dot2Animation, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true
          }),
          Animated.timing(dot3Animation, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true
          })
        ])
      ]).start(() => {
        // Recursively call animation until component unmounts
        animateDots();
      });
    };

    // Start the animation
    animateDots();
    
    // Check for existing user after splash animation
    const checkForExistingUser = async () => {
      try {
        // Wait 2 seconds for splash screen animation
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Check authentication state
        if (authState.isLoading) {
          // Still loading auth state, wait a bit more
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        // Now decide where to navigate
        if (authState.isAuthenticated) {
          // User is authenticated, go to main screen
          router.replace('/(tabs)');
        } else {
          // Check if user has DID but just needs to authenticate
          const hasCredentials = await checkAuth();
          
          if (hasCredentials) {
            // User exists but needs to authenticate
            router.replace('/auth');
          } else {
            // Brand new user, go to signup
            router.replace('/signup');
          }
        }
      } catch (error) {
        console.error('Error checking for existing user:', error);
        // Default to signup on error
        router.replace('/signup');
      }
    };
    
    checkForExistingUser();
    
    return () => {
      // Stop animations on unmount
      dot1Animation.stopAnimation();
      dot2Animation.stopAnimation();
      dot3Animation.stopAnimation();
    };
  }, [authState.isLoading]);

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/images/logo_splash.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>MediLocker</Text>
      <Text style={styles.subtitle}>One EHR for One Bharaat</Text>
      
      <View style={styles.loadingContainer}>
        <Animated.View 
          style={[
            styles.loadingDot,
            {
              opacity: dot1Animation.interpolate({
                inputRange: [0, 1],
                outputRange: [0.3, 1]
              }),
              transform: [{
                scale: dot1Animation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.4]
                })
              }]
            }
          ]} 
        />
        <Animated.View 
          style={[
            styles.loadingDot,
            {
              opacity: dot2Animation.interpolate({
                inputRange: [0, 1],
                outputRange: [0.3, 1]
              }),
              transform: [{
                scale: dot2Animation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.4]
                })
              }]
            }
          ]}
        />
        <Animated.View 
          style={[
            styles.loadingDot,
            {
              opacity: dot3Animation.interpolate({
                inputRange: [0, 1],
                outputRange: [0.3, 1]
              }),
              transform: [{
                scale: dot3Animation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.4]
                })
              }]
            }
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0066cc',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    color: 'white',
    fontWeight: 'bold',
    marginTop: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: 'white',
    marginTop: 10,
    textAlign: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    marginTop: 40,
    justifyContent: 'center',
  },
  loadingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'white',
    margin: 5,
  },
});