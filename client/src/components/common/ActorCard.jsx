import React, { useState } from 'react'
import { clsx } from 'clsx'
import {
  Users,
  Stethoscope,
  HeartPulse,
  TestTube,
  Pill,
  UserCircle,
  Shield,
  Activity,
  FileText,
  Calendar,
  Settings,
  BarChart3,
  ChevronRight,
  UserCheck,
  Microscope
} from 'lucide-react'
import Modal from './Modal'
import { ROLE_ICONS } from '../../utils/constants'

const roleConfig = {
  admin: {
    label: 'System Administrator',
    shortLabel: 'Admin',
    icon: Shield,
    gradient: 'from-blue-500 via-blue-600 to-blue-700',
    bgGradient: 'from-blue-50 to-blue-100',
    hoverGradient: 'from-blue-100 to-blue-200',
    iconBg: 'bg-blue-500',
    modalColor: 'blue',
    ringColor: 'ring-blue-500',
    description: 'Full system access and user management capabilities',
    capabilities: [
      { icon: Users, label: 'User Management', desc: 'Create, edit, and manage all system users' },
      { icon: Shield, label: 'Role Management', desc: 'Assign and configure role-based access' },
      { icon: BarChart3, label: 'Reports & Analytics', desc: 'Generate system-wide reports and insights' },
      { icon: Settings, label: 'System Configuration', desc: 'Configure system settings and preferences' }
    ],
    stats: { users: 1234, active: 1180, pending: 54 },
    avatar: 'AD'
  },
  doctor: {
    label: 'Medical Doctor',
    shortLabel: 'Doctor',
    icon: Stethoscope,
    gradient: 'from-blue-500 via-blue-600 to-blue-700',
    bgGradient: 'from-blue-50 to-blue-100',
    hoverGradient: 'from-blue-100 to-blue-200',
    iconBg: 'bg-blue-500',
    modalColor: 'blue',
    ringColor: 'ring-blue-500',
    description: 'Patient care, diagnosis, and prescription management',
    capabilities: [
      { icon: Users, label: 'Patient History', desc: 'View and manage patient medical history' },
      { icon: FileText, label: 'Diagnosis & Treatment', desc: 'Record diagnoses and treatment plans' },
      { icon: Pill, label: 'Prescriptions', desc: 'Create and manage patient prescriptions' },
      { icon: Calendar, label: 'Appointments', desc: 'Manage consultation schedule' }
    ],
    stats: { patients: 234, today: 12, pending: 5 },
    avatar: 'DR'
  },
  nurse: {
    label: 'Registered Nurse',
    shortLabel: 'Nurse',
    icon: HeartPulse,
    gradient: 'from-blue-400 via-blue-500 to-blue-600',
    bgGradient: 'from-blue-50 to-blue-100',
    hoverGradient: 'from-blue-100 to-blue-200',
    iconBg: 'bg-blue-500',
    modalColor: 'blue',
    ringColor: 'ring-blue-500',
    description: 'Patient care coordination and vitals monitoring',
    capabilities: [
      { icon: UserCheck, label: 'Patient Registration', desc: 'Register new patients in the system' },
      { icon: Activity, label: 'Vitals Monitoring', desc: 'Record and track patient vital signs' },
      { icon: Calendar, label: 'Appointment Booking', desc: 'Schedule patient appointments' },
      { icon: HeartPulse, label: 'Medication Admin', desc: 'Track and administer medications' }
    ],
    stats: { patients: 24, vitalsRecorded: 18, pending: 6 },
    avatar: 'RN'
  },
  patient: {
    label: 'Patient',
    shortLabel: 'Patient',
    icon: UserCircle,
    gradient: 'from-blue-400 via-blue-500 to-blue-600',
    bgGradient: 'from-blue-50 to-blue-100',
    hoverGradient: 'from-blue-100 to-blue-200',
    iconBg: 'bg-blue-500',
    modalColor: 'blue',
    ringColor: 'ring-blue-500',
    description: 'Access personal health records and appointments',
    capabilities: [
      { icon: Calendar, label: 'Book Appointments', desc: 'Schedule visits with healthcare providers' },
      { icon: FileText, label: 'Medical Records', desc: 'View personal health records and history' },
      { icon: Pill, label: 'Prescriptions', desc: 'View and request prescription refills' },
      { icon: TestTube, label: 'Lab Results', desc: 'Access laboratory test results' }
    ],
    stats: { appointments: 2, prescriptions: 3, records: 12 },
    avatar: 'PT'
  },
  lab_technician: {
    label: 'Lab Technician',
    shortLabel: 'Lab Tech',
    icon: Microscope,
    gradient: 'from-blue-400 via-blue-500 to-blue-600',
    bgGradient: 'from-blue-50 to-blue-100',
    hoverGradient: 'from-blue-100 to-blue-200',
    iconBg: 'bg-blue-500',
    modalColor: 'blue',
    ringColor: 'ring-blue-500',
    description: 'Laboratory test processing and result management',
    capabilities: [
      { icon: TestTube, label: 'Process Tests', desc: 'Process and analyze laboratory samples' },
      { icon: FileText, label: 'Result Entry', desc: 'Enter and submit test results' },
      { icon: Microscope, label: 'Equipment Mgmt', desc: 'Monitor and maintain lab equipment' },
      { icon: Activity, label: 'Quality Control', desc: 'Ensure accuracy of test results' }
    ],
    stats: { today: 45, pending: 12, completed: 33 },
    avatar: 'LT'
  },
  pharmacist: {
    label: 'Pharmacist',
    shortLabel: 'Pharmacist',
    icon: Pill,
    gradient: 'from-blue-500 via-blue-600 to-blue-700',
    bgGradient: 'from-blue-50 to-blue-100',
    hoverGradient: 'from-blue-100 to-blue-200',
    iconBg: 'bg-blue-500',
    modalColor: 'blue',
    ringColor: 'ring-blue-500',
    description: 'Medication dispensing and inventory management',
    capabilities: [
      { icon: Pill, label: 'Dispense Medicine', desc: 'Process and dispense prescriptions' },
      { icon: FileText, label: 'Inventory Tracking', desc: 'Monitor medication stock levels' },
      { icon: Users, label: 'Patient Counseling', desc: 'Provide medication guidance to patients' },
      { icon: Activity, label: 'Drug Interactions', desc: 'Check for contraindications' }
    ],
    stats: { today: 35, pending: 8, dispensed: 27 },
    avatar: 'PH'
  }
}

const ActorCard = ({ role, onClick }) => {
  const config = roleConfig[role]
  if (!config) return null

  const IconComponent = config.icon

  return (
    <div
      onClick={() => onClick(role)}
      className={clsx(
        'group relative cursor-pointer rounded-2xl overflow-hidden',
        'bg-white border border-gray-100',
        'shadow-sm hover:shadow-xl',
        'transition-all duration-500 ease-out',
        'transform hover:-translate-y-2 hover:scale-[1.02]',
        'animate-fadeInUp'
      )}
    >
      {/* Top gradient bar */}
      <div className={clsx('h-2 bg-gradient-to-r', config.gradient)} />

      {/* Card content */}
      <div className="p-6">
        {/* Icon and label */}
        <div className="flex items-start justify-between mb-4">
          <div className={clsx(
            'w-14 h-14 rounded-2xl flex items-center justify-center',
            'bg-gradient-to-br', config.gradient,
            'shadow-lg group-hover:shadow-xl',
            'transition-all duration-300 group-hover:scale-110 group-hover:rotate-3'
          )}>
            {ROLE_ICONS[role] ? (
              <img src={ROLE_ICONS[role]} alt={config.shortLabel} className="w-10 h-10 object-contain" />
            ) : (
              <IconComponent className="h-7 w-7 text-white" />
            )}
          </div>
          <div className={clsx(
            'px-3 py-1 rounded-full text-xs font-semibold',
            'bg-gradient-to-r', config.bgGradient,
            'text-gray-700'
          )}>
            {config.shortLabel}
          </div>
        </div>

        {/* Title and description */}
        <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-gray-800 transition-colors">
          {config.label}
        </h3>
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">
          {config.description}
        </p>

        {/* Quick stats */}
        <div className="flex items-center gap-3 mb-4">
          {Object.entries(config.stats).map(([key, value]) => (
            <div key={key} className="flex-1 text-center">
              <div className={clsx(
                'text-lg font-bold bg-gradient-to-r bg-clip-text text-transparent',
                config.gradient
              )}>
                {value}
              </div>
              <div className="text-xs text-gray-400 capitalize">{key}</div>
            </div>
          ))}
        </div>

        {/* Click indicator */}
        <div className={clsx(
          'flex items-center justify-center py-2 px-4 rounded-xl',
          'bg-gradient-to-r', config.bgGradient,
          'text-sm font-medium text-gray-600',
          'group-hover:bg-gradient-to-r group-hover:text-white',
          'transition-all duration-300',
          `group-hover:${config.gradient}`
        )}
        style={{
          '--tw-gradient-from': undefined,
          '--tw-gradient-to': undefined,
        }}
        >
          <span className="group-hover:hidden">Click to view details</span>
          <span className="hidden group-hover:inline flex items-center">
            View Details <ChevronRight className="ml-1 h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Hover effect overlay */}
      <div className={clsx(
        'absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-500',
        'bg-gradient-to-br', config.gradient
      )} />
    </div>
  )
}

const ActorDetailModal = ({ role, isOpen, onClose }) => {
  const config = roleConfig[role]
  if (!config) return null

  const IconComponent = config.icon

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={config.label}
      size="lg"
      color={config.modalColor}
    >
      <div className="space-y-6">
        {/* Actor profile header */}
        <div className="flex items-center space-x-4">
          <div className={clsx(
            'w-20 h-20 rounded-2xl flex items-center justify-center',
            'bg-gradient-to-br', config.gradient,
            'shadow-xl'
          )}>
            {ROLE_ICONS[role] ? (
              <img src={ROLE_ICONS[role]} alt={config.label} className="w-14 h-14 object-contain" />
            ) : (
              <IconComponent className="h-10 w-10 text-white" />
            )}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{config.label}</h3>
            <p className="text-gray-500">{config.description}</p>
          </div>
        </div>

        {/* Stats bar */}
        <div className={clsx(
          'grid gap-4 p-4 rounded-xl',
          `grid-cols-${Object.keys(config.stats).length}`,
          'bg-gradient-to-r', config.bgGradient
        )}>
          {Object.entries(config.stats).map(([key, value]) => (
            <div key={key} className="text-center">
              <div className={clsx(
                'text-3xl font-bold bg-gradient-to-r bg-clip-text text-transparent',
                config.gradient
              )}>
                {value}
              </div>
              <div className="text-sm text-gray-600 capitalize font-medium">{key}</div>
            </div>
          ))}
        </div>

        {/* Capabilities */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Capabilities & Functions</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.capabilities.map((cap, index) => (
              <div
                key={index}
                className={clsx(
                  'flex items-start space-x-3 p-4 rounded-xl',
                  'border border-gray-100',
                  'hover:shadow-md transition-all duration-300',
                  'hover:border-transparent',
                  'group/cap'
                )}
                style={{
                  animationDelay: `${index * 100}ms`
                }}
              >
                <div className={clsx(
                  'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                  'bg-gradient-to-br', config.gradient,
                  'shadow-sm group-hover/cap:shadow-md transition-shadow'
                )}>
                  <cap.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{cap.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{cap.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
          >
            Close
          </button>
          <button className={clsx(
            'px-5 py-2.5 text-sm font-medium text-white rounded-xl',
            'bg-gradient-to-r', config.gradient,
            'hover:shadow-lg transition-all duration-300',
            'hover:scale-105 transform'
          )}>
            Manage {config.shortLabel}s
          </button>
        </div>
      </div>
    </Modal>
  )
}

export { ActorCard, ActorDetailModal, roleConfig }
export default ActorCard
