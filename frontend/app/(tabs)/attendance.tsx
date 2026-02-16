import { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Text, Card, Button, Overlay, CheckBox } from '@rneui/themed';
import { Ionicons } from '@expo/vector-icons';
import { addAttendance, getAttendance, getEmployees } from '../../utils/database';
import { useFocusEffect } from 'expo-router';
import { format } from 'date-fns';

export default function Attendance() {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    try {
      const attendanceData = await getAttendance();
      const employeesData = await getEmployees();
      setAttendance(attendanceData);
      setEmployees(employeesData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const toggleEmployeeSelection = (employeeId: number) => {
    setSelectedEmployees((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const handleMarkAttendance = async () => {
    if (selectedEmployees.length === 0) {
      Alert.alert('Error', 'Please select at least one employee');
      return;
    }

    setLoading(true);
    try {
      for (const employeeId of selectedEmployees) {
        const employee = employees.find((e) => e.id === employeeId);
        if (employee) {
          try {
            await addAttendance(employeeId, selectedDate, employee.daily_salary);
          } catch (error: any) {
            if (error.message && error.message.includes('already marked')) {
              // Skip if already marked
              console.log(`Attendance already marked for employee ${employeeId}`);
            } else {
              throw error;
            }
          }
        }
      }
      setSelectedEmployees([]);
      setSelectedDate(format(new Date(), 'yyyy-MM-dd'));
      setShowMarkModal(false);
      loadData();
      Alert.alert('Success', 'Attendance marked successfully');
    } catch (error: any) {
      console.error('Error marking attendance:', error);
      Alert.alert('Error', error.message || 'Failed to mark attendance');
    } finally {
      setLoading(false);
    }
  };

  const getEmployeeName = (employeeId: number) => {
    const employee = employees.find((e) => e.id === employeeId);
    return employee ? employee.name : 'Unknown';
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {attendance.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="checkbox-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>No attendance records</Text>
            <Text style={styles.emptySubtext}>Tap + to mark attendance</Text>
          </View>
        ) : (
          attendance.map((record) => (
            <Card key={record.id} containerStyle={styles.card}>
              <View style={styles.cardContent}>
                <View style={styles.iconContainer}>
                  <Ionicons name="checkbox" size={28} color="#10B981" />
                </View>
                <View style={styles.attendanceInfo}>
                  <Text style={styles.employeeName}>{getEmployeeName(record.employee_id)}</Text>
                  <Text style={styles.date}>{format(new Date(record.date), 'MMM dd, yyyy')}</Text>
                </View>
                <Text style={styles.salary}>₹{record.daily_salary}</Text>
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setShowMarkModal(true)}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <Overlay
        isVisible={showMarkModal}
        onBackdropPress={() => setShowMarkModal(false)}
        overlayStyle={styles.modal}
      >
        <Text h4 style={styles.modalTitle}>Mark Attendance</Text>
        
        <View style={styles.dateSection}>
          <Text style={styles.dateLabel}>Date:</Text>
          <Text style={styles.dateValue}>{format(new Date(selectedDate), 'MMM dd, yyyy')}</Text>
          <TouchableOpacity
            onPress={() => {
              const yesterday = new Date();
              yesterday.setDate(yesterday.getDate() - 1);
              setSelectedDate(format(yesterday, 'yyyy-MM-dd'));
            }}
          >
            <Ionicons name="chevron-back" size={24} color="#8B5CF6" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              const tomorrow = new Date();
              tomorrow.setDate(tomorrow.getDate() + 1);
              setSelectedDate(format(tomorrow, 'yyyy-MM-dd'));
            }}
          >
            <Ionicons name="chevron-forward" size={24} color="#8B5CF6" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSelectedDate(format(new Date(), 'yyyy-MM-dd'))}
            style={styles.todayButton}
          >
            <Text style={styles.todayButtonText}>Today</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.employeeList}>
          {employees.length === 0 ? (
            <Text style={styles.noEmployeesText}>No employees found. Add employees first.</Text>
          ) : (
            employees.map((employee) => (
              <CheckBox
                key={employee.id}
                title={`${employee.name} (₹${employee.daily_salary})`}
                checked={selectedEmployees.includes(employee.id)}
                onPress={() => toggleEmployeeSelection(employee.id)}
                containerStyle={styles.checkbox}
                checkedColor="#8B5CF6"
              />
            ))
          )}
        </ScrollView>

        <View style={styles.modalButtons}>
          <Button
            title="Cancel"
            onPress={() => {
              setShowMarkModal(false);
              setSelectedEmployees([]);
              setSelectedDate(format(new Date(), 'yyyy-MM-dd'));
            }}
            buttonStyle={styles.cancelButton}
            containerStyle={styles.buttonContainer}
          />
          <Button
            title="Mark"
            onPress={handleMarkAttendance}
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
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  attendanceInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 3,
  },
  date: {
    fontSize: 14,
    color: '#6B7280',
  },
  salary: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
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
    maxHeight: '80%',
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    color: '#8B5CF6',
    marginBottom: 20,
  },
  dateSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  dateLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  dateValue: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 10,
  },
  todayButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 10,
  },
  todayButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  employeeList: {
    maxHeight: 300,
    marginBottom: 20,
  },
  checkbox: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    padding: 10,
  },
  noEmployeesText: {
    textAlign: 'center',
    color: '#9CA3AF',
    padding: 20,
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