import { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from '@rneui/themed';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initDatabase } from '../utils/database';

export default function Index() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize SQLite database
      await initDatabase();
      
      // Check if PIN is set
      const pinCode = await AsyncStorage.getItem('pin_code');
      
      // Small delay for splash effect
      setTimeout(() => {
        if (pinCode) {
          router.replace('/(tabs)');
        } else {
          router.replace('/pin-setup');
        }
      }, 1500);
    } catch (error) {
      console.error('Error initializing app:', error);
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text h2 style={styles.title}>Employee Manager</Text>
      <ActivityIndicator size="large" color="#8B5CF6" style={styles.loader} />
      <Text style={styles.subtitle}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#8B5CF6',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  subtitle: {
    color: '#6B7280',
    marginTop: 10,
  },
  loader: {
    marginVertical: 20,
  },
});