import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import {
  ArrowLeft,
  Calendar,
  Edit,
  Eye,
  FileText,
  Pill,
  Plus,
  Settings,
  TestTube,
  Trash2,
} from 'lucide-react'

const NavigationButtons = ({
  showBackButton = false,
  backPath = '/dashboard',
  actionButtons = [],
  className = '',
}) => {
  const navigate = useNavigate()
  const { user } = useAuth()

  const getRoleBasedActions = () => {
    switch (user?.role) {
      case 'admin':
        return [
          { icon: Plus, label: 'Add User', path: '/users?action=create', color: 'bg-blue-600' },
          { icon: FileText, label: 'Generate Report', path: '/reports', color: 'bg-green-600' },
          { icon: Settings, label: 'Settings', path: '/settings', color: 'bg-gray-600' },
        ]
      case 'doctor':
        return [
          { icon: Plus, label: 'New Patient', path: '/patients?action=add', color: 'bg-blue-600' },
          { icon: Pill, label: 'New Prescription', path: '/prescriptions?action=add', color: 'bg-green-600' },
          { icon: Calendar, label: 'Schedule Appointment', path: '/appointments?action=add', color: 'bg-purple-600' },
        ]
      case 'nurse':
        return [
          { icon: Plus, label: 'Register Patient', path: '/patients?action=add', color: 'bg-blue-600' },
          { icon: Calendar, label: 'Book Appointment', path: '/appointments?action=add', color: 'bg-green-600' },
          { icon: FileText, label: 'Record Vitals', path: '/vitals', color: 'bg-yellow-600' },
        ]
      case 'patient':
        return [
          { icon: Calendar, label: 'Book Appointment', path: '/appointments?action=add', color: 'bg-blue-600' },
          { icon: FileText, label: 'Request Records', path: '/records', color: 'bg-green-600' },
          { icon: Pill, label: 'Refill Prescription', path: '/prescriptions', color: 'bg-purple-600' },
        ]
      case 'lab_technician':
        return [
          { icon: Plus, label: 'New Test', path: '/results?action=add', color: 'bg-blue-600' },
          { icon: TestTube, label: 'Equipment Status', path: '/equipment', color: 'bg-green-600' },
        ]
      case 'pharmacist':
        return [
          { icon: Plus, label: 'New Prescription', path: '/dispense?action=add', color: 'bg-blue-600' },
          { icon: Pill, label: 'Inventory', path: '/inventory', color: 'bg-green-600' },
        ]
      default:
        return []
    }
  }

  const buttonsToShow = actionButtons.length > 0 ? actionButtons : getRoleBasedActions()

  return (
    <div className={`flex items-center justify-between ${className}`}>
      <div className="flex items-center space-x-4">
        {showBackButton && (
          <button
            onClick={() => navigate(backPath)}
            className="flex items-center px-4 py-2 text-gray-600 transition-colors hover:text-gray-900"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </button>
        )}
      </div>

      <div className="flex items-center space-x-3">
        {buttonsToShow.map((button, index) => (
          <button
            key={`${button.label}-${index}`}
            onClick={() => button.path && navigate(button.path)}
            className={`flex items-center px-4 py-2 text-white rounded-md transition-opacity hover:opacity-90 ${button.color || 'bg-blue-600'}`}
          >
            {button.icon && <button.icon className="mr-2 h-4 w-4" />}
            {button.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export const ActionButtons = ({
  onView,
  onEdit,
  onDelete,
  viewLabel = 'View',
  editLabel = 'Edit',
  deleteLabel = 'Delete',
  showView = true,
  showEdit = true,
  showDelete = true,
  size = 'sm',
}) => {
  const buttonSize = size === 'sm' ? 'px-3 py-1 text-xs' : 'px-4 py-2 text-sm'

  return (
    <div className="flex items-center space-x-2">
      {showView && (
        <button
          onClick={onView}
          className={`flex items-center rounded-md text-blue-600 transition-colors hover:bg-blue-50 ${buttonSize}`}
        >
          <Eye className="mr-1 h-3 w-3" />
          {viewLabel}
        </button>
      )}
      {showEdit && (
        <button
          onClick={onEdit}
          className={`flex items-center rounded-md text-green-600 transition-colors hover:bg-green-50 ${buttonSize}`}
        >
          <Edit className="mr-1 h-3 w-3" />
          {editLabel}
        </button>
      )}
      {showDelete && (
        <button
          onClick={onDelete}
          className={`flex items-center rounded-md text-red-600 transition-colors hover:bg-red-50 ${buttonSize}`}
        >
          <Trash2 className="mr-1 h-3 w-3" />
          {deleteLabel}
        </button>
      )}
    </div>
  )
}

export default NavigationButtons
