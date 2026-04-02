import React, { useState, useEffect, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import { useAuth } from '../../hooks/useAuth'
import activityService from '../../services/activityService'
import {
  Users,
  UserPlus,
  Shield,
  FileText,
  BarChart3,
  Settings,
  Pill,
  Package,
  ClipboardList,
  AlertTriangle,
  CalendarCheck,
  UserCheck,
  CreditCard,
  TestTube,
  FlaskConical,
  FileSearch,
  Stethoscope,
  Heart,
  ClipboardEdit,
  ArrowUpRight,
  Activity,
  RefreshCw,
  X
} from 'lucide-react'

const colorMap = {
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-500' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-500' },
  violet: { bg: 'bg-violet-50', text: 'text-violet-500' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-500' },
  rose: { bg: 'bg-rose-50', text: 'text-rose-500' },
  teal: { bg: 'bg-teal-50', text: 'text-teal-500' },
  sky: { bg: 'bg-sky-50', text: 'text-sky-500' },
  red: { bg: 'bg-red-50', text: 'text-red-500' }
}

const roleConfig = {
  admin: { title: 'Admin  Recent Activity', icon: Shield, gradient: 'from-violet-500 to-purple-600' },
  pharmacist: { title: 'Pharmacy Recent Activity', icon: Pill, gradient: 'from-sky-500 to-cyan-600' },
  receptionist: { title: 'Reception Recent Activity', icon: UserCheck, gradient: 'from-teal-500 to-emerald-600' },
  lab_technician: { title: 'Lab Recent Activity', icon: TestTube, gradient: 'from-amber-500 to-orange-600' },
  nurse: { title: 'Nursing Recent Activity', icon: Heart, gradient: 'from-rose-500 to-pink-600' },
  doctor: { title: 'Doctor Recent Activity', icon: Stethoscope, gradient: 'from-blue-500 to-indigo-600' }
}

const typeIconMap = {
  user_management: Users,
  registration: UserPlus,
  appointment: CalendarCheck,
  billing: CreditCard,
  dispensing: Pill,
  prescription: ClipboardList,
  alert: AlertTriangle,
  lab_test: TestTube,
  vitals: Stethoscope,
  record: FileText,
  diagnosis: ClipboardEdit,
  system: Settings
}

function getTimeAgo(timestamp) {
  const now = new Date()
  const then = new Date(timestamp)
  const seconds = Math.floor((now - then) / 1000)

  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min${minutes > 1 ? 's' : ''} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
  return then.toLocaleDateString()
}

const ActivityBox = ({ activity, idx, onSelect }) => {
  const IconComponent = typeIconMap[activity.type] || Activity
  const colors = colorMap[activity.color] || colorMap.blue
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [clicked, setClicked] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), idx * 120)
    return () => clearTimeout(timer)
  }, [idx])

  const handleClick = () => {
    setClicked(true)
    setTimeout(() => {
      setClicked(false)
      onSelect(activity)
    }, 200)
  }

  const boxStyle = {
    opacity: visible ? 1 : 0,
    transform: visible
      ? clicked
        ? 'scale(0.92)'
        : hovered
          ? 'scale(1.05) translateY(-6px)'
          : 'scale(1) translateY(0)'
      : 'scale(0.7) translateY(20px)',
    transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
    boxShadow: hovered
      ? '0 12px 28px rgba(0,0,0,0.12), 0 0 20px rgba(99,102,241,0.15)'
      : '0 1px 3px rgba(0,0,0,0.06)',
    background: hovered
      ? 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)'
      : '#ffffff',
    borderColor: hovered ? '#c7d2fe' : '#f1f5f9',
  }

  const iconContainerStyle = {
    transform: hovered ? 'scale(1.15) rotate(5deg)' : 'scale(1)',
    transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
  }

  const arrowStyle = {
    opacity: hovered ? 1 : 0,
    transform: hovered ? 'translate(2px, -2px)' : 'translate(-4px, 4px)',
    transition: 'all 0.3s ease',
  }

  const timeStyle = {
    opacity: hovered ? 1 : 0.6,
    transition: 'opacity 0.3s ease',
  }

  return (
    <button
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex flex-col items-center justify-center p-5 rounded-xl border text-center cursor-pointer"
      style={boxStyle}
    >
      <div className={`w-11 h-11 rounded-lg ${colors.bg} flex items-center justify-center mb-3`} style={iconContainerStyle}>
        <IconComponent className={`h-5 w-5 ${colors.text}`} />
      </div>
      <p className="text-xs font-medium text-gray-700 line-clamp-2 leading-tight">
        {activity.action}
      </p>
      <p className="text-[10px] text-gray-400 mt-1.5 font-medium" style={timeStyle}>
        {getTimeAgo(activity.timestamp)}
      </p>
      <ArrowUpRight className="absolute top-3 right-3 h-4 w-4 text-indigo-400" style={arrowStyle} />
    </button>
  )
}

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedActivity, setSelectedActivity] = useState(null)
  const { user } = useAuth()
  const location = useLocation()

  const config = roleConfig[user?.role] || null
  const isOnDashboard = location.pathname === '/dashboard' || location.pathname === '/dashboard/'

  const fetchActivities = useCallback(async () => {
    if (!user?.role) return
    setError(null)
    try {
      const data = await activityService.getRecentActivities(8)
      const now = Date.now()
      const twentyFourHours = 24 * 60 * 60 * 1000
      const filtered = (data?.activities || []).filter(
        a => now - new Date(a.timestamp).getTime() < twentyFourHours
      )
      setActivities(filtered)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user?.role])

  useEffect(() => {
    setLoading(true)
    fetchActivities()
    const interval = setInterval(fetchActivities, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchActivities])

  return (
    <div className="min-h-screen relative">
      {/* Subtle mesh background */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 -z-10" />
      <div className="fixed inset-0 bg-mesh-subtle -z-10" />

      <Sidebar isOpen={sidebarOpen} />

      <div className="lg:pl-72 w-full min-w-0">
        <Navbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="p-4 sm:p-6 lg:p-8 w-full max-w-full animate-fadeIn">
          {children}

          {/* Role-Based Recent Activities - Only on Dashboard */}
          {config && isOnDashboard && (
            <div className="mt-8 animate-fadeInUp">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${config.gradient} flex items-center justify-center`}>
                      <config.icon className="h-4 w-4 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900">{config.title}</h3>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-xs text-gray-400">Last 24 hours</span>
                    <button
                      onClick={fetchActivities}
                      disabled={loading}
                      className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-200 disabled:opacity-50"
                      title="Refresh"
                    >
                      <RefreshCw className={`h-4 w-4 text-gray-400 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>
                <div className="p-4">
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <RefreshCw className="h-6 w-6 text-gray-300 animate-spin" />
                    </div>
                  ) : error ? (
                    <div className="flex items-center justify-center py-8 space-x-2">
                      <AlertTriangle className="h-5 w-5 text-amber-400" />
                      <p className="text-sm text-gray-500">Failed to load activities</p>
                    </div>
                  ) : activities.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 space-y-2">
                      <Activity className="h-8 w-8 text-gray-200" />
                      <p className="text-sm text-gray-400">No recent activities found</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {activities.map((activity, idx) => (
                        <ActivityBox
                          key={idx}
                          activity={activity}
                          idx={idx}
                          onSelect={setSelectedActivity}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden animate-fadeIn"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Activity Detail Popup */}
      {selectedActivity && (() => {
        const IconComponent = typeIconMap[selectedActivity.type] || Activity
        const colors = colorMap[selectedActivity.color] || colorMap.blue
        return (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div className="relative mx-4 p-6 border w-full max-w-md shadow-xl rounded-2xl bg-white animate-fadeInUp">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center`}>
                    <IconComponent className={`h-5 w-5 ${colors.text}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Activity Details</h3>
                </div>
                <button
                  onClick={() => setSelectedActivity(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm font-medium text-gray-500 mb-1">Action</p>
                  <p className="text-sm text-gray-900">{selectedActivity.action}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-xs font-medium text-gray-500 mb-1">Type</p>
                    <p className="text-sm text-gray-900 capitalize">{(selectedActivity.type || 'general').replace('_', ' ')}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-xs font-medium text-gray-500 mb-1">Time</p>
                    <p className="text-sm text-gray-900">{getTimeAgo(selectedActivity.timestamp)}</p>
                  </div>
                </div>
                {selectedActivity.timestamp && (
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-xs font-medium text-gray-500 mb-1">Full Timestamp</p>
                    <p className="text-sm text-gray-900">{new Date(selectedActivity.timestamp).toLocaleString()}</p>
                  </div>
                )}
                {selectedActivity.user && (
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-xs font-medium text-gray-500 mb-1">Performed By</p>
                    <p className="text-sm text-gray-900">{selectedActivity.user}</p>
                  </div>
                )}
                {selectedActivity.details && (
                  <div className="p-3 bg-blue-50 rounded-xl">
                    <p className="text-xs font-medium text-blue-600 mb-1">Details</p>
                    <p className="text-sm text-blue-800">{selectedActivity.details}</p>
                  </div>
                )}
              </div>
              <div className="flex justify-end pt-4 border-t mt-4">
                <button
                  onClick={() => setSelectedActivity(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}

export default DashboardLayout
