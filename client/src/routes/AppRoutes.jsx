import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import DashboardLayout from '../components/layout/DashboardLayout'

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard'
import AdminUsers from '../pages/admin/Users'
import Roles from '../pages/admin/Roles'
import Patients from '../pages/admin/Patients'
import Departments from '../pages/admin/Departments'
import AuditLogs from '../pages/admin/AuditLogs'
import AppointmentManagement from '../pages/admin/AppointmentManagement'
import Reports from '../pages/admin/Reports'
import SystemMonitoring from '../pages/admin/SystemMonitoring'
import SystemConfiguration from '../pages/admin/SystemConfiguration'
import InventoryOversight from '../pages/admin/InventoryOversight'
import DataControl from '../pages/admin/DataControl'

// Doctor Pages
import DoctorDashboard from '../pages/doctor/DoctorDashboard'
import DoctorAppointments from '../pages/doctor/Appointments'
import PatientHistory from '../pages/doctor/PatientHistory'
import Diagnosis from '../pages/doctor/Diagnosis'
import MedicalRecords from '../pages/doctor/MedicalRecords'
import Prescription from '../pages/doctor/Prescription'
import Consultation from '../pages/doctor/Consultation'
import DoctorLabRequest from '../pages/doctor/LabRequest'
import DoctorLabResults from '../pages/doctor/LabResults'

// Nurse Pages
import NurseDashboard from '../pages/nurse/NurseDashboard'
import PatientRegistration from '../pages/nurse/PatientRegistration'
import NurseAppointments from '../pages/nurse/Appointments'
import NurseVitals from '../pages/nurse/Vitals'
import NursePatientRecords from '../pages/nurse/PatientRecords'

// Common Pages
import CommonProfile from '../pages/common/Profile'

// Patient Pages
import PatientDashboardEnhanced from '../pages/patient/PatientDashboardEnhanced'
import PatientProfile from '../pages/patient/Profile'
import PatientAppointments from '../pages/patient/Appointments'
import PatientLabResults from '../pages/patient/LabResults'
import PatientRecords from '../pages/patient/Records'

// Lab Tech Pages
import LabTechDashboard from '../pages/labtech/LabTechDashboard'
import LabRequests from '../pages/labtech/LabRequests'
import LabTests from '../pages/labtech/LabTests'
import PatientTests from '../pages/labtech/PatientTests'
import LabTechResults from '../pages/labtech/LabResults'

// Pharmacist Pages
import PharmacistDashboard from '../pages/pharmacist/PharmacistDashboard'
import DispenseMedicine from '../pages/pharmacist/DispenseMedicine'
import Medications from '../pages/pharmacist/Medications'
import PharmacistInventory from '../pages/pharmacist/Inventory'

// Receptionist Pages
import ReceptionistDashboard from '../pages/receptionist/ReceptionistDashboard'
import RegisterPatient from '../pages/receptionist/RegisterPatient'
import ReceptionistAppointments from '../pages/receptionist/Appointments'
import CheckIn from '../pages/receptionist/CheckIn'
import Queue from '../pages/receptionist/Queue'
import Billing from '../pages/receptionist/Billing'
import ReceptionistReports from '../pages/receptionist/Reports'

const AppRoutes = () => {
  const { user } = useAuth()

  const renderDashboard = () => {
    switch (user?.role) {
      case 'admin':
        return <AdminDashboard />
      case 'doctor':
        return <DoctorDashboard />
      case 'nurse':
        return <NurseDashboard />
      case 'patient':
        return <PatientDashboardEnhanced />
      case 'lab_technician':
        return <LabTechDashboard />
      case 'pharmacist':
        return <PharmacistDashboard />
      case 'receptionist':
        return <ReceptionistDashboard />
      default:
        return <div className="p-6 text-center text-gray-500">Role not recognized</div>
    }
  }

  return (
    <DashboardLayout>
      <Routes>
        {/* Dashboard - All roles */}
        <Route path="/dashboard" element={renderDashboard()} />

        {/* Admin Routes */}
        {user?.role === 'admin' && (
          <>
            <Route path="/profile" element={<CommonProfile />} />
            <Route path="/users" element={<AdminUsers />} />
            <Route path="/roles" element={<Roles />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/departments" element={<Departments />} />
            <Route path="/appointments" element={<AppointmentManagement />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
            <Route path="/audit" element={<AuditLogs />} />
            <Route path="/monitoring" element={<SystemMonitoring />} />
            <Route path="/settings" element={<SystemConfiguration />} />
            <Route path="/config" element={<SystemConfiguration />} />
            <Route path="/inventory" element={<InventoryOversight />} />
            <Route path="/data-control" element={<DataControl />} />
            <Route path="/data" element={<DataControl />} />
          </>
        )}

        {/* Doctor Routes */}
        {user?.role === 'doctor' && (
          <>
            <Route path="/profile" element={<CommonProfile />} />
            <Route path="/appointments" element={<DoctorAppointments />} />
            <Route path="/patients" element={<PatientHistory />} />
            <Route path="/consultation" element={<Consultation />} />
            <Route path="/diagnosis" element={<Diagnosis />} />
            <Route path="/medical-records" element={<MedicalRecords />} />
            <Route path="/prescriptions" element={<Prescription />} />
            <Route path="/lab-request" element={<DoctorLabRequest />} />
            <Route path="/view-lab-results" element={<DoctorLabResults />} />
          </>
        )}

        {/* Nurse Routes */}
        {user?.role === 'nurse' && (
          <>
            <Route path="/profile" element={<CommonProfile />} />
            <Route path="/patients" element={<PatientRegistration />} />
            <Route path="/appointments" element={<NurseAppointments />} />
            <Route path="/vitals" element={<NurseVitals />} />
            <Route path="/patient-records" element={<NursePatientRecords />} />
          </>
        )}

        {/* Patient Routes */}
        {user?.role === 'patient' && (
          <>
            <Route path="/profile" element={<PatientProfile />} />
            <Route path="/appointments" element={<PatientAppointments />} />
            <Route path="/records" element={<PatientRecords />} />
            <Route path="/medical-history" element={<PatientRecords />} />
            <Route path="/lab-results" element={<PatientLabResults />} />
            <Route path="/prescriptions" element={<PatientDashboardEnhanced />} />
            <Route path="/vital-signs" element={<PatientDashboardEnhanced />} />
          </>
        )}

        {/* Lab Technician Routes */}
        {user?.role === 'lab_technician' && (
          <>
            <Route path="/profile" element={<CommonProfile />} />
            <Route path="/lab-requests" element={<LabRequests />} />
            <Route path="/lab-tests" element={<LabTests />} />
            <Route path="/patient-tests" element={<PatientTests />} />
            <Route path="/results" element={<LabTechResults />} />
          </>
        )}

        {/* Pharmacist Routes */}
        {user?.role === 'pharmacist' && (
          <>
            <Route path="/profile" element={<CommonProfile />} />
            <Route path="/prescriptions" element={<DispenseMedicine />} />
            <Route path="/dispense" element={<DispenseMedicine />} />
            <Route path="/medications" element={<Medications />} />
            <Route path="/inventory" element={<PharmacistInventory />} />
          </>
        )}

        {/* Receptionist Routes */}
        {user?.role === 'receptionist' && (
          <>
            <Route path="/profile" element={<CommonProfile />} />
            <Route path="/patients" element={<RegisterPatient />} />
            <Route path="/appointments" element={<ReceptionistAppointments />} />
            <Route path="/check-in" element={<CheckIn />} />
            <Route path="/queue" element={<Queue />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/reports" element={<ReceptionistReports />} />
          </>
        )}

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </DashboardLayout>
  )
}

export default AppRoutes
