# Medical Record System (MRS)

A comprehensive full-stack web-based medical record management system built with React, Node.js, and MySQL.

## Features

- **Role-Based Access Control**: Admin, Doctor, Nurse, Patient, Lab Technician, Pharmacist
- **Secure Authentication**: JWT-based authentication with password hashing
- **Patient Management**: Complete patient records and medical history
- **Appointment System**: Schedule and manage appointments
- **Prescription Management**: Create and manage prescriptions
- **Lab Results**: Laboratory test management and results
- **Pharmacy Integration**: Medication dispensing and tracking
- **Responsive Design**: Modern UI with Tailwind CSS

## Technology Stack

### Frontend
- React 18
- Vite
- React Router
- Axios
- Tailwind CSS
- React Hot Toast

### Backend
- Node.js
- Express.js
- MySQL
- JWT
- bcrypt
- CORS

## Project Structure

```
t-27-e-21/
├── client/        # Frontend (React + Vite)
├── server/        # Backend (Node.js + Express)
├── database/      # SQL files & schema
├── docs/          # Documentation
├── .env
├── package.json
└── README.md
```

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MySQL Server
- npm or yarn

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd t-27-e-21
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install client dependencies
   cd client
   npm install
   
   # Install server dependencies
   cd ../server
   npm install
   ```

3. **Database Setup**
   - Create a MySQL database named `mrs_db`
   - Import the database schema from `database/schema.sql`

4. **Environment Configuration**
   - Copy `.env.example` to `.env` in both client and server directories
   - Configure database connection and JWT secrets

5. **Run the application**
   ```bash
   # Start the backend server (from server directory)
   npm run dev
   
   # Start the frontend (from client directory)
   npm run dev
   ```

## Default Users

After setting up the database, you can login with these default credentials:

- **Admin**: admin@hospital.com / admin123
- **Doctor**: doctor@hospital.com / doctor123
- **Nurse**: nurse@hospital.com / nurse123
- **Patient**: patient@hospital.com / patient123

## API Documentation

API endpoints are documented in the `docs/` directory.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
