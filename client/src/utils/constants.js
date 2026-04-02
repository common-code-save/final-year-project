import adminIcon from '../assets/roles/admin.png'
import doctorIcon from '../assets/roles/doctor.png'
import nurseIcon from '../assets/roles/nurse.png'
import patientIcon from '../assets/roles/patient.png'
import pharmacistIcon from '../assets/roles/pharmacist.png'
import receptionIcon from '../assets/roles/reception.png'
import labtechIcon from '../assets/roles/labtech.png'

// Role Icon Images
export const ROLE_ICONS = {
  admin: adminIcon,
  doctor: doctorIcon,
  nurse: nurseIcon,
  patient: patientIcon,
  pharmacist: pharmacistIcon,
  receptionist: receptionIcon,
  lab_technician: labtechIcon,
}

// API Constants
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
    PROFILE: '/auth/profile',
    CHANGE_PASSWORD: '/auth/change-password',
  },
  USERS: {
    LIST: '/users',
    CREATE: '/users',
    UPDATE: '/users/:id',
    DELETE: '/users/:id',
    STATS: '/users/stats',
  },
  DOCTORS: {
    LIST: '/doctors',
    CREATE: '/doctors',
    UPDATE: '/doctors/:id',
    PATIENTS: '/doctors/:id/patients',
    APPOINTMENTS: '/doctors/:id/appointments',
  },
  APPOINTMENTS: {
    LIST: '/appointments',
    CREATE: '/appointments',
    UPDATE: '/appointments/:id',
    DELETE: '/appointments/:id',
    TODAY: '/appointments/today',
  },
  PRESCRIPTIONS: {
    LIST: '/prescriptions',
    CREATE: '/prescriptions',
    UPDATE: '/prescriptions/:id',
    DELETE: '/prescriptions/:id',
    ACTIVE: '/prescriptions/active',
  },
  LAB_TESTS: {
    LIST: '/lab',
    CREATE: '/lab',
    UPDATE: '/lab/:id',
    RESULTS: '/lab/results',
    PENDING: '/lab/pending',
  },
  PHARMACY: {
    LIST: '/pharmacy',
    CREATE: '/pharmacy',
    UPDATE: '/pharmacy/:id',
    PENDING: '/pharmacy/pending',
    INVENTORY: '/pharmacy/inventory',
  },
}

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  DOCTOR: 'doctor',
  NURSE: 'nurse',
  PATIENT: 'patient',
  LAB_TECHNICIAN: 'lab_technician',
  PHARMACIST: 'pharmacist',
}

// Role Labels
export const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: 'Administrator',
  [USER_ROLES.DOCTOR]: 'Doctor',
  [USER_ROLES.NURSE]: 'Nurse',
  [USER_ROLES.PATIENT]: 'Patient',
  [USER_ROLES.LAB_TECHNICIAN]: 'Lab Technician',
  [USER_ROLES.PHARMACIST]: 'Pharmacist',
}

// Appointment Status
export const APPOINTMENT_STATUS = {
  SCHEDULED: 'scheduled',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
}

// Lab Test Status
export const LAB_TEST_STATUS = {
  ORDERED: 'ordered',
  SAMPLE_COLLECTED: 'sample_collected',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
}

// Prescription Status
export const PRESCRIPTION_STATUS = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
}

// Pharmacy Status
export const PHARMACY_STATUS = {
  DISPENSED: 'dispensed',
  PARTIAL: 'partial',
  PENDING: 'pending',
}

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  INPUT: 'yyyy-MM-dd',
  DATETIME: 'MMM dd, yyyy HH:mm',
}

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
}
