import { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Text, Card, Input, Button, Overlay } from '@rneui/themed';
import { Ionicons } from '@expo/vector-icons';
import { addExpense, getExpenses, getEmployees } from '../../utils/database';
import { useFocusEffect } from 'expo-router';
import { format } from 'date-fns';

export default function Expenses() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [showEmployeeSelect, setShowEmployeeSelect] = useState(false);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    try {
      const expensesData = await getExpenses();
      const employeesData = await getEmployees();
      setExpenses(expensesData);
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

  const handleAddExpense = async () => {
    if (!selectedEmployee || !amount || !reason.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      await addExpense(selectedEmployee.id, parseFloat(amount), date, reason.trim());
      setSelectedEmployee(null);
      setAmount('');
      setReason('');
      setDate(format(new Date(), 'yyyy-MM-dd'));
      setShowAddModal(false);
      loadData();
      Alert.alert('Success', 'Expense added successfully');
    } catch (error) {
      console.error('Error adding expense:', error);
      Alert.alert('Error', 'Failed to add expense');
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
        {expenses.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cash-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>No expenses yet</Text>
            <Text style={styles.emptySubtext}>Tap + to add an expense</Text>
          </View>
        ) : (
          expenses.map((expense) => (
            <Card key={expense.id} containerStyle={styles.card}>
              <View style={styles.cardContent}>
                <View style={styles.iconContainer}>
                  <Ionicons name="wallet" size={28} color="#EF4444" />
                </View>
                <View style={styles.expenseInfo}>
                  <Text style={styles.employeeName}>{getEmployeeName(expense.employee_id)}</Text>
                  <Text style={styles.reason}>{expense.reason}</Text>
                  <Text style={styles.date}>{format(new Date(expense.date), 'MMM dd, yyyy')}</Text>
                </View>
                <Text style={styles.amount}>₹{expense.amount}</Text>
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setShowAddModal(true)}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <Overlay
        isVisible={showAddModal}
        onBackdropPress={() => setShowAddModal(false)}
        overlayStyle={styles.modal}
      >
        <Text h4 style={styles.modalTitle}>Add Expense</Text>
        
        <TouchableOpacity
          style={styles.employeeSelector}
          onPress={() => setShowEmployeeSelect(true)}
        >
          <Ionicons name="person" size={20} color="#9CA3AF" style={styles.selectorIcon} />
          <Text style={styles.selectorText}>
            {selectedEmployee ? selectedEmployee.name : 'Select Employee'}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
        </TouchableOpacity>

        <Input
          placeholder="Amount"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          leftIcon={<Ionicons name="cash" size={20} color="#9CA3AF" />}
        />
        <Input
          placeholder="Date (YYYY-MM-DD)"
          value={date}
          onChangeText={setDate}
          leftIcon={<Ionicons name="calendar" size={20} color="#9CA3AF" />}
        />
        <Input
          placeholder="Reason"
          value={reason}
          onChangeText={setReason}
          leftIcon={<Ionicons name="document-text" size={20} color="#9CA3AF" />}
          multiline
        />
        <View style={styles.modalButtons}>
          <Button
            title="Cancel"
            onPress={() => {
              setShowAddModal(false);
              setSelectedEmployee(null);
              setAmount('');
              setReason('');
              setDate(format(new Date(), 'yyyy-MM-dd'));
            }}
            buttonStyle={styles.cancelButton}
            containerStyle={styles.buttonContainer}
          />
          <Button
            title="Add"
            onPress={handleAddExpense}
            loading={loading}
            buttonStyle={styles.addButton}
            containerStyle={styles.buttonContainer}
          />
        </View>
      </Overlay>

      <Overlay
        isVisible={showEmployeeSelect}
        onBackdropPress={() => setShowEmployeeSelect(false)}
        overlayStyle={styles.selectModal}
      >
        <Text h4 style={styles.modalTitle}>Select Employee</Text>
        <ScrollView style={styles.employeeList}>
          {employees.length === 0 ? (
            <Text style={styles.noEmployeesText}>No employees found. Add employees first.</Text>
          ) : (
            employees.map((employee) => (
              <TouchableOpacity
                key={employee.id}
                style={styles.employeeItem}
                onPress={() => {
                  setSelectedEmployee(employee);
                  setShowEmployeeSelect(false);
                }}
              >
                <Ionicons name="person-circle" size={32} color="#8B5CF6" />
                <Text style={styles.employeeItemName}>{employee.name}</Text>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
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
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  expenseInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 3,
  },
  reason: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  date: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#EF4444',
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
  employeeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
  },
  selectorIcon: {
    marginRight: 10,
  },
  selectorText: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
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
  selectModal: {
    width: '80%',
    maxHeight: '70%',
    borderRadius: 12,
    padding: 20,
  },
  employeeList: {
    maxHeight: 400,
  },
  employeeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  employeeItemName: {
    marginLeft: 15,
    fontSize: 16,
    color: '#1F2937',
  },
  noEmployeesText: {
    textAlign: 'center',
    color: '#9CA3AF',
    padding: 20,
  },
});