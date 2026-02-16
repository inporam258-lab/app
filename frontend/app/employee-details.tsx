import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Text, Card, Input, Button, Overlay, Tab, TabView } from '@rneui/themed';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import {
  getEmployee,
  updateEmployee,
  deleteEmployee,
  getExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
  getAttendance,
  addAttendance,
  updateAttendance,
  deleteAttendance,
} from '../utils/database';
import { format } from 'date-fns';

export default function EmployeeDetails() {
  const { employeeId } = useLocalSearchParams();
  const [employee, setEmployee] = useState<any>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [tabIndex, setTabIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // Edit modals
  const [showEditEmployee, setShowEditEmployee] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showEditExpense, setShowEditExpense] = useState(false);
  const [showAddAttendance, setShowAddAttendance] = useState(false);
  const [showEditAttendance, setShowEditAttendance] = useState(false);

  // Edit states
  const [editName, setEditName] = useState('');
  const [editDailySalary, setEditDailySalary] = useState('');
  const [selectedExpense, setSelectedExpense] = useState<any>(null);
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState('');
  const [expenseReason, setExpenseReason] = useState('');
  const [selectedAttendance, setSelectedAttendance] = useState<any>(null);
  const [attendanceDate, setAttendanceDate] = useState('');
  const [attendanceSalary, setAttendanceSalary] = useState('');

  useEffect(() => {
    loadData();
  }, [employeeId]);

  const loadData = async () => {
    try {
      const empData = await getEmployee(Number(employeeId));
      const expData = await getExpenses(Number(employeeId));
      const attData = await getAttendance(Number(employeeId));
      setEmployee(empData);
      setExpenses(expData);
      setAttendance(attData);
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const handleUpdateEmployee = async () => {
    if (!editName.trim() || !editDailySalary) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      await updateEmployee(Number(employeeId), editName.trim(), parseFloat(editDailySalary));
      setShowEditEmployee(false);
      loadData();
      Alert.alert('Success', 'Employee updated successfully');
    } catch (error) {
      console.error('Error updating employee:', error);
      Alert.alert('Error', 'Failed to update employee');
    }
  };

  const handleDeleteEmployee = () => {
    Alert.alert(
      'Delete Employee',
      `Are you sure you want to delete ${employee?.name}? This will also delete all related records.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEmployee(Number(employeeId));
              Alert.alert('Success', 'Employee deleted successfully');
              router.back();
            } catch (error) {
              console.error('Error deleting employee:', error);
              Alert.alert('Error', 'Failed to delete employee');
            }
          },
        },
      ]
    );
  };

  const handleAddExpense = async () => {
    if (!expenseAmount || !expenseReason.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      await addExpense(
        Number(employeeId),
        parseFloat(expenseAmount),
        expenseDate || format(new Date(), 'yyyy-MM-dd'),
        expenseReason.trim()
      );
      setShowAddExpense(false);
      setExpenseAmount('');
      setExpenseReason('');
      setExpenseDate('');
      loadData();
      Alert.alert('Success', 'Expense added successfully');
    } catch (error) {
      console.error('Error adding expense:', error);
      Alert.alert('Error', 'Failed to add expense');
    }
  };

  const handleUpdateExpense = async () => {
    if (!expenseAmount || !expenseReason.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      await updateExpense(
        selectedExpense.id,
        parseFloat(expenseAmount),
        expenseDate,
        expenseReason.trim()
      );
      setShowEditExpense(false);
      setSelectedExpense(null);
      loadData();
      Alert.alert('Success', 'Expense updated successfully');
    } catch (error) {
      console.error('Error updating expense:', error);
      Alert.alert('Error', 'Failed to update expense');
    }
  };

  const handleDeleteExpense = (expenseId: number) => {
    Alert.alert('Delete Expense', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteExpense(expenseId);
            loadData();
            Alert.alert('Success', 'Expense deleted');
          } catch (error) {
            console.error('Error deleting expense:', error);
            Alert.alert('Error', 'Failed to delete expense');
          }
        },
      },
    ]);
  };

  const handleAddAttendance = async () => {
    if (!attendanceDate || !attendanceSalary) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      await addAttendance(Number(employeeId), attendanceDate, parseFloat(attendanceSalary));
      setShowAddAttendance(false);
      setAttendanceDate('');
      setAttendanceSalary('');
      loadData();
      Alert.alert('Success', 'Attendance added successfully');
    } catch (error: any) {
      console.error('Error adding attendance:', error);
      Alert.alert('Error', error.message || 'Failed to add attendance');
    }
  };

  const handleUpdateAttendance = async () => {
    if (!attendanceDate || !attendanceSalary) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      await updateAttendance(selectedAttendance.id, attendanceDate, parseFloat(attendanceSalary));
      setShowEditAttendance(false);
      setSelectedAttendance(null);
      loadData();
      Alert.alert('Success', 'Attendance updated successfully');
    } catch (error) {
      console.error('Error updating attendance:', error);
      Alert.alert('Error', 'Failed to update attendance');
    }
  };

  const handleDeleteAttendance = (attendanceId: number) => {
    Alert.alert('Delete Attendance', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAttendance(attendanceId);
            loadData();
            Alert.alert('Success', 'Attendance deleted');
          } catch (error) {
            console.error('Error deleting attendance:', error);
            Alert.alert('Error', 'Failed to delete attendance');
          }
        },
      },
    ]);
  };

  const totalSalaryPaid = attendance.reduce(
    (sum, record) => sum + (record.daily_salary || 0),
    0
  );
  const totalExpenses = expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);

  if (loading || !employee) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color="#FFFFFF" />
          </View>
          <View style={styles.headerText}>
            <Text h4 style={styles.headerName}>{employee.name}</Text>
            <Text style={styles.headerSalary}>
              Daily: ₹{employee.daily_salary} | Monthly: ₹{employee.monthly_salary}
            </Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={() => {
              setEditName(employee.name);
              setEditDailySalary(employee.daily_salary.toString());
              setShowEditEmployee(true);
            }}
            style={styles.headerButton}
          >
            <Ionicons name="create" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDeleteEmployee} style={styles.headerButton}>
            <Ionicons name="trash" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <Tab
        value={tabIndex}
        onChange={setTabIndex}
        indicatorStyle={{ backgroundColor: '#8B5CF6', height: 3 }}
        variant="primary"
      >
        <Tab.Item
          title="Salary"
          titleStyle={{ fontSize: 12, color: tabIndex === 0 ? '#8B5CF6' : '#6B7280' }}
          icon={<Ionicons name="wallet" size={20} color={tabIndex === 0 ? '#8B5CF6' : '#6B7280'} />}
        />
        <Tab.Item
          title="Expenses"
          titleStyle={{ fontSize: 12, color: tabIndex === 1 ? '#8B5CF6' : '#6B7280' }}
          icon={<Ionicons name="cash" size={20} color={tabIndex === 1 ? '#8B5CF6' : '#6B7280'} />}
        />
        <Tab.Item
          title="Attendance"
          titleStyle={{ fontSize: 12, color: tabIndex === 2 ? '#8B5CF6' : '#6B7280' }}
          icon={<Ionicons name="checkbox" size={20} color={tabIndex === 2 ? '#8B5CF6' : '#6B7280'} />}
        />
      </Tab>

      <TabView value={tabIndex} onChange={setTabIndex} animationType="spring">
        {/* Salary Tab */}
        <TabView.Item style={styles.tabContent}>
          <ScrollView>
            <Card containerStyle={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Salary Summary</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Paid:</Text>
                <Text style={[styles.summaryValue, { color: '#10B981' }]}>
                  ₹{totalSalaryPaid.toFixed(2)}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Expenses:</Text>
                <Text style={[styles.summaryValue, { color: '#EF4444' }]}>
                  ₹{totalExpenses.toFixed(2)}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Net:</Text>
                <Text style={[styles.summaryValue, { color: '#8B5CF6' }]}>
                  ₹{(totalSalaryPaid - totalExpenses).toFixed(2)}
                </Text>
              </View>
            </Card>

            <Card containerStyle={styles.card}>
              <Text style={styles.cardTitle}>Daily Salary: ₹{employee.daily_salary}</Text>
              <Text style={styles.cardSubtitle}>Monthly Salary: ₹{employee.monthly_salary}</Text>
              <Text style={styles.cardInfo}>
                Total Days Worked: {attendance.length}
              </Text>
            </Card>
          </ScrollView>
        </TabView.Item>

        {/* Expenses Tab */}
        <TabView.Item style={styles.tabContent}>
          <ScrollView>
            {expenses.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="cash-outline" size={48} color="#D1D5DB" />
                <Text style={styles.emptyText}>No expenses yet</Text>
              </View>
            ) : (
              expenses.map((expense) => (
                <Card key={expense.id} containerStyle={styles.itemCard}>
                  <View style={styles.itemHeader}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemAmount}>₹{expense.amount}</Text>
                      <Text style={styles.itemReason}>{expense.reason}</Text>
                      <Text style={styles.itemDate}>
                        {format(new Date(expense.date), 'MMM dd, yyyy')}
                      </Text>
                    </View>
                    <View style={styles.itemActions}>
                      <TouchableOpacity
                        onPress={() => {
                          setSelectedExpense(expense);
                          setExpenseAmount(expense.amount.toString());
                          setExpenseDate(expense.date);
                          setExpenseReason(expense.reason);
                          setShowEditExpense(true);
                        }}
                        style={styles.actionButton}
                      >
                        <Ionicons name="create" size={20} color="#8B5CF6" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleDeleteExpense(expense.id)}
                        style={styles.actionButton}
                      >
                        <Ionicons name="trash" size={20} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </Card>
              ))
            )}
          </ScrollView>
          <TouchableOpacity
            style={styles.fab}
            onPress={() => {
              setExpenseDate(format(new Date(), 'yyyy-MM-dd'));
              setShowAddExpense(true);
            }}
          >
            <Ionicons name="add" size={28} color="#FFFFFF" />
          </TouchableOpacity>
        </TabView.Item>

        {/* Attendance Tab */}
        <TabView.Item style={styles.tabContent}>
          <ScrollView>
            {attendance.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="checkbox-outline" size={48} color="#D1D5DB" />
                <Text style={styles.emptyText}>No attendance records</Text>
              </View>
            ) : (
              attendance.map((record) => (
                <Card key={record.id} containerStyle={styles.itemCard}>
                  <View style={styles.itemHeader}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemAmount}>₹{record.daily_salary}</Text>
                      <Text style={styles.itemDate}>
                        {format(new Date(record.date), 'MMM dd, yyyy')}
                      </Text>
                    </View>
                    <View style={styles.itemActions}>
                      <TouchableOpacity
                        onPress={() => {
                          setSelectedAttendance(record);
                          setAttendanceDate(record.date);
                          setAttendanceSalary(record.daily_salary.toString());
                          setShowEditAttendance(true);
                        }}
                        style={styles.actionButton}
                      >
                        <Ionicons name="create" size={20} color="#8B5CF6" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleDeleteAttendance(record.id)}
                        style={styles.actionButton}
                      >
                        <Ionicons name="trash" size={20} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </Card>
              ))
            )}
          </ScrollView>
          <TouchableOpacity
            style={styles.fab}
            onPress={() => {
              setAttendanceDate(format(new Date(), 'yyyy-MM-dd'));
              setAttendanceSalary(employee.daily_salary.toString());
              setShowAddAttendance(true);
            }}
          >
            <Ionicons name="add" size={28} color="#FFFFFF" />
          </TouchableOpacity>
        </TabView.Item>
      </TabView>

      {/* Edit Employee Modal */}
      <Overlay
        isVisible={showEditEmployee}
        onBackdropPress={() => setShowEditEmployee(false)}
        overlayStyle={styles.modal}
      >
        <Text h4 style={styles.modalTitle}>Edit Employee</Text>
        <Input placeholder="Name" value={editName} onChangeText={setEditName} />
        <Input
          placeholder="Daily Salary"
          value={editDailySalary}
          onChangeText={setEditDailySalary}
          keyboardType="numeric"
        />
        <View style={styles.modalButtons}>
          <Button
            title="Cancel"
            onPress={() => setShowEditEmployee(false)}
            buttonStyle={styles.cancelButton}
            containerStyle={styles.buttonContainer}
          />
          <Button
            title="Update"
            onPress={handleUpdateEmployee}
            buttonStyle={styles.addButton}
            containerStyle={styles.buttonContainer}
          />
        </View>
      </Overlay>

      {/* Add Expense Modal */}
      <Overlay
        isVisible={showAddExpense}
        onBackdropPress={() => setShowAddExpense(false)}
        overlayStyle={styles.modal}
      >
        <Text h4 style={styles.modalTitle}>Add Expense</Text>
        <Input
          placeholder="Amount"
          value={expenseAmount}
          onChangeText={setExpenseAmount}
          keyboardType="numeric"
        />
        <Input
          placeholder="Date (YYYY-MM-DD)"
          value={expenseDate}
          onChangeText={setExpenseDate}
        />
        <Input placeholder="Reason" value={expenseReason} onChangeText={setExpenseReason} />
        <View style={styles.modalButtons}>
          <Button
            title="Cancel"
            onPress={() => setShowAddExpense(false)}
            buttonStyle={styles.cancelButton}
            containerStyle={styles.buttonContainer}
          />
          <Button
            title="Add"
            onPress={handleAddExpense}
            buttonStyle={styles.addButton}
            containerStyle={styles.buttonContainer}
          />
        </View>
      </Overlay>

      {/* Edit Expense Modal */}
      <Overlay
        isVisible={showEditExpense}
        onBackdropPress={() => setShowEditExpense(false)}
        overlayStyle={styles.modal}
      >
        <Text h4 style={styles.modalTitle}>Edit Expense</Text>
        <Input
          placeholder="Amount"
          value={expenseAmount}
          onChangeText={setExpenseAmount}
          keyboardType="numeric"
        />
        <Input
          placeholder="Date (YYYY-MM-DD)"
          value={expenseDate}
          onChangeText={setExpenseDate}
        />
        <Input placeholder="Reason" value={expenseReason} onChangeText={setExpenseReason} />
        <View style={styles.modalButtons}>
          <Button
            title="Cancel"
            onPress={() => setShowEditExpense(false)}
            buttonStyle={styles.cancelButton}
            containerStyle={styles.buttonContainer}
          />
          <Button
            title="Update"
            onPress={handleUpdateExpense}
            buttonStyle={styles.addButton}
            containerStyle={styles.buttonContainer}
          />
        </View>
      </Overlay>

      {/* Add Attendance Modal */}
      <Overlay
        isVisible={showAddAttendance}
        onBackdropPress={() => setShowAddAttendance(false)}
        overlayStyle={styles.modal}
      >
        <Text h4 style={styles.modalTitle}>Add Attendance</Text>
        <Input
          placeholder="Date (YYYY-MM-DD)"
          value={attendanceDate}
          onChangeText={setAttendanceDate}
        />
        <Input
          placeholder="Daily Salary"
          value={attendanceSalary}
          onChangeText={setAttendanceSalary}
          keyboardType="numeric"
        />
        <View style={styles.modalButtons}>
          <Button
            title="Cancel"
            onPress={() => setShowAddAttendance(false)}
            buttonStyle={styles.cancelButton}
            containerStyle={styles.buttonContainer}
          />
          <Button
            title="Add"
            onPress={handleAddAttendance}
            buttonStyle={styles.addButton}
            containerStyle={styles.buttonContainer}
          />
        </View>
      </Overlay>

      {/* Edit Attendance Modal */}
      <Overlay
        isVisible={showEditAttendance}
        onBackdropPress={() => setShowEditAttendance(false)}
        overlayStyle={styles.modal}
      >
        <Text h4 style={styles.modalTitle}>Edit Attendance</Text>
        <Input
          placeholder="Date (YYYY-MM-DD)"
          value={attendanceDate}
          onChangeText={setAttendanceDate}
        />
        <Input
          placeholder="Daily Salary"
          value={attendanceSalary}
          onChangeText={setAttendanceSalary}
          keyboardType="numeric"
        />
        <View style={styles.modalButtons}>
          <Button
            title="Cancel"
            onPress={() => setShowEditAttendance(false)}
            buttonStyle={styles.cancelButton}
            containerStyle={styles.buttonContainer}
          />
          <Button
            title="Update"
            onPress={handleUpdateAttendance}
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
  header: {
    backgroundColor: '#8B5CF6',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  backButton: {
    marginBottom: 15,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#A78BFA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  headerText: {
    flex: 1,
  },
  headerName: {
    color: '#FFFFFF',
    marginBottom: 5,
  },
  headerSalary: {
    color: '#E9D5FF',
    fontSize: 14,
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  headerButton: {
    padding: 10,
    marginLeft: 10,
  },
  tabContent: {
    flex: 1,
  },
  summaryCard: {
    borderRadius: 12,
    margin: 10,
    padding: 20,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 10,
  },
  card: {
    borderRadius: 12,
    margin: 10,
    padding: 20,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 5,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 10,
  },
  cardInfo: {
    fontSize: 14,
    color: '#8B5CF6',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginTop: 10,
  },
  itemCard: {
    borderRadius: 12,
    margin: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 5,
  },
  itemReason: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 3,
  },
  itemDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  itemActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 10,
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
