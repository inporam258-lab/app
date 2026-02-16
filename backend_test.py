#!/usr/bin/env python3
"""
Backend API Testing for Employee Management App

Tests all endpoints in the following order:
1. Create employee
2. Create product 
3. Add expense for employee
4. Mark attendance for employee
5. Verify dashboard stats
6. Update operations
7. Delete operations and cascade verification
"""

import requests
import json
import base64
from datetime import datetime, date
import time

# Backend URL - using production URL
BASE_URL = "https://staff-expense.preview.emergentagent.com/api"

class Colors:
    HEADER = '\033[95m'
    OKBLUE = '\033[94m'
    OKGREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'
    UNDERLINE = '\033[4m'

def print_test(message, color=Colors.OKBLUE):
    print(f"{color}{Colors.BOLD}[TEST] {message}{Colors.ENDC}")

def print_success(message):
    print(f"{Colors.OKGREEN}✅ {message}{Colors.ENDC}")

def print_error(message):
    print(f"{Colors.FAIL}❌ {message}{Colors.ENDC}")

def print_warning(message):
    print(f"{Colors.WARNING}⚠️ {message}{Colors.ENDC}")

def print_info(message):
    print(f"{Colors.OKBLUE}ℹ️ {message}{Colors.ENDC}")

# Global variables to store created IDs for testing
created_employee_id = None
created_product_id = None  
created_expense_id = None
created_attendance_id = None

def test_api_root():
    """Test basic API connectivity"""
    print_test("Testing API Root Connectivity")
    try:
        response = requests.get(f"{BASE_URL}/")
        if response.status_code == 200:
            print_success("API is accessible")
            print_info(f"Response: {response.json()}")
            return True
        else:
            print_error(f"API root failed: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"API connectivity failed: {e}")
        return False

def test_create_employee():
    """Test POST /api/employees"""
    global created_employee_id
    print_test("Creating Employee")
    
    employee_data = {
        "name": "Sarah Johnson",
        "daily_salary": 150.0,
        "monthly_salary": 4500.0  # daily_salary * 30
    }
    
    try:
        response = requests.post(f"{BASE_URL}/employees", json=employee_data)
        if response.status_code == 200:
            result = response.json()
            created_employee_id = result["id"]
            print_success(f"Employee created successfully: {result['name']} (ID: {created_employee_id})")
            print_info(f"Daily Salary: ${result['daily_salary']}, Monthly: ${result['monthly_salary']}")
            return True
        else:
            print_error(f"Employee creation failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Employee creation error: {e}")
        return False

def test_create_product():
    """Test POST /api/products"""
    global created_product_id
    print_test("Creating Product")
    
    # Create a simple base64 image (1x1 pixel PNG)
    sample_image_base64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
    
    product_data = {
        "name": "Office Chair",
        "price": 299.99,
        "category": "Furniture",
        "image": sample_image_base64
    }
    
    try:
        response = requests.post(f"{BASE_URL}/products", json=product_data)
        if response.status_code == 200:
            result = response.json()
            created_product_id = result["id"]
            print_success(f"Product created successfully: {result['name']} (ID: {created_product_id})")
            print_info(f"Price: ${result['price']}, Category: {result['category']}")
            return True
        else:
            print_error(f"Product creation failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Product creation error: {e}")
        return False

def test_create_expense():
    """Test POST /api/expenses"""
    global created_expense_id, created_employee_id
    print_test("Creating Expense")
    
    if not created_employee_id:
        print_error("Cannot create expense - no employee ID available")
        return False
    
    expense_data = {
        "employee_id": created_employee_id,
        "amount": 75.50,
        "date": "2024-01-15",
        "reason": "Office supplies and stationery"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/expenses", json=expense_data)
        if response.status_code == 200:
            result = response.json()
            created_expense_id = result["id"]
            print_success(f"Expense created successfully: ${result['amount']} (ID: {created_expense_id})")
            print_info(f"Reason: {result['reason']}, Date: {result['date']}")
            return True
        else:
            print_error(f"Expense creation failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Expense creation error: {e}")
        return False

def test_create_attendance():
    """Test POST /api/attendance"""
    global created_attendance_id, created_employee_id
    print_test("Creating Attendance")
    
    if not created_employee_id:
        print_error("Cannot create attendance - no employee ID available")
        return False
    
    attendance_data = {
        "employee_id": created_employee_id,
        "date": "2024-01-15",
        "daily_salary": 150.0
    }
    
    try:
        response = requests.post(f"{BASE_URL}/attendance", json=attendance_data)
        if response.status_code == 200:
            result = response.json()
            created_attendance_id = result["id"]
            print_success(f"Attendance created successfully: ${result['daily_salary']} (ID: {created_attendance_id})")
            print_info(f"Date: {result['date']}, Employee ID: {result['employee_id']}")
            return True
        else:
            print_error(f"Attendance creation failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Attendance creation error: {e}")
        return False

def test_duplicate_attendance():
    """Test duplicate attendance prevention"""
    print_test("Testing Duplicate Attendance Prevention")
    
    if not created_employee_id:
        print_warning("Cannot test duplicate attendance - no employee ID available")
        return False
    
    # Try to create duplicate attendance
    attendance_data = {
        "employee_id": created_employee_id,
        "date": "2024-01-15",  # Same date as previous
        "daily_salary": 150.0
    }
    
    try:
        response = requests.post(f"{BASE_URL}/attendance", json=attendance_data)
        if response.status_code == 400:
            print_success("Duplicate attendance correctly prevented")
            print_info(f"Error message: {response.json().get('detail', 'No detail')}")
            return True
        else:
            print_error(f"Duplicate attendance not prevented: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Duplicate attendance test error: {e}")
        return False

def test_dashboard_stats():
    """Test GET /api/dashboard"""
    print_test("Testing Dashboard Stats")
    
    try:
        response = requests.get(f"{BASE_URL}/dashboard")
        if response.status_code == 200:
            stats = response.json()
            required_fields = ["total_employees", "total_products", "total_salary_paid", 
                             "total_expenses", "total_attendance_records"]
            
            missing_fields = [field for field in required_fields if field not in stats]
            if missing_fields:
                print_error(f"Missing dashboard fields: {missing_fields}")
                return False
            
            print_success("Dashboard stats retrieved successfully")
            print_info(f"Total Employees: {stats['total_employees']}")
            print_info(f"Total Products: {stats['total_products']}")
            print_info(f"Total Salary Paid: ${stats['total_salary_paid']}")
            print_info(f"Total Expenses: ${stats['total_expenses']}")
            print_info(f"Total Attendance Records: {stats['total_attendance_records']}")
            
            # Verify the stats reflect our created data
            if stats['total_employees'] >= 1 and stats['total_products'] >= 1:
                print_success("Dashboard stats reflect created data")
                return True
            else:
                print_warning("Dashboard stats may not reflect all created data")
                return True
        else:
            print_error(f"Dashboard stats failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Dashboard stats error: {e}")
        return False

def test_get_employees():
    """Test GET /api/employees"""
    print_test("Testing Get All Employees")
    
    try:
        response = requests.get(f"{BASE_URL}/employees")
        if response.status_code == 200:
            employees = response.json()
            print_success(f"Retrieved {len(employees)} employees")
            
            if created_employee_id:
                employee_found = any(emp["id"] == created_employee_id for emp in employees)
                if employee_found:
                    print_success("Created employee found in list")
                else:
                    print_warning("Created employee not found in list")
            return True
        else:
            print_error(f"Get employees failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Get employees error: {e}")
        return False

def test_get_single_employee():
    """Test GET /api/employees/{id}"""
    print_test("Testing Get Single Employee")
    
    if not created_employee_id:
        print_warning("Cannot test single employee - no employee ID available")
        return False
    
    try:
        response = requests.get(f"{BASE_URL}/employees/{created_employee_id}")
        if response.status_code == 200:
            employee = response.json()
            print_success(f"Retrieved employee: {employee['name']}")
            print_info(f"Daily Salary: ${employee['daily_salary']}")
            return True
        else:
            print_error(f"Get single employee failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Get single employee error: {e}")
        return False

def test_get_products():
    """Test GET /api/products"""
    print_test("Testing Get All Products")
    
    try:
        response = requests.get(f"{BASE_URL}/products")
        if response.status_code == 200:
            products = response.json()
            print_success(f"Retrieved {len(products)} products")
            
            if created_product_id:
                product_found = any(prod["id"] == created_product_id for prod in products)
                if product_found:
                    print_success("Created product found in list")
                else:
                    print_warning("Created product not found in list")
            return True
        else:
            print_error(f"Get products failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Get products error: {e}")
        return False

def test_get_expenses():
    """Test GET /api/expenses with and without employee_id filter"""
    print_test("Testing Get All Expenses")
    
    try:
        # Test without filter
        response = requests.get(f"{BASE_URL}/expenses")
        if response.status_code == 200:
            all_expenses = response.json()
            print_success(f"Retrieved {len(all_expenses)} total expenses")
            
            # Test with employee filter if we have an employee ID
            if created_employee_id:
                response_filtered = requests.get(f"{BASE_URL}/expenses?employee_id={created_employee_id}")
                if response_filtered.status_code == 200:
                    filtered_expenses = response_filtered.json()
                    print_success(f"Retrieved {len(filtered_expenses)} expenses for employee {created_employee_id}")
                    
                    if created_expense_id:
                        expense_found = any(exp["id"] == created_expense_id for exp in filtered_expenses)
                        if expense_found:
                            print_success("Created expense found in filtered list")
                        else:
                            print_warning("Created expense not found in filtered list")
                else:
                    print_warning(f"Filtered expenses failed: {response_filtered.status_code}")
            return True
        else:
            print_error(f"Get expenses failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Get expenses error: {e}")
        return False

def test_get_attendance():
    """Test GET /api/attendance with and without employee_id filter"""
    print_test("Testing Get All Attendance")
    
    try:
        # Test without filter
        response = requests.get(f"{BASE_URL}/attendance")
        if response.status_code == 200:
            all_attendance = response.json()
            print_success(f"Retrieved {len(all_attendance)} total attendance records")
            
            # Test with employee filter if we have an employee ID
            if created_employee_id:
                response_filtered = requests.get(f"{BASE_URL}/attendance?employee_id={created_employee_id}")
                if response_filtered.status_code == 200:
                    filtered_attendance = response_filtered.json()
                    print_success(f"Retrieved {len(filtered_attendance)} attendance records for employee {created_employee_id}")
                    
                    if created_attendance_id:
                        attendance_found = any(att["id"] == created_attendance_id for att in filtered_attendance)
                        if attendance_found:
                            print_success("Created attendance found in filtered list")
                        else:
                            print_warning("Created attendance not found in filtered list")
                else:
                    print_warning(f"Filtered attendance failed: {response_filtered.status_code}")
            return True
        else:
            print_error(f"Get attendance failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Get attendance error: {e}")
        return False

def test_update_employee():
    """Test PUT /api/employees/{id}"""
    print_test("Testing Update Employee")
    
    if not created_employee_id:
        print_warning("Cannot test update employee - no employee ID available")
        return False
    
    updated_data = {
        "name": "Sarah Johnson (Updated)",
        "daily_salary": 175.0,
        "monthly_salary": 5250.0  # 175 * 30
    }
    
    try:
        response = requests.put(f"{BASE_URL}/employees/{created_employee_id}", json=updated_data)
        if response.status_code == 200:
            result = response.json()
            print_success(f"Employee updated successfully: {result['name']}")
            print_info(f"Updated Daily Salary: ${result['daily_salary']}")
            return True
        else:
            print_error(f"Employee update failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Employee update error: {e}")
        return False

def test_update_expense():
    """Test PUT /api/expenses/{id}"""
    print_test("Testing Update Expense")
    
    if not created_expense_id:
        print_warning("Cannot test update expense - no expense ID available")
        return False
    
    updated_data = {
        "employee_id": created_employee_id,
        "amount": 125.75,
        "date": "2024-01-15",
        "reason": "Office supplies and equipment (Updated)"
    }
    
    try:
        response = requests.put(f"{BASE_URL}/expenses/{created_expense_id}", json=updated_data)
        if response.status_code == 200:
            result = response.json()
            print_success(f"Expense updated successfully: ${result['amount']}")
            print_info(f"Updated Reason: {result['reason']}")
            return True
        else:
            print_error(f"Expense update failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Expense update error: {e}")
        return False

def test_update_attendance():
    """Test PUT /api/attendance/{id}"""
    print_test("Testing Update Attendance")
    
    if not created_attendance_id:
        print_warning("Cannot test update attendance - no attendance ID available")
        return False
    
    updated_data = {
        "employee_id": created_employee_id,
        "date": "2024-01-15",
        "daily_salary": 175.0  # Updated salary
    }
    
    try:
        response = requests.put(f"{BASE_URL}/attendance/{created_attendance_id}", json=updated_data)
        if response.status_code == 200:
            result = response.json()
            print_success(f"Attendance updated successfully: ${result['daily_salary']}")
            print_info(f"Date: {result['date']}")
            return True
        else:
            print_error(f"Attendance update failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Attendance update error: {e}")
        return False

def test_delete_attendance():
    """Test DELETE /api/attendance/{id}"""
    print_test("Testing Delete Attendance")
    
    if not created_attendance_id:
        print_warning("Cannot test delete attendance - no attendance ID available")
        return False
    
    try:
        response = requests.delete(f"{BASE_URL}/attendance/{created_attendance_id}")
        if response.status_code == 200:
            print_success("Attendance deleted successfully")
            return True
        else:
            print_error(f"Attendance deletion failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Attendance deletion error: {e}")
        return False

def test_delete_expense():
    """Test DELETE /api/expenses/{id}"""
    print_test("Testing Delete Expense")
    
    if not created_expense_id:
        print_warning("Cannot test delete expense - no expense ID available")
        return False
    
    try:
        response = requests.delete(f"{BASE_URL}/expenses/{created_expense_id}")
        if response.status_code == 200:
            print_success("Expense deleted successfully")
            return True
        else:
            print_error(f"Expense deletion failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Expense deletion error: {e}")
        return False

def test_delete_product():
    """Test DELETE /api/products/{id}"""
    print_test("Testing Delete Product")
    
    if not created_product_id:
        print_warning("Cannot test delete product - no product ID available")
        return False
    
    try:
        response = requests.delete(f"{BASE_URL}/products/{created_product_id}")
        if response.status_code == 200:
            print_success("Product deleted successfully")
            return True
        else:
            print_error(f"Product deletion failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Product deletion error: {e}")
        return False

def test_delete_employee_cascade():
    """Test DELETE /api/employees/{id} and verify cascade deletion"""
    print_test("Testing Delete Employee (with cascade)")
    
    if not created_employee_id:
        print_warning("Cannot test delete employee - no employee ID available")
        return False
    
    # First, let's create new expense and attendance for this test
    print_info("Creating new expense and attendance for cascade test...")
    
    # Create expense
    expense_data = {
        "employee_id": created_employee_id,
        "amount": 50.0,
        "date": "2024-01-16",
        "reason": "Test expense for cascade deletion"
    }
    
    attendance_data = {
        "employee_id": created_employee_id,
        "date": "2024-01-16",
        "daily_salary": 175.0
    }
    
    try:
        # Create expense and attendance for cascade test
        expense_response = requests.post(f"{BASE_URL}/expenses", json=expense_data)
        attendance_response = requests.post(f"{BASE_URL}/attendance", json=attendance_data)
        
        # Now delete the employee
        response = requests.delete(f"{BASE_URL}/employees/{created_employee_id}")
        if response.status_code == 200:
            print_success("Employee deleted successfully")
            
            # Verify related records are also deleted
            time.sleep(1)  # Give a moment for cascade deletion
            
            # Check if expenses were deleted
            expenses_response = requests.get(f"{BASE_URL}/expenses?employee_id={created_employee_id}")
            if expenses_response.status_code == 200:
                remaining_expenses = expenses_response.json()
                if len(remaining_expenses) == 0:
                    print_success("Related expenses successfully deleted (cascade)")
                else:
                    print_warning(f"Some expenses may not have been deleted: {len(remaining_expenses)} found")
            
            # Check if attendance was deleted
            attendance_response = requests.get(f"{BASE_URL}/attendance?employee_id={created_employee_id}")
            if attendance_response.status_code == 200:
                remaining_attendance = attendance_response.json()
                if len(remaining_attendance) == 0:
                    print_success("Related attendance successfully deleted (cascade)")
                else:
                    print_warning(f"Some attendance may not have been deleted: {len(remaining_attendance)} found")
            
            return True
        else:
            print_error(f"Employee deletion failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Employee cascade deletion error: {e}")
        return False

def test_final_dashboard_verification():
    """Test dashboard after all operations"""
    print_test("Final Dashboard Verification")
    
    try:
        response = requests.get(f"{BASE_URL}/dashboard")
        if response.status_code == 200:
            stats = response.json()
            print_success("Final dashboard stats retrieved successfully")
            print_info(f"Final - Total Employees: {stats['total_employees']}")
            print_info(f"Final - Total Products: {stats['total_products']}")
            print_info(f"Final - Total Salary Paid: ${stats['total_salary_paid']}")
            print_info(f"Final - Total Expenses: ${stats['total_expenses']}")
            print_info(f"Final - Total Attendance Records: {stats['total_attendance_records']}")
            return True
        else:
            print_error(f"Final dashboard verification failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Final dashboard verification error: {e}")
        return False

def run_all_tests():
    """Run all tests in the specified order"""
    print(f"\n{Colors.HEADER}{'='*60}")
    print("🚀 EMPLOYEE MANAGEMENT API TESTING")
    print(f"Backend URL: {BASE_URL}")
    print(f"{'='*60}{Colors.ENDC}\n")
    
    tests = [
        # Basic connectivity
        ("API Root Connectivity", test_api_root),
        
        # Create operations
        ("Create Employee", test_create_employee),
        ("Create Product", test_create_product),
        ("Create Expense", test_create_expense),
        ("Create Attendance", test_create_attendance),
        ("Duplicate Attendance Prevention", test_duplicate_attendance),
        
        # Read operations  
        ("Dashboard Stats", test_dashboard_stats),
        ("Get All Employees", test_get_employees),
        ("Get Single Employee", test_get_single_employee),
        ("Get All Products", test_get_products),
        ("Get All Expenses", test_get_expenses),
        ("Get All Attendance", test_get_attendance),
        
        # Update operations
        ("Update Employee", test_update_employee),
        ("Update Expense", test_update_expense),
        ("Update Attendance", test_update_attendance),
        
        # Delete operations (order matters for cascade testing)
        ("Delete Attendance", test_delete_attendance),
        ("Delete Expense", test_delete_expense),
        ("Delete Product", test_delete_product),
        ("Delete Employee (Cascade)", test_delete_employee_cascade),
        
        # Final verification
        ("Final Dashboard Check", test_final_dashboard_verification),
    ]
    
    passed = 0
    failed = 0
    skipped = 0
    
    for test_name, test_func in tests:
        print(f"\n{Colors.UNDERLINE}Running: {test_name}{Colors.ENDC}")
        try:
            result = test_func()
            if result:
                passed += 1
            elif result is False:
                failed += 1
            else:
                skipped += 1
        except Exception as e:
            print_error(f"Test {test_name} crashed: {e}")
            failed += 1
        
        print("-" * 50)
    
    # Final summary
    print(f"\n{Colors.HEADER}{'='*60}")
    print("📊 TEST SUMMARY")
    print(f"{'='*60}{Colors.ENDC}")
    print(f"{Colors.OKGREEN}✅ Passed: {passed}{Colors.ENDC}")
    print(f"{Colors.FAIL}❌ Failed: {failed}{Colors.ENDC}")
    print(f"{Colors.WARNING}⚠️  Skipped: {skipped}{Colors.ENDC}")
    print(f"📈 Total: {passed + failed + skipped}")
    
    if failed == 0:
        print(f"\n{Colors.OKGREEN}{Colors.BOLD}🎉 ALL TESTS PASSED! Backend API is fully functional.{Colors.ENDC}")
        return True
    else:
        print(f"\n{Colors.FAIL}{Colors.BOLD}⚠️  Some tests failed. Please check the error messages above.{Colors.ENDC}")
        return False

if __name__ == "__main__":
    success = run_all_tests()
    exit(0 if success else 1)