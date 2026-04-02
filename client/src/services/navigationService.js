import { useNavigate } from 'react-router-dom'

export const useNavigation = () => {
  const navigate = useNavigate()

  const navigateTo = (path) => {
    navigate(path)
  }

  const navigateToDashboard = () => navigate('/dashboard')
  const navigateToUsers = () => navigate('/users')
  const navigateToAppointments = () => navigate('/appointments')
  const navigateToAuditLogs = () => navigate('/audit-logs')
  const navigateToPatients = () => navigate('/patients')
  const navigateToPrescriptions = () => navigate('/prescriptions')
  const navigateToRecords = () => navigate('/records')
  const navigateToLabResults = () => navigate('/lab-results')
  const navigateToResults = () => navigate('/results')
  const navigateToDispense = () => navigate('/dispense')
  const navigateToLogin = () => navigate('/login')

  return {
    navigateTo,
    navigateToDashboard,
    navigateToUsers,
    navigateToAppointments,
    navigateToAuditLogs,
    navigateToPatients,
    navigateToPrescriptions,
    navigateToRecords,
    navigateToLabResults,
    navigateToResults,
    navigateToDispense,
    navigateToLogin
  }
}

export const roleBasedRoutes = {
  admin: [
    { path: '/dashboard', label: 'Dashboard', component: 'AdminDashboard' },
    { path: '/users', label: 'User Management', component: 'UserManagement' },
    { path: '/appointments', label: 'Appointments', component: 'AppointmentManagement' },
    { path: '/audit-logs', label: 'Audit Logs', component: 'AuditLogs' }
  ],
  doctor: [
    { path: '/dashboard', label: 'Dashboard', component: 'DoctorDashboard' },
    { path: '/patients', label: 'Patient History', component: 'PatientHistory' },
    { path: '/prescriptions', label: 'Prescriptions', component: 'Prescription' }
  ],
  nurse: [
    { path: '/dashboard', label: 'Dashboard', component: 'NurseDashboard' },
    { path: '/patients', label: 'Patient Registration', component: 'PatientRegistration' },
    { path: '/appointments', label: 'Appointment Booking', component: 'AppointmentBooking' }
  ],
  patient: [
    { path: '/dashboard', label: 'Dashboard', component: 'PatientDashboardEnhanced' },
    { path: '/appointments', label: 'Book Appointment', component: 'PatientDashboardEnhanced' },
    { path: '/records', label: 'Medical Records', component: 'PatientDashboardEnhanced' },
    { path: '/prescriptions', label: 'Prescriptions', component: 'PatientDashboardEnhanced' },
    { path: '/lab-results', label: 'Lab Results', component: 'PatientDashboardEnhanced' }
  ],
  lab_technician: [
    { path: '/dashboard', label: 'Dashboard', component: 'LabTechDashboard' },
    { path: '/results', label: 'Lab Results', component: 'LabResults' }
  ],
  pharmacist: [
    { path: '/dashboard', label: 'Dashboard', component: 'PharmacistDashboard' },
    { path: '/dispense', label: 'Dispense Medicine', component: 'DispenseMedicine' }
  ]
}

export const getRoutesForRole = (role) => {
  return roleBasedRoutes[role] || []
}

export const isRouteAccessible = (role, path) => {
  const routes = getRoutesForRole(role)
  return routes.some(route => route.path === path)
}
