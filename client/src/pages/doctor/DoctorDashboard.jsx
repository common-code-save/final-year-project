import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  FileText,
  Calendar,
  Activity,
  Clock,
  AlertCircle,
  CheckCircle,
  Eye,
  Plus,
  Search,
  Stethoscope,
  Pill,
  ClipboardList,
  Building2,
  Phone,
  Award,
  BookOpen,
  RefreshCw,
  TestTube,
  UserPlus,
  Heart,
  Thermometer,
  Droplets,
  Wind,
  ArrowRight,
  User
} from 'lucide-react'
import logo from '../../assets/logo.png'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import activityService from '../../services/activityService'

const DoctorDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [searchTerm, setSearchTerm] = useState('')
  const [activities, setActivities] = useState([])
  const [activitiesLoading, setActivitiesLoading] = useState(true)
  const [loading, setLoading] = useState(true)
  const [doctorProfile, setDoctorProfile] = useState(null)
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    pendingLabTests: 0,
    activePrescriptions: 0,
    completedToday: 0,
    waitingPatients: 0
  })
  const [todayAppointments, setTodayAppointments] = useState([])
  const [patientQueue, setPatientQueue] = useState([])
  const [recentPatients, setRecentPatients] = useState([])
  const [pendingLabTests, setPendingLabTests] = useState([])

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

      const doctorRes = await api.get('/doctors/me').catch(() => null)
      let doctorId = null
      if (doctorRes?.data?.doctor) {
        const doc = doctorRes.data.doctor
        doctorId = doc._id || doc.id
        setDoctorProfile({
          ...doc,
          name: `${doc.user_id?.first_name || user?.first_name || ''} ${doc.user_id?.last_name || user?.last_name || ''}`.trim(),
          specialization: doc.specialization || 'General Medicine',
          department: doc.department || 'Student Health Services',
          license: doc.license_number || 'N/A',
          experience: doc.years_experience ? `${doc.years_experience} years` : 'N/A',
          education: doc.education || 'N/A',
          phone: doc.user_id?.phone || user?.phone || 'N/A',
          email: doc.user_id?.email || user?.email || 'N/A'
        })
      }

      const today = new Date().toISOString().split('T')[0]
      const [
        appointmentsRes,
        patientsRes,
        labRes,
        prescriptionsRes,
        queueRes
      ] = await Promise.all([
        api.get('/appointments', { params: { date: today, limit: 50 } }).catch(() => null),
        api.get('/patients', { params: { limit: 5 } }).catch(() => null),
        api.get('/lab', { params: { status: 'ordered', limit: 10 } }).catch(() => null),
        api.get('/prescriptions', { params: { status: 'active', limit: 5 } }).catch(() => null),
        api.get('/reception/queue', { params: { status: 'waiting' } }).catch(() => null)
      ])

      if (appointmentsRes?.data) {
        const appts = appointmentsRes.data.appointments || appointmentsRes.data.data?.appointments || []
        const todayAppts = Array.isArray(appts) ? appts : []
        setTodayAppointments(todayAppts)
        setStats(prev => ({
          ...prev,
          todayAppointments: todayAppts.length,
          completedToday: todayAppts.filter(a => a.status === 'completed').length
        }))
      }

      if (patientsRes?.data) {
        const patients = patientsRes.data.patients || patientsRes.data.data?.patients || []
        setRecentPatients(Array.isArray(patients) ? patients : [])
        setStats(prev => ({ ...prev, totalPatients: patientsRes.data.total || patients.length }))
      }

      if (labRes?.data) {
        const labs = labRes.data.labTests || labRes.data.data?.labTests || labRes.data.data?.tests || []
        const labList = Array.isArray(labs) ? labs : []
        setPendingLabTests(labList)
        setStats(prev => ({ ...prev, pendingLabTests: labList.length }))
      }

      if (prescriptionsRes?.data) {
        const prescs = prescriptionsRes.data.prescriptions || prescriptionsRes.data.data?.prescriptions || []
        setStats(prev => ({ ...prev, activePrescriptions: Array.isArray(prescs) ? prescs.length : 0 }))
      }

      if (queueRes?.data) {
        const queue = queueRes.data.queue || queueRes.data.patients || queueRes.data.data?.queue || []
        const queueList = Array.isArray(queue) ? queue : []
        setPatientQueue(queueList)
        setStats(prev => ({ ...prev, waitingPatients: queueList.length }))
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchDashboardData()
    fetchActivities()
    const interval = setInterval(fetchActivities, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchDashboardData, fetchActivities])

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'waiting': return 'bg-yellow-100 text-yellow-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      case 'scheduled': return 'bg-gray-100 text-gray-800'
      case 'in_progress': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'emergency': return 'bg-red-200 text-red-900'
      case 'urgent': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'normal': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPatientName = (item) => {
    if (item.patient_id?.first_name) return `${item.patient_id.first_name} ${item.patient_id.last_name || ''}`.trim()
    if (item.patient_id?.user_id) return `${item.patient_id.user_id.first_name} ${item.patient_id.user_id.last_name}`
    if (item.first_name) return `${item.first_name} ${item.last_name || ''}`.trim()
    return 'Unknown Patient'
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  const quickActions = [
    { label: 'Patient Queue', icon: Users, path: '/patients', color: 'from-blue-500 to-indigo-600' },
    { label: 'Write Diagnosis', icon: ClipboardList, path: '/diagnosis', color: 'from-emerald-500 to-teal-600' },
    { label: 'Prescriptions', icon: Pill, path: '/prescriptions', color: 'from-amber-500 to-orange-600' },
    { label: 'Medical Records', icon: FileText, path: '/medical-records', color: 'from-rose-500 to-pink-600' }
  ]

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Doctor Profile + Clinic Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Doctor Profile Card */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Stethoscope className="h-8 w-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">{doctorProfile?.name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Doctor'}</h3>
              <p className="text-sm text-blue-600 font-medium">{doctorProfile?.specialization || 'General Medicine'}</p>
              <p className="text-sm text-gray-500">{doctorProfile?.department || 'Student Health Services'}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center space-x-1.5 text-gray-600">
                  <Award className="h-4 w-4 text-gray-400" />
                  <span>License: {doctorProfile?.license || 'N/A'}</span>
                </div>
                <div className="flex items-center space-x-1.5 text-gray-600">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span>{doctorProfile?.experience || 'N/A'} exp.</span>
                </div>
                <div className="flex items-center space-x-1.5 text-gray-600">
                  <BookOpen className="h-4 w-4 text-gray-400" />
                  <span>{doctorProfile?.education || 'N/A'}</span>
                </div>
                <div className="flex items-center space-x-1.5 text-gray-600">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span>{doctorProfile?.phone || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clinic Information */}
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">University of Gondar Student Clinic</h3>
              <p className="text-sm text-gray-500">College of Medicine and Health Sciences</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center space-x-2 text-gray-600">
              <Clock className="h-4 w-4 text-gray-400" />
              <span>Mon-Fri: 8:00 AM - 5:00 PM</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Phone className="h-4 w-4 text-gray-400" />
              <span>Main: +251 581 110 204 | Emergency: +251 581 110 205</span>
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Departments</p>
            <div className="flex flex-wrap gap-2">
              {['General Medicine', 'Laboratory', 'Pharmacy', 'Nursing Station', 'Emergency Care'].map((dept) => (
                <span key={dept} className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-lg">
                  {dept}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div className="bg-white shadow rounded-lg p-5">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500">
              <Calendar className="h-5 w-5 text-white" />
            </div>
            <div className="ml-3">
              <p className="text-xs font-medium text-gray-500">Today's Appts</p>
              <p className="text-xl font-semibold text-gray-900">{stats.todayAppointments}</p>
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-5">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-500">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <div className="ml-3">
              <p className="text-xs font-medium text-gray-500">Waiting</p>
              <p className="text-xl font-semibold text-gray-900">{stats.waitingPatients}</p>
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-5">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <CheckCircle className="h-5 w-5 text-white" />
            </div>
            <div className="ml-3">
              <p className="text-xs font-medium text-gray-500">Completed</p>
              <p className="text-xl font-semibold text-gray-900">{stats.completedToday}</p>
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-5">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-500">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div className="ml-3">
              <p className="text-xs font-medium text-gray-500">Total Patients</p>
              <p className="text-xl font-semibold text-gray-900">{stats.totalPatients}</p>
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-5">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-amber-500">
              <TestTube className="h-5 w-5 text-white" />
            </div>
            <div className="ml-3">
              <p className="text-xs font-medium text-gray-500">Pending Labs</p>
              <p className="text-xl font-semibold text-gray-900">{stats.pendingLabTests}</p>
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-5">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-rose-500">
              <Pill className="h-5 w-5 text-white" />
            </div>
            <div className="ml-3">
              <p className="text-xs font-medium text-gray-500">Active Rx</p>
              <p className="text-xl font-semibold text-gray-900">{stats.activePrescriptions}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions + Patient Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
          </div>
          <div className="p-5 grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => navigate(action.path)}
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

        {/* Patient Queue */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center">
                <Clock className="h-4 w-4 text-white" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">Patient Queue</h3>
              {stats.waitingPatients > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold bg-yellow-100 text-yellow-800 rounded-full">
                  {stats.waitingPatients} waiting
                </span>
              )}
            </div>
            <button onClick={() => navigate('/patients')} className="text-blue-600 hover:text-blue-800 text-sm">
              View All
            </button>
          </div>
          <div className="p-4 max-h-72 overflow-y-auto">
            {patientQueue.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No patients waiting</p>
              </div>
            ) : (
              <div className="space-y-2">
                {patientQueue.slice(0, 5).map((item, idx) => (
                  <div key={item._id || item.id || idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{getPatientName(item)}</p>
                        <p className="text-xs text-gray-500">
                          {item.queue_number ? `#${item.queue_number}` : ''} {item.reason || item.appointment_id?.reason || ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getPriorityColor(item.priority)}`}>
                        {item.priority || 'normal'}
                      </span>
                      <button
                        onClick={() => navigate(`/patients`)}
                        className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                        title="Start Consultation"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Today's Appointments + Pending Lab Tests */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Appointments */}
        <div className="lg:col-span-2 bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Today's Appointments</h3>
            <button onClick={() => navigate('/appointments')} className="text-blue-600 hover:text-blue-800 text-sm">
              View All
            </button>
          </div>
          <div className="p-6">
            {todayAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No appointments scheduled for today</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayAppointments.slice(0, 6).map((apt) => (
                  <div key={apt._id || apt.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{getPatientName(apt)}</p>
                        <p className="text-sm text-gray-500">{formatTime(apt.appointment_date)} {apt.reason ? `| ${apt.reason}` : ''}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(apt.status)}`}>
                      {apt.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Pending Lab Tests */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Pending Lab Tests</h3>
            <span className="px-2 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 rounded-full">
              {pendingLabTests.length} pending
            </span>
          </div>
          <div className="p-4 max-h-80 overflow-y-auto">
            {pendingLabTests.length === 0 ? (
              <div className="text-center py-8">
                <TestTube className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No pending lab tests</p>
              </div>
            ) : (
              <div className="space-y-2">
                {pendingLabTests.slice(0, 5).map((lab) => (
                  <div key={lab._id || lab.id} className="p-3 bg-amber-50 border border-amber-100 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{lab.test_name}</p>
                        <p className="text-xs text-gray-500">{getPatientName(lab)}</p>
                      </div>
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-amber-100 text-amber-800">
                        {lab.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Patients */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Recent Patients</h3>
          <button onClick={() => navigate('/patients')} className="text-blue-600 hover:text-blue-800 text-sm">
            View All
          </button>
        </div>
        <div className="p-6">
          {recentPatients.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-10 w-10 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No recent patients</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentPatients.map((patient) => {
                const pId = patient._id || patient.id
                return (
                  <div key={pId} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <User className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{patient.first_name || ''} {patient.last_name || ''}</p>
                          <p className="text-xs text-gray-500">{patient.age || 'N/A'} {patient.gender ? `| ${patient.gender}` : ''}</p>
                        </div>
                      </div>
                      <button onClick={() => navigate('/patients')} className="text-blue-600 hover:text-blue-800">
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">MRN:</span>
                        <span className="text-gray-900 font-medium">{patient.mrn || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Campus:</span>
                        <span className="text-gray-900">{patient.campus || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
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
                  <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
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

  const renderReports = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Pending Lab Results</h3>
        </div>
        <div className="p-6">
          {pendingLabTests.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-10 w-10 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No pending lab results</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingLabTests.map((lab) => (
                <div key={lab._id || lab.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                      <TestTube className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{lab.test_name}</p>
                      <p className="text-sm text-gray-500">{getPatientName(lab)} {lab.test_type ? `| ${lab.test_type}` : ''}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(lab.status)}`}>
                    {lab.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">Loading Dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Logo Header */}
      <div className="flex items-center justify-center py-4 bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3">
          <img src={logo} alt="MRS Logo" className="h-12 w-12 rounded-lg shadow-md" />
          <div>
            <h2 className="text-lg font-bold text-gray-900">Medical Record System</h2>
            <p className="text-xs text-gray-500">University of Gondar Student Clinic</p>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Doctor Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome back, Dr. {user?.first_name || 'Doctor'}. Manage your patients and appointments.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => { fetchDashboardData(); fetchActivities(); }}
            className="flex items-center px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => navigate('/appointments')}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Appointment
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {['overview', 'reports'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'reports' && renderReports()}
        </div>
      </div>
    </div>
  )
}

export default DoctorDashboard
