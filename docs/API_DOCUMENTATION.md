# Medical Record System - API Documentation

## Base URL

```
http://localhost:5000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Authentication Endpoints

### POST /auth/login
Login user and return JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "doctor",
      "phone": "1234567890"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### POST /auth/register
Register a new user.

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "password": "password123",
  "first_name": "Jane",
  "last_name": "Smith",
  "role": "patient",
  "phone": "1234567890",
  "date_of_birth": "1990-01-01",
  "gender": "female"
}
```

### GET /auth/me
Get current user profile.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "doctor",
      "phone": "1234567890",
      "address": "123 Main St",
      "date_of_birth": "1980-01-01",
      "gender": "male"
    }
  }
}
```

## User Endpoints

### GET /users
Get all users (Admin only).

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `role`: Filter by role

**Headers:** `Authorization: Bearer <token>`

### GET /users/:id
Get user by ID.

**Headers:** `Authorization: Bearer <token>`

### PUT /users/:id
Update user profile.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "first_name": "Updated",
  "last_name": "Name",
  "phone": "9876543210",
  "address": "New Address"
}
```

## Doctor Endpoints

### GET /doctors
Get all doctors.

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `specialization`: Filter by specialization

**Headers:** `Authorization: Bearer <token>`

### GET /doctors/:id
Get doctor by ID.

**Headers:** `Authorization: Bearer <token>`

### GET /doctors/:id/patients
Get doctor's patients.

**Headers:** `Authorization: Bearer <token>`

### GET /doctors/:id/appointments
Get doctor's appointments.

**Query Parameters:**
- `date`: Filter by date (YYYY-MM-DD)
- `status`: Filter by status

**Headers:** `Authorization: Bearer <token>`

### GET /doctors/specializations
Get all specializations.

**Headers:** `Authorization: Bearer <token>`

## Appointment Endpoints

### GET /appointments
Get all appointments.

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `status`: Filter by status
- `date`: Filter by date

**Headers:** `Authorization: Bearer <token>`

### GET /appointments/:id
Get appointment by ID.

**Headers:** `Authorization: Bearer <token>`

### POST /appointments
Create new appointment.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "patient_id": 1,
  "doctor_id": 1,
  "appointment_date": "2024-01-15T10:00:00Z",
  "reason": "Regular checkup",
  "notes": "Patient reports headache"
}
```

### PUT /appointments/:id
Update appointment.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "status": "confirmed",
  "notes": "Updated notes"
}
```

### GET /appointments/today
Get today's appointments for a doctor.

**Query Parameters:**
- `doctor_id`: Doctor ID (required)

**Headers:** `Authorization: Bearer <token>`

## Prescription Endpoints

### GET /prescriptions
Get all prescriptions.

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `status`: Filter by status
- `patient_id`: Filter by patient

**Headers:** `Authorization: Bearer <token>`

### GET /prescriptions/:id
Get prescription by ID.

**Headers:** `Authorization: Bearer <token>`

### POST /prescriptions
Create new prescription.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "patient_id": 1,
  "doctor_id": 1,
  "medication_name": "Amoxicillin",
  "dosage": "500mg",
  "frequency": "3 times daily",
  "duration": "7 days",
  "instructions": "Take with food"
}
```

### GET /prescriptions/active
Get active prescriptions for a patient.

**Query Parameters:**
- `patient_id`: Patient ID (required)

**Headers:** `Authorization: Bearer <token>`

## Lab Test Endpoints

### GET /lab
Get all lab tests.

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `status`: Filter by status
- `patient_id`: Filter by patient

**Headers:** `Authorization: Bearer <token>`

### GET /lab/:id
Get lab test by ID.

**Headers:** `Authorization: Bearer <token>`

### POST /lab
Create new lab test.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "patient_id": 1,
  "doctor_id": 1,
  "test_name": "Complete Blood Count",
  "test_type": "Hematology",
  "description": "Routine blood test"
}
```

### PUT /lab/:id/results
Update lab test results.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "results": "All values within normal range",
  "normal_range": "RBC: 4.5-5.5, WBC: 4,000-11,000"
}
```

### GET /lab/pending
Get pending lab tests.

**Headers:** `Authorization: Bearer <token>`

### GET /lab/test-types
Get available test types.

**Headers:** `Authorization: Bearer <token>`

## Pharmacy Endpoints

### GET /pharmacy
Get all dispensing records.

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `status`: Filter by status
- `patient_id`: Filter by patient

**Headers:** `Authorization: Bearer <token>`

### GET /pharmacy/:id
Get dispensing record by ID.

**Headers:** `Authorization: Bearer <token>`

### POST /pharmacy
Create new dispensing record.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "prescription_id": 1,
  "patient_id": 1,
  "medication_name": "Amoxicillin",
  "quantity_dispensed": 21,
  "batch_number": "BATCH001",
  "expiry_date": "2025-12-31",
  "notes": "Dispensed as prescribed"
}
```

### PUT /pharmacy/:id/dispense
Mark medication as dispensed.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "quantity_dispensed": 21,
  "batch_number": "BATCH001",
  "expiry_date": "2025-12-31",
  "notes": "Dispensed to patient"
}
```

### GET /pharmacy/pending
Get pending prescriptions for dispensing.

**Headers:** `Authorization: Bearer <token>`

### GET /pharmacy/inventory
Get medication inventory.

**Headers:** `Authorization: Bearer <token>`

## Error Responses

All endpoints may return error responses:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Common HTTP Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (invalid/missing token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `500`: Server Error

## Rate Limiting

API endpoints are rate-limited to 100 requests per 15 minutes per IP address.

## Pagination

List endpoints support pagination with the following response structure:

```json
{
  "success": true,
  "data": {
    "items": [...],
    "total": 100,
    "page": 1,
    "totalPages": 10
  }
}
```

## Role-Based Access

Different user roles have access to different endpoints:

- **Admin**: Full access to all endpoints
- **Doctor**: Patient management, appointments, prescriptions, medical records
- **Nurse**: Patient viewing, appointments, vitals
- **Patient**: Own appointments and records
- **Lab Technician**: Lab tests and results
- **Pharmacist**: Prescriptions and dispensing

## Testing

Use tools like Postman or curl to test endpoints:

```bash
# Example login request
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hospital.com","password":"admin123"}'
```
