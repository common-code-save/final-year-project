import React, { useState, useEffect, useCallback } from 'react'
import {
  Users,
  Calendar,
  Activity,
  Clock,
  AlertCircle,
  CheckCircle,
  Plus,
  Heart,
  Stethoscope,
  FileText,
  Phone,
  Building2,
  Shield,
  ClipboardList,
  UserCheck,
  Syringe,
  RefreshCw,
  User,
  Loader2
} from 'lucide-react'
import logo from '../../assets/logo.png'
import activityService from '../../services/activityService'
import appointmentService from '../../services/appointmentService'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'

const NurseDashboard = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [activities, setActivities] = useState([])
  const [activitiesLoading, setActivitiesLoading] = useState(true)
  const [loading, setLoading] = useState(true)
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [processingId, setProcessingId] = useState(null)

  const fetchActivities = useCallback(async () => {
    try {
      const data = await activityService.getRecentActivities(6)
      const now = Date.now()
      const twentyFourHours = 24 * 60 * 60 * 1000
      const filtered = (data?.activities || []).filter(
        a => now - new Date(a.timestamp).getTime() < twentyFourHours
      )
      setActivities(filtered)
    } catch (err) {
      console.error('Failed to fetch activities:', err)
    } finally {
      setActivitiesLoading(false)
    }
  }, [])

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      const today = new Date().toISOString().split('T')[0]

      const [apptsRes, patientsRes] = await Promise.all([
        appointmentService.getAllAppointments({ date: today, limit: 50 }).catch(() => ({ appointments: [] })),
        api.get('/patients', { params: { limit: 20 } }).catch(() => ({ data: { patients: [] } }))
      ])

      const appts = apptsRes?.appointments || apptsRes?.data?.appointments || []
      setAppointments(Array.isArray(appts) ? appts : [])

      const pats = patientsRes?.data?.patients || patientsRes?.patients || []
      setPatients(Array.isArray(pats) ? pats : [])
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
    setActivitiesLoading(true)
    fetchActivities()
    const interval = setInterval(fetchActivities, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchActivities, fetchDashboardData])

  const handleUpdateStatus = async (appointmentId, status) => {
    try {
      setProcessingId(appointmentId)
      await appointmentService.updateAppointment(appointmentId, { status })
      toast.success(`Appointment ${status}`)
      fetchDashboardData()
    } catch (error) {
      console.error('Error updating appointment:', error)
      toast.error('Failed to update appointment')
    } finally {
      setProcessingId(null)
    }
  }

  const pendingAppointments = appointments.filter(a => a.status === 'pending')
  const confirmedAppointments = appointments.filter(a => a.status === 'confirmed' || a.status === 'scheduled')
  const completedToday = appointments.filter(a => a.status === 'completed')

  const stats = [
    {
      title: "Today's Appointments",
      value: appointments.length,
      icon: Calendar,
      color: 'bg-blue-500',
      change: `${pendingAppointments.length} pending`
    },
    {
      title: 'Pending Intake',
      value: pendingAppointments.length,
      icon: Clock,
      color: 'bg-amber-500',
      change: 'Awaiting vitals'
    },
    {
      title: 'Ready for Doctor',
      value: confirmedAppointments.length,
      icon: CheckCircle,
      color: 'bg-green-500',
      change: 'Vitals recorded'
    },
    {
      title: 'Completed Today',
      value: completedToday.length,
      icon: UserCheck,
      color: 'bg-blue-500',
      change: 'Patients served'
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-800'
      case 'scheduled': return 'bg-blue-100 text-blue-800'
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <AlertCircle className="h-4 w-4 text-amber-500" />
      case 'confirmed': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'completed': return <CheckCircle className="h-4 w-4 text-blue-500" />
      case 'cancelled': return <AlertCircle className="h-4 w-4 text-red-500" />
      default: return <Clock className="h-4 w-4 text-blue-500" />
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  const getPatientName = (apt) => {
    if (apt.patient_first_name) return `${apt.patient_first_name} ${apt.patient_last_name || ''}`.trim()
    if (apt.patient_id?.first_name) return `${apt.patient_id.first_name} ${apt.patient_id.last_name || ''}`.trim()
    if (apt.patient_id?.user_id) return `${apt.patient_id.user_id.first_name} ${apt.patient_id.user_id.last_name}`
    return 'Unknown Patient'
  }

  const getDoctorName = (apt) => {
    if (apt.doctor_first_name) return `Dr. ${apt.doctor_first_name} ${apt.doctor_last_name || ''}`.trim()
    if (apt.doctor_id?.user_id) return `Dr. ${apt.doctor_id.user_id.first_name} ${apt.doctor_id.user_id.last_name}`
    return 'Unassigned'
  }

  const nurseProfile = {
    name: user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : 'Nurse',
    title: 'Registered Nurse (RN)',
    department: 'Student Health Services',
    shift: 'Morning (8:00 AM - 4:00 PM)'
  }

  const quickActions = [
    { label: 'Record Vitals', icon: Heart, color: 'from-rose-500 to-pink-600' },
    { label: 'View Appointments', icon: Calendar, color: 'from-blue-500 to-indigo-600' },
    { label: 'Patient Records', icon: FileText, color: 'from-emerald-500 to-teal-600' },
    { label: 'Patient Queue', icon: Users, color: 'from-amber-500 to-orange-600' }
  ]

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <div className="h-16 w-16 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0">
              <Heart className="h-8 w-8 text-rose-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">{nurseProfile.name}</h3>
              <p className="text-sm text-rose-600 font-medium">{nurseProfile.title}</p>
              <p className="text-sm text-gray-500">{nurseProfile.department}</p>
              <div className="mt-3 flex items-center space-x-1.5 text-gray-600">
                <Clock className="h-4 w-4 text-gray-400" />
                <span className="text-sm">Shift: {nurseProfile.shift}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <button
                key={action.label}
                className="flex items-center space-x-3 p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all duration-200 group"
              >
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${action.color} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-200`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.change}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Today's Appointments - Pending Intake</h3>
            <span className="px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 rounded-full">
              {pendingAppointments.length} pending
            </span>
          </div>
          <div className="p-6">
            {pendingAppointments.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="h-10 w-10 text-green-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No pending appointments - all patients have been processed</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingAppointments.map((apt) => (
                  <div key={apt.id || apt._id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-100">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-rose-100 flex items-center justify-center">
                        <User className="h-5 w-5 text-rose-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{getPatientName(apt)}</p>
                        <p className="text-sm text-gray-500">
                          {formatTime(apt.appointment_date)} | {getDoctorName(apt)}
                        </p>
                        <p className="text-xs text-gray-400">{apt.reason || 'No reason specified'}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(apt.status)}`}>
                        {apt.status}
                      </span>
                      <button
                        onClick={() => handleUpdateStatus(apt.id || apt._id, 'confirmed')}
                        disabled={processingId === (apt.id || apt._id)}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50"
                      >
                        {processingId === (apt.id || apt._id) ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          'Record Vitals & Confirm'
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Ready for Doctor</h3>
          </div>
          <div className="p-4 max-h-80 overflow-y-auto">
            {confirmedAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Stethoscope className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No patients ready</p>
              </div>
            ) : (
              <div className="space-y-2">
                {confirmedAppointments.map((apt) => (
                  <div key={apt.id || apt._id} className="p-3 bg-green-50 border border-green-100 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{getPatientName(apt)}</p>
                        <p className="text-xs text-gray-500">{formatTime(apt.appointment_date)} | {getDoctorName(apt)}</p>
                      </div>
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(apt.status)}`}>
                        {apt.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center">
              <Activity className="h-4 w-4 text-white" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-xs text-gray-400">Last 24 hours</span>
            <button
              onClick={fetchActivities}
              disabled={activitiesLoading}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-200 disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 text-gray-400 ${activitiesLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        <div className="p-6">
          {activitiesLoading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 text-gray-300 animate-spin" />
            </div>
          ) : activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-2">
              <Activity className="h-8 w-8 text-gray-200" />
              <p className="text-sm text-gray-400">No recent activities found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.map((activity, idx) => (
                <div key={idx} className="flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors duration-200">
                  <div className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 truncate">{activity.action}</p>
                    <p className="text-xs text-gray-400">
                      {(() => {
                        const now = new Date()
                        const then = new Date(activity.timestamp)
                        const seconds = Math.floor((now - then) / 1000)
                        if (seconds < 60) return 'Just now'
                        const minutes = Math.floor(seconds / 60)
                        if (minutes < 60) return `${minutes} min${minutes > 1 ? 's' : ''} ago`
                        const hours = Math.floor(minutes / 60)
                        if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
                        return then.toLocaleDateString()
                      })()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderAppointments = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">All Today's Appointments</h3>
        </div>
        <div className="p-6">
          {appointments.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-10 w-10 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No appointments scheduled for today</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Doctor</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {appointments.map((apt) => (
                    <tr key={apt.id || apt._id} className={`hover:bg-gray-50 ${apt.status === 'pending' ? 'bg-amber-50/50' : ''}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-full bg-rose-100 flex items-center justify-center mr-3">
                            <User className="h-4 w-4 text-rose-600" />
                          </div>
                          <div className="text-sm font-medium text-gray-900">{getPatientName(apt)}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getDoctorName(apt)}
                        {apt.specialization && <div className="text-xs text-gray-400">{apt.specialization}</div>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatTime(apt.appointment_date)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {apt.reason || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(apt.status)}`}>
                          {getStatusIcon(apt.status)}
                          {apt.status?.charAt(0).toUpperCase() + apt.status?.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center space-x-2">
                          {apt.status === 'pending' && (
                            <button
                              onClick={() => handleUpdateStatus(apt.id || apt._id, 'confirmed')}
                              disabled={processingId === (apt.id || apt._id)}
                              className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 disabled:opacity-50"
                            >
                              Confirm
                            </button>
                          )}
                          {(apt.status === 'pending' || apt.status === 'confirmed' || apt.status === 'scheduled') && (
                            <button
                              onClick={() => handleUpdateStatus(apt.id || apt._id, 'cancelled')}
                              disabled={processingId === (apt.id || apt._id)}
                              className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {['pending', 'confirmed', 'completed', 'cancelled'].map((status) => {
          const count = appointments.filter(a => a.status === status).length
          return (
            <div key={status} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase">{status}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{count}</p>
                </div>
                <div className={`p-2 rounded-lg ${getStatusColor(status)}`}>
                  {getStatusIcon(status)}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-rose-200 border-t-rose-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Dashboard...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center py-4 bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3">
          <img src={logo} alt="MRS Logo" className="h-12 w-12 rounded-lg shadow-md" />
          <div>
            <h2 className="text-lg font-bold text-gray-900">Medical Record System</h2>
            <p className="text-xs text-gray-500">University of Gondar Student Clinic</p>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Nurse Dashboard</h1>
          <p className="text-sm text-gray-500">Manage patient intake and vitals</p>
        </div>
        <button onClick={fetchDashboardData}
          className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-6">
          <nav className="flex space-x-8 border-b border-gray-200">
            {['overview', 'appointments'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-rose-500 text-rose-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'appointments' && renderAppointments()}
      </div>
    </div>
  )
}

export default NurseDashboard
