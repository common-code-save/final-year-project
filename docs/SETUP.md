# Medical Record System - Setup Guide

This guide will help you set up and run the Medical Record System (MRS) on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **MySQL Server** (v8.0 or higher)
- **npm** or **yarn**
- **Git**

## Project Structure

```
t-27-e-21/
├── client/        # React frontend
├── server/        # Node.js backend
├── database/      # Database schema
├── docs/          # Documentation
├── .env
├── package.json
└── README.md
```

## Step-by-Step Setup

### 1. Database Setup

1. **Install MySQL** if not already installed
2. **Create Database**:
   ```sql
   CREATE DATABASE mrs_db;
   ```

3. **Import Schema**:
   ```bash
   mysql -u root -p mrs_db < database/schema.sql
   ```

### 2. Backend Setup

1. **Navigate to server directory**:
   ```bash
   cd server
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file**:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # Database Configuration
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=mrs_db

   # JWT Configuration
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=7d

   # CORS Configuration
   FRONTEND_URL=http://localhost:3000
   ```

### 3. Frontend Setup

1. **Navigate to client directory**:
   ```bash
   cd client
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file**:
   ```env
   # API Configuration
   VITE_API_URL=http://localhost:5000/api

   # App Configuration
   VITE_APP_NAME=Medical Record System
   VITE_APP_VERSION=1.0.0
   ```

### 4. Running the Application

#### Method 1: Using Root Package Scripts

1. **From root directory**, install all dependencies:
   ```bash
   npm run install-all
   ```

2. **Start both servers**:
   ```bash
   npm run dev
   ```

#### Method 2: Manual Start

1. **Start Backend** (from server directory):
   ```bash
   npm run dev
   ```

2. **Start Frontend** (from client directory):
   ```bash
   npm run dev
   ```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

## Default Login Credentials

The system comes with pre-configured demo users:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hospital.com | admin123 |
| Doctor | doctor@hospital.com | doctor123 |
| Nurse | nurse@hospital.com | nurse123 |
| Patient | patient@hospital.com | patient123 |
| Lab Tech | lab@hospital.com | lab123 |
| Pharmacist | pharmacy@hospital.com | pharm123 |

## Features by Role

### Admin
- User management
- System reports
- Dashboard statistics

### Doctor
- Patient management
- Appointment scheduling
- Medical records
- Prescriptions
- Diagnosis

### Nurse
- Patient information
- Appointment viewing
- Vitals recording

### Patient
- Personal dashboard
- Appointment booking
- Medical records viewing

### Lab Technician
- Test ordering
- Result entry
- Lab statistics

### Pharmacist
- Prescription viewing
- Medication dispensing
- Inventory management

## Troubleshooting

### Common Issues

1. **Database Connection Error**:
   - Check MySQL server is running
   - Verify database credentials in `.env`
   - Ensure database `mrs_db` exists

2. **Port Already in Use**:
   - Change port in `.env` files
   - Kill processes using the ports:
     ```bash
     # Kill process on port 3000
     npx kill-port 3000
     # Kill process on port 5000
     npx kill-port 5000
     ```

3. **CORS Errors**:
   - Verify `FRONTEND_URL` in server `.env`
   - Check backend is running on correct port

4. **Module Not Found**:
   - Run `npm install` in respective directories
   - Clear node_modules and reinstall:
     ```bash
     rm -rf node_modules package-lock.json
     npm install
     ```

### Development Tips

1. **Hot Reload**: Both frontend and backend support hot reload during development
2. **API Testing**: Use tools like Postman to test API endpoints
3. **Database Queries**: Use MySQL Workbench or similar tools for database management
4. **Logs**: Check console for error messages and debugging information

## Production Deployment

For production deployment:

1. **Environment Variables**: Set production values in `.env`
2. **Database**: Use production MySQL instance
3. **Build Frontend**: 
   ```bash
   cd client && npm run build
   ```
4. **Security**: 
   - Use strong JWT secrets
   - Enable HTTPS
   - Configure firewall rules
   - Regular database backups

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the code comments
3. Check the database schema in `database/schema.sql`
4. Verify API endpoints in the route files

## Next Steps

After successful setup:
1. Explore different user roles
2. Test appointment booking
3. Try prescription management
4. Review lab test workflows
5. Check pharmacy dispensing process

Enjoy using the Medical Record System!
