import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export const initDatabase = async () => {
  try {
    db = await SQLite.openDatabaseAsync('employee_management.db');
    
    // Create tables
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        category TEXT NOT NULL,
        image TEXT,
        synced INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        daily_salary REAL NOT NULL,
        monthly_salary REAL NOT NULL,
        synced INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        date TEXT NOT NULL,
        reason TEXT NOT NULL,
        synced INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employees (id)
      );
      
      CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        daily_salary REAL NOT NULL,
        synced INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employees (id),
        UNIQUE(employee_id, date)
      );
    `);
    
    console.log('Database initialized successfully');
    return db;
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase first.');
  }
  return db;
};

// Product operations
export const addProduct = async (name: string, price: number, category: string, image: string) => {
  const database = getDatabase();
  const result = await database.runAsync(
    'INSERT INTO products (name, price, category, image) VALUES (?, ?, ?, ?)',
    [name, price, category, image]
  );
  return result.lastInsertRowId;
};

export const getProducts = async () => {
  const database = getDatabase();
  const result = await database.getAllAsync('SELECT * FROM products ORDER BY created_at DESC');
  return result;
};

export const deleteProduct = async (id: number) => {
  const database = getDatabase();
  await database.runAsync('DELETE FROM products WHERE id = ?', [id]);
};

// Employee operations
export const addEmployee = async (name: string, daily_salary: number) => {
  const database = getDatabase();
  const monthly_salary = daily_salary * 30;
  const result = await database.runAsync(
    'INSERT INTO employees (name, daily_salary, monthly_salary) VALUES (?, ?, ?)',
    [name, daily_salary, monthly_salary]
  );
  return result.lastInsertRowId;
};

export const getEmployees = async () => {
  const database = getDatabase();
  const result = await database.getAllAsync('SELECT * FROM employees ORDER BY created_at DESC');
  return result;
};

export const getEmployee = async (id: number) => {
  const database = getDatabase();
  const result = await database.getFirstAsync('SELECT * FROM employees WHERE id = ?', [id]);
  return result;
};

export const updateEmployee = async (id: number, name: string, daily_salary: number) => {
  const database = getDatabase();
  const monthly_salary = daily_salary * 30;
  await database.runAsync(
    'UPDATE employees SET name = ?, daily_salary = ?, monthly_salary = ? WHERE id = ?',
    [name, daily_salary, monthly_salary, id]
  );
};

export const deleteEmployee = async (id: number) => {
  const database = getDatabase();
  await database.runAsync('DELETE FROM employees WHERE id = ?', [id]);
  await database.runAsync('DELETE FROM expenses WHERE employee_id = ?', [id]);
  await database.runAsync('DELETE FROM attendance WHERE employee_id = ?', [id]);
};

// Expense operations
export const addExpense = async (employee_id: number, amount: number, date: string, reason: string) => {
  const database = getDatabase();
  const result = await database.runAsync(
    'INSERT INTO expenses (employee_id, amount, date, reason) VALUES (?, ?, ?, ?)',
    [employee_id, amount, date, reason]
  );
  return result.lastInsertRowId;
};

export const getExpenses = async (employee_id?: number) => {
  const database = getDatabase();
  if (employee_id) {
    const result = await database.getAllAsync(
      'SELECT * FROM expenses WHERE employee_id = ? ORDER BY date DESC',
      [employee_id]
    );
    return result;
  }
  const result = await database.getAllAsync('SELECT * FROM expenses ORDER BY date DESC');
  return result;
};

export const updateExpense = async (id: number, amount: number, date: string, reason: string) => {
  const database = getDatabase();
  await database.runAsync(
    'UPDATE expenses SET amount = ?, date = ?, reason = ? WHERE id = ?',
    [amount, date, reason, id]
  );
};

export const deleteExpense = async (id: number) => {
  const database = getDatabase();
  await database.runAsync('DELETE FROM expenses WHERE id = ?', [id]);
};

// Attendance operations
export const addAttendance = async (employee_id: number, date: string, daily_salary: number) => {
  const database = getDatabase();
  try {
    const result = await database.runAsync(
      'INSERT INTO attendance (employee_id, date, daily_salary) VALUES (?, ?, ?)',
      [employee_id, date, daily_salary]
    );
    return result.lastInsertRowId;
  } catch (error: any) {
    if (error.message && error.message.includes('UNIQUE constraint failed')) {
      throw new Error('Attendance already marked for this date');
    }
    throw error;
  }
};

export const getAttendance = async (employee_id?: number) => {
  const database = getDatabase();
  if (employee_id) {
    const result = await database.getAllAsync(
      'SELECT * FROM attendance WHERE employee_id = ? ORDER BY date DESC',
      [employee_id]
    );
    return result;
  }
  const result = await database.getAllAsync('SELECT * FROM attendance ORDER BY date DESC');
  return result;
};

export const updateAttendance = async (id: number, date: string, daily_salary: number) => {
  const database = getDatabase();
  await database.runAsync(
    'UPDATE attendance SET date = ?, daily_salary = ? WHERE id = ?',
    [date, daily_salary, id]
  );
};

export const deleteAttendance = async (id: number) => {
  const database = getDatabase();
  await database.runAsync('DELETE FROM attendance WHERE id = ?', [id]);
};

// Dashboard stats
export const getDashboardStats = async () => {
  const database = getDatabase();
  
  const employees = await database.getFirstAsync('SELECT COUNT(*) as count FROM employees') as any;
  const products = await database.getFirstAsync('SELECT COUNT(*) as count FROM products') as any;
  const attendance = await database.getAllAsync('SELECT daily_salary FROM attendance');
  const expenses = await database.getAllAsync('SELECT amount FROM expenses');
  
  const total_salary_paid = attendance.reduce((sum: number, a: any) => sum + (a.daily_salary || 0), 0);
  const total_expenses = expenses.reduce((sum: number, e: any) => sum + (e.amount || 0), 0);
  
  return {
    total_employees: employees?.count || 0,
    total_products: products?.count || 0,
    total_salary_paid,
    total_expenses,
    total_attendance_records: attendance.length,
  };
};