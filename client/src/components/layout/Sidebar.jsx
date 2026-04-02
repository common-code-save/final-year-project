import React, { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useNotifications } from '../../context/NotificationContext'
import {
  Home,
  Users,
  Calendar,
  FileText,
  TestTube,
  Pill,
  Settings,
  Shield,
  BarChart3,
  Monitor,
  Database,
  Package,
  Building,
  LogOut,
  UserPlus,
  ShieldCheck,
  HeartPulse,
  ClipboardList,
  Beaker,
  UserCircle,
  Stethoscope,
  BookOpen,
  UserCheck,
  DollarSign,
  ListOrdered,
  Truck
} from 'lucide-react'
import { clsx } from 'clsx'
import logo from '../../assets/logo.png'
import { ROLE_ICONS } from '../../utils/constants'

const Sidebar = ({ isOpen }) => {
  const { user, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const location = useLocation()
  const navigate = useNavigate()
  const [clickedItem, setClickedItem] = useState(null)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleItemClick = (path) => {
    setClickedItem(path)
    setTimeout(() => setClickedItem(null), 2000)
  }

  const getNavItems = () => {
    switch (user?.role) {
      case 'admin':
        return [
          { icon: Home, label: 'Dashboard', path: '/dashboard' },
          { icon: UserCircle, label: 'My Profile', path: '/profile' },
          { icon: Users, label: 'User Management', path: '/users' },
          { icon: Shield, label: 'Role & Permission Management', path: '/roles' },
          { icon: FileText, label: 'Patient Records', path: '/patients' },
          { icon: Building, label: 'Departments', path: '/departments' },
          { icon: Monitor, label: 'System Monitoring', path: '/monitoring' },
          { icon: BarChart3, label: 'Reports & Analytics', path: '/reports' },
          { icon: ShieldCheck, label: 'Audit Logs', path: '/audit-logs' },
          { icon: Settings, label: 'System Configuration', path: '/settings' },
          { icon: Package, label: 'Inventory Oversight', path: '/inventory' },
          { icon: Database, label: 'Data Control', path: '/data-control' },
        ]

      case 'doctor':
        return [
          { icon: Home, label: 'Dashboard', path: '/dashboard' },
          { icon: UserCircle, label: 'My Profile', path: '/profile' },
          { icon: Calendar, label: 'Appointments', path: '/appointments' },
          { icon: Stethoscope, label: 'Consultation', path: '/consultation' },
          { icon: Users, label: 'Patients', path: '/patients' },
          { icon: ClipboardList, label: 'Diagnosis', path: '/diagnosis' },
          { icon: FileText, label: 'Medical Records', path: '/medical-records' },
          { icon: Pill, label: 'Prescriptions', path: '/prescriptions' },
          { icon: TestTube, label: 'Lab Request', path: '/lab-request' },
          { icon: Beaker, label: 'View Lab Results', path: '/view-lab-results' },
        ]

      case 'nurse':
        return [
          { icon: Home, label: 'Dashboard', path: '/dashboard' },
          { icon: UserCircle, label: 'My Profile', path: '/profile' },
          { icon: Calendar, label: 'Appointments', path: '/appointments' },
          { icon: HeartPulse, label: 'Vitals & Intake', path: '/vitals' },
          { icon: FileText, label: 'Patient Records', path: '/patient-records' },
        ]

      case 'lab_technician':
        return [
          { icon: Home, label: 'Dashboard', path: '/dashboard' },
          { icon: UserCircle, label: 'My Profile', path: '/profile' },
          { icon: ClipboardList, label: 'Lab Requests', path: '/lab-requests' },
          { icon: Beaker, label: 'Lab Tests', path: '/lab-tests' },
          { icon: FileText, label: 'Lab Results', path: '/results' },
          { icon: TestTube, label: 'Patient Tests', path: '/patient-tests' },
        ]

      case 'pharmacist':
        return [
          { icon: Home, label: 'Dashboard', path: '/dashboard' },
          { icon: UserCircle, label: 'My Profile', path: '/profile' },
          { icon: Truck, label: 'Dispensing', path: '/dispense' },
          { icon: FileText, label: 'Prescriptions', path: '/prescriptions' },
          { icon: Pill, label: 'Medications', path: '/medications' },
          { icon: Package, label: 'Inventory', path: '/inventory' },
        ]

      case 'receptionist':
        return [
          { icon: Home, label: 'Dashboard', path: '/dashboard' },
          { icon: UserCircle, label: 'My Profile', path: '/profile' },
          { icon: UserPlus, label: 'Register Patient', path: '/patients' },
          { icon: Calendar, label: 'Appointments', path: '/appointments' },
          { icon: UserCheck, label: 'Check-In', path: '/check-in' },
          { icon: ListOrdered, label: 'Patient Queue', path: '/queue' },
          { icon: DollarSign, label: 'Billing', path: '/billing' },
          { icon: BarChart3, label: 'Reports', path: '/reports' },
        ]

      case 'patient':
        return [
          { icon: Home, label: 'Dashboard', path: '/dashboard' },
          { icon: UserCircle, label: 'My Profile', path: '/profile' },
          { icon: Calendar, label: 'View Appointments', path: '/appointments' },
          { icon: Stethoscope, label: 'Medical History', path: '/medical-history' },
          { icon: BookOpen, label: 'Medical Records', path: '/records' },
          { icon: Pill, label: 'Prescriptions', path: '/prescriptions' },
          { icon: TestTube, label: 'Lab Results', path: '/lab-results' },
          { icon: HeartPulse, label: 'Vital Signs', path: '/vital-signs' },
        ]

      default:
        return []
    }
  }

  const navItems = getNavItems()

  const roleColors = {
    admin: { accent: 'blue', bg: 'bg-blue-500', text: 'text-blue-600', bgLight: 'bg-blue-50', ring: 'ring-blue-500', border: 'border-blue-500', gradient: 'from-blue-500 to-blue-600' },
    doctor: { accent: 'blue', bg: 'bg-blue-500', text: 'text-blue-600', bgLight: 'bg-blue-50', ring: 'ring-blue-500', border: 'border-blue-500', gradient: 'from-blue-500 to-blue-600' },
    nurse: { accent: 'blue', bg: 'bg-blue-500', text: 'text-blue-600', bgLight: 'bg-blue-50', ring: 'ring-blue-500', border: 'border-blue-500', gradient: 'from-blue-400 to-blue-500' },
    patient: { accent: 'blue', bg: 'bg-blue-500', text: 'text-blue-600', bgLight: 'bg-blue-50', ring: 'ring-blue-500', border: 'border-blue-500', gradient: 'from-blue-400 to-blue-500' },
    lab_technician: { accent: 'blue', bg: 'bg-blue-500', text: 'text-blue-600', bgLight: 'bg-blue-50', ring: 'ring-blue-500', border: 'border-blue-500', gradient: 'from-blue-400 to-blue-500' },
    pharmacist: { accent: 'blue', bg: 'bg-blue-500', text: 'text-blue-600', bgLight: 'bg-blue-50', ring: 'ring-blue-500', border: 'border-blue-500', gradient: 'from-blue-400 to-blue-500' },
    receptionist: { accent: 'blue', bg: 'bg-blue-500', text: 'text-blue-600', bgLight: 'bg-blue-50', ring: 'ring-blue-500', border: 'border-blue-500', gradient: 'from-blue-400 to-blue-500' }
  }

  const colors = roleColors[user?.role] || roleColors.admin

  return (
    <div className={clsx(
      'fixed inset-y-0 left-0 z-50 w-72 flex flex-col',
      'bg-white/95 backdrop-blur-xl shadow-2xl',
      'transform transition-all duration-300 ease-in-out',
      'lg:translate-x-0',
      isOpen ? 'translate-x-0' : '-translate-x-full'
    )}
    style={{ boxShadow: '4px 0 24px rgba(0, 0, 0, 0.06), 1px 0 0 rgba(0, 0, 0, 0.03)' }}
    >
      {/* Logo Header */}
      <div className={clsx(
        'flex items-center justify-center h-[72px] px-4 relative overflow-hidden',
        'bg-gradient-to-r',
        user?.role === 'admin' ? 'from-blue-600 via-blue-500 to-blue-700' :
        user?.role === 'doctor' ? 'from-blue-600 via-blue-500 to-blue-700' :
        user?.role === 'nurse' ? 'from-blue-500 via-blue-400 to-blue-600' :
        user?.role === 'patient' ? 'from-blue-500 via-blue-400 to-blue-600' :
        user?.role === 'lab_technician' ? 'from-blue-500 via-blue-400 to-blue-600' :
        user?.role === 'pharmacist' ? 'from-blue-500 via-blue-400 to-blue-600' :
        user?.role === 'receptionist' ? 'from-blue-500 via-blue-400 to-blue-600' :
        'from-blue-600 via-blue-500 to-blue-600'
      )}>
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-sm" />
        <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-sm" />
        <div className="absolute top-1/2 left-1/4 w-12 h-12 bg-white/5 rounded-full -translate-y-1/2" />
        
        <div className="relative flex items-center gap-3">
          <img src={logo} alt="MRS Logo" className="h-9 w-9 object-contain" />
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">MRS</h1>
            <p className="text-[10px] text-white/60 font-medium -mt-0.5 tracking-widest uppercase">Medical Records</p>
          </div>
        </div>
      </div>

      {/* User Profile Section */}
      <div className="p-4 border-b border-gray-100/80">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50/80 transition-colors duration-200">
          {user?.profile_picture ? (
            <img
              src={`http://localhost:5000${user.profile_picture}`}
              alt="Profile"
              className="w-11 h-11 rounded-xl object-cover shadow-md"
            />
          ) : ROLE_ICONS[user?.role] ? (
            <img
              src={ROLE_ICONS[user.role]}
              alt={user?.role}
              className="w-11 h-11 rounded-xl object-cover shadow-md"
            />
          ) : (
            <div className={clsx(
              'w-11 h-11 rounded-xl flex items-center justify-center',
              'bg-gradient-to-br shadow-md',
              colors.gradient
            )}>
              <span className="text-white text-sm font-bold">
                {user?.first_name?.[0]}{user?.last_name?.[0]}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">
              {user?.first_name} {user?.last_name}
            </p>
            <div className="flex items-center gap-1.5">
              <div className={clsx('w-2 h-2 rounded-full animate-pulse-soft', colors.bg)} />
              <p className={clsx('text-xs font-medium capitalize', colors.text)}>
                {user?.role?.replace('_', ' ')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-3 px-3">
        <div className="mb-2 px-3">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Navigation</p>
        </div>
        <nav className="space-y-0.5">
          {navItems.map((item) => {
            const isItemActive = location.pathname === item.path.split('?')[0]
            const wasClicked = clickedItem === item.path

            return (
              <NavLink
                key={item.path + item.label}
                to={item.path}
                onClick={() => handleItemClick(item.path)}
                className={clsx(
                  'flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 group relative overflow-hidden',
                  isItemActive
                    ? `${colors.bgLight} ${colors.text} shadow-sm`
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                {/* Active indicator line */}
                {isItemActive && (
                  <div className={clsx(
                    'absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full',
                    colors.bg
                  )} />
                )}
                
                {/* Hover gradient */}
                {!isItemActive && (
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300
                    bg-gradient-to-r from-gray-100/50 to-transparent" />
                )}
                
                <item.icon className={clsx(
                  'mr-3 h-5 w-5 flex-shrink-0 transition-all duration-200 relative z-10',
                  isItemActive ? `${colors.text} scale-110` : 'text-gray-400 group-hover:text-gray-600 group-hover:scale-105'
                )} />
                <span className="truncate relative z-10">{item.label}</span>
                
                {wasClicked && (
                  <span className={clsx(
                    'absolute right-3 w-2 h-2 rounded-full animate-pingOnce',
                    colors.bg
                  )} />
                )}
                {isItemActive && (
                  <span className={clsx(
                    'absolute right-3 w-1.5 h-1.5 rounded-full',
                    colors.bg
                  )} />
                )}
                {!isItemActive && unreadCount > 0 && item.label === 'Dashboard' && (
                  <span className="absolute right-3 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[9px] font-bold text-white bg-red-500 rounded-full animate-notification-blink">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* Logout Section */}
      <div className="p-4 border-t border-gray-100/80">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-3 py-2.5 text-sm font-medium text-red-500 rounded-xl
            hover:bg-red-50 hover:text-red-600 transition-all duration-200 group relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300
            bg-gradient-to-r from-red-50/50 to-transparent" />
          <LogOut className="mr-3 h-5 w-5 flex-shrink-0 group-hover:rotate-12 transition-transform relative z-10" />
          <span className="relative z-10">Logout</span>
        </button>
      </div>
    </div>
  )
}

export default Sidebar
