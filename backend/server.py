from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Pydantic Models
class Product(BaseModel):
    name: str
    price: float
    category: str
    image: str  # base64 encoded
    created_at: Optional[datetime] = Field(default_factory=datetime.utcnow)

class ProductResponse(Product):
    id: str

class Employee(BaseModel):
    name: str
    daily_salary: float
    monthly_salary: float
    created_at: Optional[datetime] = Field(default_factory=datetime.utcnow)

class EmployeeResponse(Employee):
    id: str

class Expense(BaseModel):
    employee_id: str
    amount: float
    date: str
    reason: str
    created_at: Optional[datetime] = Field(default_factory=datetime.utcnow)

class ExpenseResponse(Expense):
    id: str

class Attendance(BaseModel):
    employee_id: str
    date: str
    daily_salary: float
    created_at: Optional[datetime] = Field(default_factory=datetime.utcnow)

class AttendanceResponse(Attendance):
    id: str

class Settings(BaseModel):
    pin_code: str

# Helper function to convert ObjectId to string
def serialize_doc(doc):
    if doc and "_id" in doc:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
    return doc

# Routes
@api_router.get("/")
async def root():
    return {"message": "Employee Management API"}

# Product Routes
@api_router.post("/products", response_model=ProductResponse)
async def create_product(product: Product):
    result = await db.products.insert_one(product.dict())
    created_product = await db.products.find_one({"_id": result.inserted_id})
    return serialize_doc(created_product)

@api_router.get("/products", response_model=List[ProductResponse])
async def get_products():
    products = await db.products.find().to_list(1000)
    return [serialize_doc(p) for p in products]

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str):
    result = await db.products.delete_one({"_id": ObjectId(product_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted"}

# Employee Routes
@api_router.post("/employees", response_model=EmployeeResponse)
async def create_employee(employee: Employee):
    result = await db.employees.insert_one(employee.dict())
    created_employee = await db.employees.find_one({"_id": result.inserted_id})
    return serialize_doc(created_employee)

@api_router.get("/employees", response_model=List[EmployeeResponse])
async def get_employees():
    employees = await db.employees.find().to_list(1000)
    return [serialize_doc(e) for e in employees]

@api_router.get("/employees/{employee_id}", response_model=EmployeeResponse)
async def get_employee(employee_id: str):
    employee = await db.employees.find_one({"_id": ObjectId(employee_id)})
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    return serialize_doc(employee)

@api_router.put("/employees/{employee_id}", response_model=EmployeeResponse)
async def update_employee(employee_id: str, employee: Employee):
    result = await db.employees.update_one(
        {"_id": ObjectId(employee_id)},
        {"$set": employee.dict()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Employee not found")
    updated_employee = await db.employees.find_one({"_id": ObjectId(employee_id)})
    return serialize_doc(updated_employee)

@api_router.delete("/employees/{employee_id}")
async def delete_employee(employee_id: str):
    result = await db.employees.delete_one({"_id": ObjectId(employee_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Employee not found")
    # Also delete related expenses and attendance
    await db.expenses.delete_many({"employee_id": employee_id})
    await db.attendance.delete_many({"employee_id": employee_id})
    return {"message": "Employee deleted"}

# Expense Routes
@api_router.post("/expenses", response_model=ExpenseResponse)
async def create_expense(expense: Expense):
    result = await db.expenses.insert_one(expense.dict())
    created_expense = await db.expenses.find_one({"_id": result.inserted_id})
    return serialize_doc(created_expense)

@api_router.get("/expenses", response_model=List[ExpenseResponse])
async def get_expenses(employee_id: Optional[str] = None):
    query = {"employee_id": employee_id} if employee_id else {}
    expenses = await db.expenses.find(query).to_list(1000)
    return [serialize_doc(e) for e in expenses]

@api_router.put("/expenses/{expense_id}", response_model=ExpenseResponse)
async def update_expense(expense_id: str, expense: Expense):
    result = await db.expenses.update_one(
        {"_id": ObjectId(expense_id)},
        {"$set": expense.dict()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Expense not found")
    updated_expense = await db.expenses.find_one({"_id": ObjectId(expense_id)})
    return serialize_doc(updated_expense)

@api_router.delete("/expenses/{expense_id}")
async def delete_expense(expense_id: str):
    result = await db.expenses.delete_one({"_id": ObjectId(expense_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "Expense deleted"}

# Attendance Routes
@api_router.post("/attendance", response_model=AttendanceResponse)
async def create_attendance(attendance: Attendance):
    # Check if attendance already exists for this employee and date
    existing = await db.attendance.find_one({
        "employee_id": attendance.employee_id,
        "date": attendance.date
    })
    if existing:
        raise HTTPException(status_code=400, detail="Attendance already marked for this date")
    
    result = await db.attendance.insert_one(attendance.dict())
    created_attendance = await db.attendance.find_one({"_id": result.inserted_id})
    return serialize_doc(created_attendance)

@api_router.get("/attendance", response_model=List[AttendanceResponse])
async def get_attendance(employee_id: Optional[str] = None):
    query = {"employee_id": employee_id} if employee_id else {}
    attendance = await db.attendance.find(query).to_list(1000)
    return [serialize_doc(a) for a in attendance]

@api_router.put("/attendance/{attendance_id}", response_model=AttendanceResponse)
async def update_attendance(attendance_id: str, attendance: Attendance):
    result = await db.attendance.update_one(
        {"_id": ObjectId(attendance_id)},
        {"$set": attendance.dict()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Attendance not found")
    updated_attendance = await db.attendance.find_one({"_id": ObjectId(attendance_id)})
    return serialize_doc(updated_attendance)

@api_router.delete("/attendance/{attendance_id}")
async def delete_attendance(attendance_id: str):
    result = await db.attendance.delete_one({"_id": ObjectId(attendance_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Attendance not found")
    return {"message": "Attendance deleted"}

# Settings Routes
@api_router.post("/settings")
async def save_settings(settings: Settings):
    await db.settings.delete_many({})  # Delete existing settings
    result = await db.settings.insert_one(settings.dict())
    return {"message": "Settings saved"}

@api_router.get("/settings")
async def get_settings():
    settings = await db.settings.find_one({})
    if settings:
        return serialize_doc(settings)
    return {"pin_code": ""}

# Dashboard Stats
@api_router.get("/dashboard")
async def get_dashboard_stats():
    total_employees = await db.employees.count_documents({})
    total_products = await db.products.count_documents({})
    
    # Calculate total salary paid (sum of all attendance)
    attendance_list = await db.attendance.find().to_list(10000)
    total_salary_paid = sum([a.get("daily_salary", 0) for a in attendance_list])
    
    # Calculate total expenses
    expenses_list = await db.expenses.find().to_list(10000)
    total_expenses = sum([e.get("amount", 0) for e in expenses_list])
    
    return {
        "total_employees": total_employees,
        "total_products": total_products,
        "total_salary_paid": total_salary_paid,
        "total_expenses": total_expenses,
        "total_attendance_records": len(attendance_list)
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()