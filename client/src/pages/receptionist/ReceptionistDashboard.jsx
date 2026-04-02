import React, { useState, useEffect, useCallback } from 'react'
import { Calendar, Users, Clock, DollarSign, UserCheck, AlertCircle, RefreshCw, TrendingUp, Building2, Phone, Shield, ClipboardList, MapPin, Award, Activity } from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import logo from '../../assets/logo.png'
import activityService from '../../services/activityService'

const ReceptionistDashboard = () => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState(null)
  const [queue, setQueue] = useState([])
  const [activities, setActivities] = useState([])
  const [activitiesLoading, setActivitiesLoading] = useState(true)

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

  useEffect(() => {
    fetchDashboard()
    setActivitiesLoading(true)
    fetchActivities()
    const interval = setInterval(fetchActivities, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchActivities])

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      const [dashRes, queueRes] = await Promise.all([
        api.get('/reception/dashboard'),
        api.get('/reception/queue')
      ])
      if (dashRes?.data) setDashboardData(dashRes.data)
      if (queueRes?.data?.queue) setQueue(queueRes.data.queue)
    } catch (err) {
      console.error('Error fetching dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const stats = dashboardData ? [
    { title: "Today's Appointments", value: dashboardData.today_appointments || 0, icon: Calendar, color: 'bg-blue-500', change: 'Scheduled for today' },
    { title: 'Waiting Patients', value: dashboardData.waiting_patients || 0, icon: Clock, color: 'bg-blue-400', change: 'In queue now' },
    { title: 'Completed Today', value: dashboardData.completed_today || 0, icon: UserCheck, color: 'bg-blue-500', change: 'Patients served' },
    { title: 'Total Patients', value: dashboardData.total_patients || 0, icon: Users, color: 'bg-blue-500', change: 'Registered patients' },
    { title: 'Bills Today', value: dashboardData.billing?.total_bills || 0, icon: DollarSign, color: 'bg-blue-400', change: `ETB ${(dashboardData.billing?.total_amount || 0).toFixed(2)}` },
    { title: 'Collected Today', value: `ETB ${(dashboardData.billing?.total_paid || 0).toFixed(2)}`, icon: TrendingUp, color: 'bg-blue-500', change: 'Payments received' },
  ] : []

  const receptionistProfile = {
    name: 'Hana Girma',
    title: 'Front Desk Receptionist',
    department: 'University of Gondar Student Clinic',
    employeeId: 'REC-2021-0012',
    experience: '3 years',
    certifications: ['Customer Service Excellence', 'Medical Office Administration', 'First Aid Certified'],
    supervisor: 'Clinic Manager Dr. Tigist Worku'
  };

  const clinicSchedule = {
    weekday: 'Monday - Friday: 8:00 AM - 5:00 PM',
    saturday: 'Saturday: 8:00 AM - 1:00 PM',
    sunday: 'Sunday: Closed (Emergency Only)',
    peakHours: '9:00 AM - 11:00 AM & 2:00 PM - 4:00 PM',
    lunchBreak: '12:00 PM - 1:00 PM (Reduced Staff)'
  };

  const departmentDirectory = [
    { name: 'General Medicine', location: 'Ground Floor, Room 101', phone: '+251 581 110 210', head: 'Dr. Alemayehu Tadesse' },
    { name: 'Laboratory', location: 'Ground Floor, Room 105', phone: '+251 581 110 206', head: 'Dr. Mulugeta Alemu' },
    { name: 'Pharmacy', location: 'First Floor, Room 201', phone: '+251 581 110 207', head: 'Sara Bekele' },
    { name: 'Nursing Station', location: 'Ground Floor, Room 102', phone: '+251 581 110 208', head: 'Nurse Mgr. Helen Bekele' },
    { name: 'Emergency', location: 'Ground Floor, East Wing', phone: '+251 581 110 205', head: 'Emergency Duty Doctor' }
  ];

  const quickActions = [
    { label: 'Register Patient', icon: UserCheck, color: 'from-blue-500 to-blue-600' },
    { label: 'Book Appointment', icon: Calendar, color: 'from-blue-500 to-indigo-600' },
    { label: 'Check-In', icon: ClipboardList, color: 'from-blue-400 to-blue-500' },
    { label: 'View Queue', icon: Users, color: 'from-blue-500 to-blue-600' }
  ];

  const receptionistDuties = [
    { duty: 'Patient Registration', description: 'Register new patients and verify returning patient information', icon: UserCheck },
    { duty: 'Appointment Scheduling', description: 'Schedule, reschedule, and cancel patient appointments', icon: Calendar },
    { duty: 'Queue Management', description: 'Manage patient flow and notify doctors of waiting patients', icon: Users },
    { duty: 'Billing & Payments', description: 'Process bills, accept payments, and issue receipts', icon: DollarSign }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'waiting': return 'bg-blue-100 text-blue-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      default: return 'bg-blue-100 text-blue-800'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'emergency': return 'bg-blue-100 text-blue-800'
      case 'urgent': return 'bg-blue-100 text-blue-800'
      default: return 'bg-blue-100 text-blue-800'
    }
  }

  const getPatientName = (item) => {
    if (item.patient_id?.first_name) {
      return `${item.patient_id.first_name} ${item.patient_id.last_name || ''}`.trim()
    }
    if (item.patient_id?.user_id?.first_name) {
      return `${item.patient_id.user_id.first_name} ${item.patient_id.user_id.last_name}`
    }
    return 'Unknown Patient'
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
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
            <p className="text-xs text-gray-500">Reception Desk - University of Gondar Student Clinic</p>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Receptionist Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome back, {user?.first_name}</p>
        </div>
        <button onClick={fetchDashboard} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          <RefreshCw className="h-4 w-4 mr-2" /> Refresh
        </button>
      </div>

      {/* Receptionist Profile + Clinic Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Receptionist Profile */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <UserCheck className="h-8 w-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">{receptionistProfile.name}</h3>
              <p className="text-sm text-blue-600 font-medium">{receptionistProfile.title}</p>
              <p className="text-sm text-gray-500">{receptionistProfile.department}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center space-x-1.5 text-gray-600">
                  <Award className="h-4 w-4 text-gray-400" />
                  <span>ID: {receptionistProfile.employeeId}</span>
                </div>
                <div className="flex items-center space-x-1.5 text-gray-600">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span>{receptionistProfile.experience} exp.</span>
                </div>
              </div>
              <div className="mt-3">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Certifications</p>
                <div className="flex flex-wrap gap-2">
                  {receptionistProfile.certifications.map((cert) => (
                    <span key={cert} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-lg">
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clinic Schedule */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Clinic Operating Hours</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-700">Weekdays</span>
              <span className="text-sm font-medium text-gray-900">{clinicSchedule.weekday}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-700">Saturday</span>
              <span className="text-sm font-medium text-gray-900">{clinicSchedule.saturday}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-700">Sunday</span>
              <span className="text-sm font-medium text-gray-900">{clinicSchedule.sunday}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-sm text-blue-700">Peak Hours</span>
              <span className="text-sm font-medium text-blue-900">{clinicSchedule.peakHours}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions + Receptionist Duties */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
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

        {/* Receptionist Duties */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Front Desk Responsibilities</h3>
          <div className="space-y-3">
            {receptionistDuties.map((item, idx) => (
              <div key={idx} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <item.icon className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.duty}</p>
                  <p className="text-xs text-gray-500">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Department Directory */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Building2 className="h-5 w-5 text-gray-500" />
            <h3 className="text-lg font-medium text-gray-900">Department Directory</h3>
          </div>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {departmentDirectory.map((dept, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <h4 className="font-medium text-gray-900 mb-2">{dept.name}</h4>
                <div className="space-y-1 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-3.5 w-3.5 text-gray-400" />
                    <span>{dept.location}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="h-3.5 w-3.5 text-gray-400" />
                    <span>{dept.phone}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Shield className="h-3.5 w-3.5 text-gray-400" />
                    <span>{dept.head}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-white shadow rounded-lg p-5">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-400">{stat.change}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Current Patient Queue</h3>
          <span className="text-sm text-gray-500">{queue.filter(q => q.status === 'waiting').length} waiting</span>
        </div>
        <div className="p-6">
          {queue.length > 0 ? (
            <div className="space-y-3">
              {queue.filter(q => q.status !== 'completed').slice(0, 10).map((item) => (
                <div key={item._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-700">
                      #{item.queue_number}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{getPatientName(item)}</p>
                      <p className="text-sm text-gray-500">
                        {item.doctor_id?.first_name ? `Dr. ${item.doctor_id.first_name} ${item.doctor_id.last_name}` : 'No doctor assigned'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {item.priority !== 'normal' && (
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(item.priority)}`}>
                        {item.priority}
                      </span>
                    )}
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(item.status)}`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <UserCheck className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No patients in queue</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center">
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
                  <div className="w-2 h-2 rounded-full bg-teal-500 flex-shrink-0" />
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
}

export default ReceptionistDashboard
