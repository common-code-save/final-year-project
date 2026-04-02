import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useNotifications } from '../../context/NotificationContext'
import {
  Menu,
  X,
  Bell,
  Search,
  ChevronDown,
  User,
  Calendar,
  FileText,
  TestTube,
  Pill,
  Users,
  Building,
  BarChart3,
  Shield,
  Package,
  HeartPulse,
  Stethoscope,
  ClipboardList,
  UserCheck
} from 'lucide-react'
import Button from '../common/Button'
import NotificationDropdown from '../common/NotificationDropdown'
import { ROLE_ICONS } from '../../utils/constants'

const Navbar = ({ sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { unreadCount } = useNotifications()
  const [searchQuery, setSearchQuery] = useState('')
  const [showResults, setShowResults] = useState(false)
  const [activeFilter, setActiveFilter] = useState('all')
  const [showNotifications, setShowNotifications] = useState(false)
  const searchRef = useRef(null)

  const getSearchItems = () => {
    const common = [
      { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: BarChart3, category: 'navigation' },
    ]

    switch (user?.role) {
      case 'admin':
        return [
          ...common,
          { id: 'users', label: 'User Management', path: '/users', icon: Users, category: 'users' },
          { id: 'roles', label: 'Role & Permission Management', path: '/roles', icon: Shield, category: 'users' },
          { id: 'patients', label: 'Patient Records', path: '/patients', icon: FileText, category: 'patients' },
          { id: 'departments', label: 'Departments', path: '/departments', icon: Building, category: 'system' },
          { id: 'appointments', label: 'Appointment Management', path: '/appointments', icon: Calendar, category: 'appointments' },
          { id: 'reports', label: 'Reports & Analytics', path: '/reports', icon: BarChart3, category: 'reports' },
          { id: 'audit-logs', label: 'Audit Logs', path: '/audit-logs', icon: Shield, category: 'system' },
          { id: 'monitoring', label: 'System Monitoring', path: '/monitoring', icon: BarChart3, category: 'system' },
          { id: 'settings', label: 'System Configuration', path: '/settings', icon: Shield, category: 'system' },
          { id: 'inventory', label: 'Inventory Oversight', path: '/inventory', icon: Package, category: 'system' },
          { id: 'data-control', label: 'Data Control', path: '/data-control', icon: Shield, category: 'system' },
        ]
      case 'doctor':
        return [
          ...common,
          { id: 'appointments', label: 'Appointments', path: '/appointments', icon: Calendar, category: 'appointments' },
          { id: 'consultation', label: 'Patient Consultation', path: '/consultation', icon: Stethoscope, category: 'patients' },
          { id: 'patients', label: 'Patient History', path: '/patients', icon: Users, category: 'patients' },
          { id: 'diagnosis', label: 'Diagnosis', path: '/diagnosis', icon: Stethoscope, category: 'patients' },
          { id: 'medical-records', label: 'Medical Records', path: '/medical-records', icon: FileText, category: 'records' },
          { id: 'prescriptions', label: 'Prescriptions', path: '/prescriptions', icon: Pill, category: 'prescriptions' },
        ]
      case 'nurse':
        return [
          ...common,
          { id: 'patients', label: 'Patient Registration', path: '/patients', icon: User, category: 'patients' },
          { id: 'appointments', label: 'Appointments', path: '/appointments', icon: Calendar, category: 'appointments' },
          { id: 'vitals', label: 'Vitals & Intake', path: '/vitals', icon: HeartPulse, category: 'patients' },
          { id: 'patient-records', label: 'Patient Records', path: '/patient-records', icon: FileText, category: 'records' },
        ]
      case 'patient':
        return [
          ...common,
          { id: 'profile', label: 'My Profile', path: '/profile', icon: User, category: 'profile' },
          { id: 'appointments', label: 'Book Appointment', path: '/appointments', icon: Calendar, category: 'appointments' },
          { id: 'records', label: 'Medical Records', path: '/records', icon: FileText, category: 'records' },
          { id: 'lab-results', label: 'Lab Results', path: '/lab-results', icon: TestTube, category: 'lab' },
          { id: 'prescriptions', label: 'Prescriptions', path: '/prescriptions', icon: Pill, category: 'prescriptions' },
        ]
      case 'lab_technician':
        return [
          ...common,
          { id: 'lab-requests', label: 'Lab Requests', path: '/lab-requests', icon: ClipboardList, category: 'lab' },
          { id: 'lab-tests', label: 'Lab Tests', path: '/lab-tests', icon: TestTube, category: 'lab' },
          { id: 'patient-tests', label: 'Patient Tests', path: '/patient-tests', icon: Users, category: 'lab' },
        ]
      case 'pharmacist':
        return [
          ...common,
          { id: 'prescriptions', label: 'Prescriptions', path: '/prescriptions', icon: FileText, category: 'prescriptions' },
          { id: 'dispense', label: 'Dispense Medicine', path: '/dispense', icon: Pill, category: 'prescriptions' },
          { id: 'medications', label: 'Medications', path: '/medications', icon: Pill, category: 'inventory' },
          { id: 'inventory', label: 'Inventory', path: '/inventory', icon: Package, category: 'inventory' },
        ]
      case 'receptionist':
        return [
          ...common,
          { id: 'patients', label: 'Register Patient', path: '/patients', icon: User, category: 'patients' },
          { id: 'appointments', label: 'Appointments', path: '/appointments', icon: Calendar, category: 'appointments' },
          { id: 'check-in', label: 'Check-In', path: '/check-in', icon: UserCheck, category: 'patients' },
          { id: 'queue', label: 'Patient Queue', path: '/queue', icon: ClipboardList, category: 'patients' },
          { id: 'billing', label: 'Billing', path: '/billing', icon: Package, category: 'billing' },
          { id: 'reports', label: 'Reports', path: '/reports', icon: BarChart3, category: 'reports' },
        ]
      default:
        return common
    }
  }

  const searchItems = getSearchItems()

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'patients', label: 'Patients' },
    { key: 'appointments', label: 'Appointments' },
    { key: 'records', label: 'Records' },
    { key: 'lab', label: 'Lab' },
    { key: 'prescriptions', label: 'Prescriptions' },
    { key: 'system', label: 'System' },
  ]

  const filteredResults = searchItems.filter(item => {
    const matchesQuery = item.label.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = activeFilter === 'all' || item.category === activeFilter
    return matchesQuery && matchesFilter
  })

  const handleSelect = (item) => {
    navigate(item.path)
    setSearchQuery('')
    setShowResults(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setShowResults(false)
      setSearchQuery('')
    }
    if (e.key === 'Enter' && filteredResults.length > 0) {
      handleSelect(filteredResults[0])
    }
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const getAccentColor = () => {
    return 'focus:ring-blue-500/30 focus:border-blue-400'
  }

  const getFilterActiveColor = () => {
    return 'bg-blue-100 text-blue-700'
  }

  return (
    <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-nav">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-[72px]">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden rounded-xl hover:bg-gray-100/80"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <div className="flex-shrink-0 flex items-center">
              <h1 className="text-lg font-bold text-gray-900 tracking-tight">
                Medical Record System
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Functional Search bar */}
            <div className="hidden md:flex items-center relative" ref={searchRef}>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search patients, appointments, records..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setShowResults(true)
                  }}
                  onFocus={() => setShowResults(true)}
                  onKeyDown={handleKeyDown}
                  className={`pl-10 pr-4 py-2.5 w-72 text-sm border border-gray-200/80 rounded-xl bg-white/60 backdrop-blur-sm
                    transition-all duration-300 placeholder:text-gray-400 hover:border-gray-300 hover:shadow-md focus:shadow-lg
                    focus:bg-white focus:ring-2 ${getAccentColor()} focus:border-indigo-400`}
                />
                {searchQuery && (
                  <button
                    onClick={() => { setSearchQuery(''); setShowResults(false) }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Search Results Dropdown */}
              {showResults && (
                <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100/80 overflow-hidden z-50 animate-fadeInDown"
                  style={{ boxShadow: '0 20px 50px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0, 0, 0, 0.02)' }}>
                  {/* Filter chips */}
                  <div className="px-3 py-2.5 border-b border-gray-100/80 flex flex-wrap gap-1.5">
                    {filters.map((filter) => (
                      <button
                        key={filter.key}
                        onClick={() => setActiveFilter(filter.key)}
                        className={`px-2.5 py-1 text-xs rounded-full font-medium transition-all duration-200 ${
                          activeFilter === filter.key
                            ? `${getFilterActiveColor()} shadow-sm`
                            : 'bg-gray-100/80 text-gray-600 hover:bg-gray-200/80'
                        }`}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>

                  {/* Results */}
                  <div className="max-h-80 overflow-y-auto">
                    {filteredResults.length > 0 ? (
                      <div className="py-2">
                        {filteredResults.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => handleSelect(item)}
                            className="w-full flex items-center px-4 py-2.5 hover:bg-indigo-50/50 transition-colors text-left group"
                          >
                            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200
                              flex items-center justify-center mr-3 group-hover:from-indigo-100 group-hover:to-purple-100
                              transition-all duration-200">
                              <item.icon className="h-4 w-4 text-gray-500 group-hover:text-indigo-600 transition-colors" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-gray-900 truncate">{item.label}</p>
                              <p className="text-xs text-gray-400 capitalize mt-0.5">{item.category}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="py-10 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
                          <Search className="h-5 w-5 text-gray-300" />
                        </div>
                        <p className="text-sm text-gray-500 font-medium">
                          {searchQuery ? 'No results found' : 'Start typing to search'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Quick tip */}
                  {searchQuery && filteredResults.length > 0 && (
                    <div className="px-4 py-2.5 bg-gray-50/80 border-t border-gray-100/80">
                      <p className="text-xs text-gray-400">
                        Press <kbd>Enter</kbd> to select first result, <kbd>Esc</kbd> to close
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile search button */}
            <button
              onClick={() => setShowResults(!showResults)}
              className="md:hidden p-2.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100/80 transition-all duration-200"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Notification bell with dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100/80 transition-all duration-200 group ${unreadCount > 0 ? 'animate-bell-ring' : ''}`}
              >
                <Bell className={`h-5 w-5 group-hover:scale-110 transition-transform ${unreadCount > 0 ? 'text-red-500 animate-notification-blink' : ''}`} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[20px] h-5 px-1 text-[10px] font-bold text-white bg-red-500 rounded-full ring-2 ring-white animate-bounce">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-400 rounded-full animate-ping opacity-40" />
                )}
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 rounded-full animate-notification-blink opacity-60" />
                )}
              </button>
              <NotificationDropdown
                isOpen={showNotifications}
                onClose={() => setShowNotifications(false)}
              />
            </div>

            {/* User greeting */}
            <div className="hidden sm:flex items-center gap-3 pl-4 border-l border-gray-200/60">
              {user?.profile_picture ? (
                <img
                  src={`http://localhost:5000${user.profile_picture}`}
                  alt="Profile"
                  className="w-9 h-9 rounded-xl object-cover shadow-md"
                />
              ) : ROLE_ICONS[user?.role] ? (
                <img
                  src={ROLE_ICONS[user.role]}
                  alt={user?.role}
                  className="w-9 h-9 rounded-xl object-cover shadow-md"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md"
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #60a5fa)' }}>
                  <span className="text-white text-xs font-bold">
                    {user?.first_name?.[0]}{user?.last_name?.[0]}
                  </span>
                </div>
              )}
              <div className="hidden lg:block">
                <p className="text-sm font-semibold text-gray-900 leading-tight">
                  {user?.first_name}
                </p>
                <p className="text-[10px] text-gray-400 capitalize font-medium">
                  {user?.role?.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile search dropdown */}
      {showResults && (
        <div className="md:hidden border-t border-gray-100/80 bg-white/95 backdrop-blur-xl px-4 py-3 animate-fadeInDown">
          <div className="relative mb-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setShowResults(true) }}
              onKeyDown={handleKeyDown}
              autoFocus
              className={`search-input ${getAccentColor()}`}
            />
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {filters.map((filter) => (
              <button
                key={filter.key}
                onClick={() => setActiveFilter(filter.key)}
                className={`px-2.5 py-1 text-xs rounded-full font-medium transition-colors ${
                  activeFilter === filter.key
                    ? getFilterActiveColor()
                    : 'bg-gray-100/80 text-gray-600 hover:bg-gray-200/80'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <div className="max-h-48 overflow-y-auto">
            {filteredResults.length > 0 ? (
              filteredResults.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className="w-full flex items-center px-3 py-2.5 hover:bg-gray-50/80 rounded-xl transition-colors text-left"
                >
                  <item.icon className="h-4 w-4 text-gray-500 mr-3" />
                  <span className="text-sm font-medium text-gray-900">{item.label}</span>
                </button>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-6 font-medium">No results found</p>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
