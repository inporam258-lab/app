import { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Text, Card, Input, Button, Overlay } from '@rneui/themed';
import { Ionicons } from '@expo/vector-icons';
import { addEmployee, getEmployees, deleteEmployee } from '../../utils/database';
import { useFocusEffect, router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Employees() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [dailySalary, setDailySalary] = useState('');
  const [loading, setLoading] = useState(false);

  const loadEmployees = async () => {
    try {
      const data = await getEmployees();
      setEmployees(data);
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadEmployees();
    }, [])
  );

  const handleAddEmployee = async () => {
    if (!name.trim() || !dailySalary) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      await addEmployee(name.trim(), parseFloat(dailySalary));
      setName('');
      setDailySalary('');
      setShowAddModal(false);
      loadEmployees();
      Alert.alert('Success', 'Employee added successfully');
    } catch (error) {
      console.error('Error adding employee:', error);
      Alert.alert('Error', 'Failed to add employee');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEmployee = (id: number, name: string) => {
    Alert.alert(
      'Delete Employee',
      `Are you sure you want to delete ${name}? This will also delete all related expenses and attendance records.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEmployee(id);
              loadEmployees();
              Alert.alert('Success', 'Employee deleted successfully');
            } catch (error) {
              console.error('Error deleting employee:', error);
              Alert.alert('Error', 'Failed to delete employee');
            }
          },
        },
      ]
    );
  };

  const handleEmployeePress = async (employee: any) => {
    const pinCode = await AsyncStorage.getItem('pin_code');
    if (pinCode) {
      router.push({
        pathname: '/pin-verify',
        params: { employeeId: employee.id },
      });
    } else {
      router.push({
        pathname: '/employee-details',
        params: { employeeId: employee.id },
      });
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {employees.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>No employees yet</Text>
            <Text style={styles.emptySubtext}>Tap + to add your first employee</Text>
          </View>
        ) : (
          employees.map((employee) => (
            <TouchableOpacity
              key={employee.id}
              onPress={() => handleEmployeePress(employee)}
            >
              <Card containerStyle={styles.card}>
                <View style={styles.cardContent}>
                  <View style={styles.avatarContainer}>
                    <Ionicons name="person" size={32} color="#8B5CF6" />
                  </View>
                  <View style={styles.employeeInfo}>
                    <Text style={styles.employeeName}>{employee.name}</Text>
                    <View style={styles.salaryRow}>
                      <Text style={styles.salaryLabel}>Daily: </Text>
                      <Text style={styles.salaryValue}>₹{employee.daily_salary}</Text>
                      <Text style={styles.salaryLabel}> | Monthly: </Text>
                      <Text style={styles.salaryValue}>₹{employee.monthly_salary}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteEmployee(employee.id, employee.name)}
                    style={styles.deleteButton}
                  >
                    <Ionicons name="trash" size={20} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddModal(true)}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <Overlay
        isVisible={showAddModal}
        onBackdropPress={() => setShowAddModal(false)}
        overlayStyle={styles.modal}
      >
        <Text h4 style={styles.modalTitle}>Add Employee</Text>
        <Input
          placeholder="Employee Name"
          value={name}
          onChangeText={setName}
          leftIcon={<Ionicons name="person" size={20} color="#9CA3AF" />}
        />
        <Input
          placeholder="Daily Salary"
          value={dailySalary}
          onChangeText={setDailySalary}
          keyboardType="numeric"
          leftIcon={<Ionicons name="cash" size={20} color="#9CA3AF" />}
        />
        {dailySalary && (
          <Text style={styles.monthlyInfo}>
            Monthly Salary: ₹{(parseFloat(dailySalary) * 30).toFixed(2)}
          </Text>
        )}
        <View style={styles.modalButtons}>
          <Button
            title="Cancel"
            onPress={() => setShowAddModal(false)}
            buttonStyle={styles.cancelButton}
            containerStyle={styles.buttonContainer}
          />
          <Button
            title="Add"
            onPress={handleAddEmployee}
            loading={loading}
            buttonStyle={styles.addButton}
            containerStyle={styles.buttonContainer}
          />
        </View>
      </Overlay>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
    padding: 10,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  card: {
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 5,
  },
  salaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  salaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  salaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8B5CF6',
  },
  deleteButton: {
    padding: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  modal: {
    width: '90%',
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    color: '#8B5CF6',
    marginBottom: 20,
  },
  monthlyInfo: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  buttonContainer: {
    flex: 1,
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#9CA3AF',
    borderRadius: 8,
  },
  addButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
  },
});