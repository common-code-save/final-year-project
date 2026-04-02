# 🏥 Medical Record System - Full Stack Implementation

Complete medical record management system with React frontend and Node.js/MySQL backend for WampServer.

## 📋 Table of Contents

- [🏗️ System Architecture](#-system-architecture)
- [🛠️ Prerequisites](#️-prerequisites)
- [📁 Project Structure](#-project-structure)
- [🗄️ Database Setup](#️-database-setup)
- [🔧 Backend Setup](#-backend-setup)
- [⚛️ Frontend Setup](#️-frontend-setup)
- [🚀 Running the Application](#-running-the-application)
- [📚 API Documentation](#-api-documentation)
- [🔐 Authentication](#-authentication)
- [👥 Role-Based Access](#-role-based-access)

## 🏗️ System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │  Node.js Backend │    │  MySQL Database  │
│                 │    │                 │    │                 │
│ - User Interfaces │◄──►│ - REST API      │◄──►│ - Data Storage  │
│ - Role-Based UI  │    │ - JWT Auth      │    │ - Relations     │
│ - State Mgmt     │    │ - Validation    │    │ - Constraints   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Prerequisites

### Required Software
1. **WampServer** (for Apache, MySQL, phpMyAdmin)
2. **Node.js** (v16 or higher)
3. **npm** (v8 or higher)
4. **Git** (for version control)

### WampServer Setup
1. Download and install WampServer from https://www.wampserver.com/
2. Start WampServer (green icon in system tray)
3. Ensure MySQL service is running
4. Access phpMyAdmin at: http://localhost/phpmyadmin

## 📁 Project Structure

```
medical-record-system/
├── client/                          # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── doctor/
│   │   │   ├── nurse/
│   │   │   ├── patient/
│   │   │   ├── labtech/
│   │   │   └── pharmacist/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── routes/
│   │   └── services/
│   ├── package.json
│   └── .env
├── server/                          # Node.js Backend
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── patientController.js
│   │   └── ...
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── patientRoutes.js
│   │   └── ...
│   ├── database_setup.sql
│   ├── .env
│   ├── package.json
│   └── server.js
└── README_FULL_STACK.md
```

## 🗄️ Database Setup

### Step 1: Create Database via phpMyAdmin
1. Open phpMyAdmin: http://localhost/phpmyadmin
2. Click "New" to create database
3. Database name: `mrs_db`
4. Collation: `utf8mb4_unicode_ci`

### Step 2: Import SQL Schema
1. Select `mrs_db` database
2. Click "Import" tab
3. Choose file: `server/database_setup.sql`
4. Click "Go" to import

### Step 3: Verify Tables
After import, you should have these tables:
- `users` - System users and authentication
- `patients` - Patient information
- `appointments` - Appointment scheduling
- `medical_records` - Medical history
- `prescriptions` - Medication prescriptions
- `lab_tests` - Laboratory tests
- `pharmacy_dispensing` - Medication dispensing
- `audit_logs` - System activity logs

### Default Users Created
| Username | Password | Role |
|----------|----------|-------|
| admin | admin123 | Administrator |
| doctor1 | admin123 | Doctor |
| nurse1 | admin123 | Nurse |
| labtech1 | admin123 | Lab Technician |
| pharmacist1 | admin123 | Pharmacist |

## 🔧 Backend Setup

### Step 1: Install Dependencies
```bash
cd server
npm install
```

### Step 2: Environment Configuration
Create `.env` file in `server/` directory:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration (WampServer MySQL)
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=mrs_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```

### Step 3: Start Backend Server
```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

Server will start at: http://localhost:5000

## ⚛️ Frontend Setup

### Step 1: Install Dependencies
```bash
cd client
npm install
```

### Step 2: Environment Configuration
Create `.env` file in `client/` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

### Step 3: Start Frontend Server
```bash
cd client
npm run dev
```

Frontend will start at: http://localhost:5173

## 🚀 Running the Application

### Complete Startup Sequence

1. **Start WampServer**
   - Launch WampServer
   - Wait for green icon
   - Verify MySQL is running

2. **Setup Database** (if not done)
   - Import `database_setup.sql` via phpMyAdmin
   - Verify tables are created

3. **Start Backend Server**
   ```bash
   cd server
   npm run dev
   ```
   - Server starts at http://localhost:5000
   - API Health Check: http://localhost:5000/api/health

4. **Start Frontend Server**
   ```bash
   cd client
   npm run dev
   ```
   - Frontend starts at http://localhost:5173
   - Opens automatically in browser

### Access Points

| Component | URL | Description |
|-----------|------|-------------|
| Frontend | http://localhost:5173 | React application |
| Backend API | http://localhost:5000/api | REST API |
| Database Admin | http://localhost/phpmyadmin | phpMyAdmin |
| API Health | http://localhost:5000/api/health | Health check |

## 📚 API Documentation

### Authentication Endpoints

#### POST /api/auth/register
Register new user account.
```json
{
  "username": "newuser",
  "email": "user@example.com",
  "password": "password123",
  "role": "doctor",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

#### POST /api/auth/login
Authenticate user and get JWT token.
```json
{
  "username": "admin",
  "password": "admin123"
}
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "username": "admin",
      "role": "admin",
      "first_name": "System",
      "last_name": "Administrator"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### GET /api/auth/profile
Get current user profile (requires JWT token).

#### PUT /api/auth/profile
Update user profile (requires JWT token).

### Patient Endpoints

#### GET /api/patients
Get all patients with pagination and search.
```
GET /api/patients?page=1&limit=10&search=john
```

#### POST /api/patients
Create new patient (requires authentication).
```json
{
  "mrn": "MRN001",
  "firstName": "John",
  "lastName": "Doe",
  "dateOfBirth": "1990-01-15",
  "gender": "male",
  "email": "john.doe@example.com",
  "phone": "+1234567890",
  "bloodType": "O+",
  "allergies": "Penicillin",
  "emergencyContactName": "Jane Doe",
  "emergencyContactPhone": "+1234567891"
}
```

#### GET /api/patients/:id
Get patient by ID.

#### PUT /api/patients/:id
Update patient information.

#### DELETE /api/patients/:id
Delete patient (admin only).

#### GET /api/patients/:id/medical-records
Get patient medical records.

#### GET /api/patients/:id/appointments
Get patient appointments.

## 🔐 Authentication

### JWT Token Usage
Include JWT token in Authorization header:
```
Authorization: Bearer <token>
```

### Token Structure
```json
{
  "userId": 1,
  "iat": 1642694400,
  "exp": 1643299200
}
```

### Token Expiration
- Default: 7 days
- Configurable via `JWT_EXPIRE` environment variable

## 👥 Role-Based Access

### User Roles and Permissions

| Role | Permissions |
|------|-------------|
| **Admin** | manage_users, manage_patients, manage_appointments, view_reports, manage_system, view_audit_logs |
| **Doctor** | view_patients, manage_medical_records, create_prescriptions, view_lab_results, manage_appointments |
| **Nurse** | register_patients, manage_appointments, record_vitals, administer_medications, view_patient_records |
| **Patient** | view_own_records, book_appointments, view_own_prescriptions, view_own_lab_results, update_profile |
| **Lab Technician** | view_tests, enter_results, manage_equipment, view_test_orders |
| **Pharmacist** | view_prescriptions, dispense_medication, manage_inventory, view_dispensing_records |

### Middleware Protection
Routes are protected using role-based middleware:
```javascript
// Require authentication
router.get('/protected', authenticateToken, controller.handler);

// Require specific role
router.get('/admin-only', authenticateToken, requireRole(['admin']), controller.handler);

// Require specific permission
router.get('/can-manage-users', authenticateToken, requirePermission('manage_users'), controller.handler);
```

## 🔄 Development Workflow

### Making Changes
1. **Database Changes**: Update `database_setup.sql`
2. **Backend Changes**: Update controllers, routes, models
3. **Frontend Changes**: Update components, pages, services

### Testing
```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

### Production Deployment
1. Set `NODE_ENV=production`
2. Use strong JWT secrets
3. Enable HTTPS
4. Configure proper CORS origins
5. Set up database backups
6. Enable logging and monitoring

## 🐛 Troubleshooting

### Common Issues

#### Database Connection Failed
- Ensure WampServer MySQL service is running
- Check database credentials in `.env`
- Verify database exists in phpMyAdmin
- Check MySQL port (default: 3306)

#### Frontend Cannot Connect to Backend
- Verify backend server is running
- Check API URL in frontend `.env`
- Ensure CORS is properly configured
- Check for firewall blocking

#### Authentication Issues
- Verify JWT secret is same on both ends
- Check token expiration
- Ensure proper token format in headers
- Verify user is active in database

#### Permission Errors
- Check user role in database
- Verify role-based middleware configuration
- Ensure proper route protection

### Debug Mode
Set `NODE_ENV=development` for detailed error messages and stack traces.

## 📊 Monitoring & Logging

### Server Logs
- Request logging with Morgan
- Error logging with stack traces
- Database query logging
- Authentication activity logging

### Database Logs
- All user actions logged in `audit_logs` table
- Track CRUD operations
- IP address and user agent tracking

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Input validation and sanitization
- SQL injection prevention
- XSS protection with Helmet
- CORS configuration
- Rate limiting capabilities
- Audit logging
- Secure password policies

## 📈 Performance Optimizations

- Database connection pooling
- Query optimization with indexes
- Pagination for large datasets
- Caching strategies
- Lazy loading in frontend
- Code splitting and bundling
- Image optimization
- API response compression

## 🚀 Future Enhancements

- Real-time notifications with WebSockets
- File upload for medical documents
- SMS/email notifications
- Advanced reporting and analytics
- Mobile app integration
- Telemedicine features
- AI-powered diagnostics assistance
- Blockchain for medical records security

---

## 📞 Support

For issues and support:
1. Check this README for common solutions
2. Review error logs in console
3. Verify database connection
4. Test API endpoints individually
5. Check network connectivity

**Happy Coding! 🏥💻**
