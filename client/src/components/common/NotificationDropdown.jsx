import React, { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../../context/NotificationContext'
import { useAuth } from '../../hooks/useAuth'
import {
  Bell,
  X,
  Check,
  CheckCheck,
  Trash2,
  Calendar,
  TestTube,
  Pill,
  Package,
  AlertTriangle,
  Settings,
  User,
  Clock
} from 'lucide-react'

const typeConfig = {
  appointment: { icon: Calendar, color: 'blue', label: 'Appointment' },
  lab_result: { icon: TestTube, color: 'purple', label: 'Lab' },
  prescription: { icon: Pill, color: 'green', label: 'Prescription' },
  system: { icon: Settings, color: 'gray', label: 'System' },
  alert: { icon: AlertTriangle, color: 'amber', label: 'Alert' },
  reminder: { icon: Clock, color: 'indigo', label: 'Reminder' }
}

const colorClasses = {
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', dot: 'bg-purple-500' },
  green: { bg: 'bg-green-50', text: 'text-green-600', dot: 'bg-green-500' },
  gray: { bg: 'bg-gray-50', text: 'text-gray-600', dot: 'bg-gray-500' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', dot: 'bg-indigo-500' }
}

function getTimeAgo(timestamp) {
  const now = new Date()
  const then = new Date(timestamp)
  const seconds = Math.floor((now - then) / 1000)

  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return then.toLocaleDateString()
}

function getNavigationPath(notification, userRole) {
  const { reference_type } = notification
  if (!reference_type) return null

  const isPatient = userRole === 'patient'

  switch (reference_type) {
    case 'appointment':
      return '/appointments'
    case 'patient':
      return isPatient ? '/records' : '/patients'
    case 'lab_test':
      return isPatient ? '/lab-results' : '/lab-requests'
    case 'prescription':
      return '/prescriptions'
    case 'inventory':
      return '/inventory'
    default:
      return '/dashboard'
  }
}

const NotificationDropdown = ({ isOpen, onClose }) => {
  const navigate = useNavigate()
  const dropdownRef = useRef(null)
  const { user } = useAuth()
  const {
    notifications,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    clearRead,
    unreadCount
  } = useNotifications()

  useEffect(() => {
    if (isOpen) {
      fetchNotifications({ limit: 20 })
    }
  }, [isOpen, fetchNotifications])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose()
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen, onClose])

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      await markAsRead(notification.id)
    }
    const path = getNavigationPath(notification, user?.role)
    if (path) {
      navigate(path)
    }
    onClose()
  }

  if (!isOpen) return null

  return (
    <div
      ref={dropdownRef}
      className="absolute top-full right-0 mt-2 w-96 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fadeInDown"
      style={{ boxShadow: '0 20px 50px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.02)' }}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 to-indigo-50/50">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-blue-600" />
          <h3 className="font-semibold text-gray-900 text-sm">Notifications</h3>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 text-[10px] font-bold text-white bg-blue-500 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="p-1.5 rounded-lg hover:bg-blue-100/60 transition-colors group"
              title="Mark all as read"
            >
              <CheckCheck className="h-4 w-4 text-gray-400 group-hover:text-blue-600" />
            </button>
          )}
          <button
            onClick={clearRead}
            className="p-1.5 rounded-lg hover:bg-red-50 transition-colors group"
            title="Clear read notifications"
          >
            <Trash2 className="h-4 w-4 text-gray-400 group-hover:text-red-500" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="h-4 w-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Notification List */}
      <div className="max-h-[400px] overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center mb-3">
              <Bell className="h-6 w-6 text-gray-300" />
            </div>
            <p className="text-sm font-medium text-gray-500">No notifications</p>
            <p className="text-xs text-gray-400 mt-1">You're all caught up!</p>
          </div>
        ) : (
          <div className="py-1">
            {notifications.map((notification) => {
              const config = typeConfig[notification.type] || typeConfig.system
              const Icon = config.icon
              const colors = colorClasses[config.color]
              const hasLink = !!getNavigationPath(notification, user?.role)

              return (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`relative flex items-start gap-3 px-4 py-3 mx-1 rounded-xl transition-all duration-200 cursor-pointer group
                    ${notification.is_read
                      ? 'hover:bg-gray-50'
                      : 'hover:bg-blue-50/60 bg-blue-50/20'
                    }`}
                >
                  {/* Unread indicator */}
                  {!notification.is_read && (
                    <div className={`absolute left-1.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${colors.dot} animate-notification-blink`} />
                  )}

                  {/* Icon */}
                  <div className={`w-9 h-9 rounded-xl ${colors.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <Icon className={`h-4 w-4 ${colors.text}`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm leading-tight ${notification.is_read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                        {notification.title}
                      </p>
                      <span className="text-[10px] text-gray-400 flex-shrink-0 mt-0.5">
                        {getTimeAgo(notification.created_at)}
                      </span>
                    </div>
                    <p className={`text-xs mt-1 line-clamp-2 ${notification.is_read ? 'text-gray-400' : 'text-gray-500'}`}>
                      {notification.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md ${colors.bg} ${colors.text}`}>
                        {config.label}
                      </span>
                      {hasLink && (
                        <span className="text-[10px] text-blue-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                          View details →
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Mark as read button */}
                  {!notification.is_read && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        markAsRead(notification.id)
                      }}
                      className="p-1 rounded-lg hover:bg-blue-100/60 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0"
                      title="Mark as read"
                    >
                      <Check className="h-3.5 w-3.5 text-blue-500" />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50/50">
          <p className="text-[10px] text-gray-400 text-center">
            Notifications update automatically every 15 seconds
          </p>
        </div>
      )}
    </div>
  )
}

export default NotificationDropdown
