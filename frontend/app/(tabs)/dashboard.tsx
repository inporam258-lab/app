import { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card } from '@rneui/themed';
import { Ionicons } from '@expo/vector-icons';
import { getDashboardStats } from '../../utils/database';
import { useFocusEffect } from 'expo-router';

export default function Dashboard() {
  const [stats, setStats] = useState({
    total_employees: 0,
    total_products: 0,
    total_salary_paid: 0,
    total_expenses: 0,
    total_attendance_records: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#8B5CF6']} />
      }
    >
      <View style={styles.header}>
        <Text h3 style={styles.headerText}>Overview</Text>
        <Text style={styles.subtitle}>Your business at a glance</Text>
      </View>

      <View style={styles.grid}>
        <Card containerStyle={styles.statCard}>
          <View style={styles.statContent}>
            <View style={[styles.iconContainer, { backgroundColor: '#DDD6FE' }]}>
              <Ionicons name="people" size={28} color="#8B5CF6" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{stats.total_employees}</Text>
              <Text style={styles.statLabel}>Employees</Text>
            </View>
          </View>
        </Card>

        <Card containerStyle={styles.statCard}>
          <View style={styles.statContent}>
            <View style={[styles.iconContainer, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="cube" size={28} color="#3B82F6" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{stats.total_products}</Text>
              <Text style={styles.statLabel}>Products</Text>
            </View>
          </View>
        </Card>

        <Card containerStyle={styles.statCard}>
          <View style={styles.statContent}>
            <View style={[styles.iconContainer, { backgroundColor: '#D1FAE5' }]}>
              <Ionicons name="wallet" size={28} color="#10B981" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>₹{stats.total_salary_paid.toFixed(0)}</Text>
              <Text style={styles.statLabel}>Salary Paid</Text>
            </View>
          </View>
        </Card>

        <Card containerStyle={styles.statCard}>
          <View style={styles.statContent}>
            <View style={[styles.iconContainer, { backgroundColor: '#FEE2E2' }]}>
              <Ionicons name="cash" size={28} color="#EF4444" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>₹{stats.total_expenses.toFixed(0)}</Text>
              <Text style={styles.statLabel}>Expenses</Text>
            </View>
          </View>
        </Card>

        <Card containerStyle={styles.statCard}>
          <View style={styles.statContent}>
            <View style={[styles.iconContainer, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="checkbox" size={28} color="#F59E0B" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{stats.total_attendance_records}</Text>
              <Text style={styles.statLabel}>Attendance</Text>
            </View>
          </View>
        </Card>

        <Card containerStyle={styles.statCard}>
          <View style={styles.statContent}>
            <View style={[styles.iconContainer, { backgroundColor: '#E0E7FF' }]}>
              <Ionicons name="trending-up" size={28} color="#6366F1" />
            </View>
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>₹{(stats.total_salary_paid - stats.total_expenses).toFixed(0)}</Text>
              <Text style={styles.statLabel}>Net Amount</Text>
            </View>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    padding: 20,
    backgroundColor: '#8B5CF6',
  },
  headerText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#E9D5FF',
    marginTop: 5,
    fontSize: 14,
  },
  grid: {
    padding: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: 10,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    padding: 15,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statInfo: {
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
});