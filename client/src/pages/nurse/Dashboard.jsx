import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Calendar, Activity, Heart, Thermometer, Clock, RefreshCw, UserCheck, Stethoscope, AlertCircle, ChevronRight } from 'lucide-react'
import { api } from '../../services/api'

const NurseDashboard = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    vitalsRecordedToday: 0,
    pendingVitals: 0
  })
  const [recentVitals, setRecentVitals] = useState([])
  const [todayAppointments, setTodayAppointments] = useState([])
  const [recentActivities, setRecentActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDashboardData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [patientsRes, appointmentsRes, vitalsRes, activitiesRes] = await Promise.allSettled([
        api.get('/patients', { params: { limit: 1 } }),
        api.get('/appointments', { params: { limit: 10, status: 'confirmed' } }),
        api.get('/vitals', { params: { limit: 5 } }),
        api.get('/activities', { params: { limit: 6 } })
      ])

      if (patientsRes.status === 'fulfilled' && patientsRes.value?.data) {
        const patientData = patientsRes.value.data
        setStats(prev => ({
          ...prev,
          totalPatients: patientData.pagination?.total || patientData.patients?.length || 0
        }))
      }

      if (appointmentsRes.status === 'fulfilled' && appointmentsRes.value?.data) {
        const apptData = appointmentsRes.value.data
        const appointments = apptData.appointments || apptData || []
        const today = new Date().toISOString().split('T')[0]
        const todayAppts = appointments.filter(a => {
          const apptDate = new Date(a.appointment_date).toISOString().split('T')[0]
          return apptDate === today
        })
        setTodayAppointments(appointments.slice(0, 5))
        setStats(prev => ({
          ...prev,
          todayAppointments: todayAppts.length || appointments.length
        }))
      }

      if (vitalsRes.status === 'fulfilled' && vitalsRes.value?.data) {
        const vitalsData = vitalsRes.value.data
        const vitals = vitalsData.vitalSigns || vitalsData || []
        setRecentVitals(Array.isArray(vitals) ? vitals : [])
        setStats(prev => ({
          ...prev,
          vitalsRecordedToday: vitals.length
        }))
      }

      if (activitiesRes.status === 'fulfilled' && activitiesRes.value?.data) {
        const actData = activitiesRes.value.data
        setRecentActivities(actData.activities || actData || [])
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
    const interval = setInterval(fetchDashboardData, 60000)
    return () => clearInterval(interval)
  }, [fetchDashboardData])

  const getTimeAgo = (timestamp) => {
    const now = new Date()
    const then = new Date(timestamp)
    const seconds = Math.floor((now - then) / 1000)
    if (seconds < 60) return 'Just now'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes} min${minutes > 1 ? 's' : ''} ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    const days = Math.floor(hours / 24)
    return `${days} day${days > 1 ? 's' : ''} ago`
  }

  const statsCards = [
    {
      title: 'Total Patients',
      value: loading ? '...' : stats.totalPatients.toLocaleString(),
      icon: Users,
      gradient: 'from-blue-500 to-indigo-600',
      shadow: 'shadow-blue-500/25',
      description: 'Registered patients',
      route: '/patients'
    },
    {
      title: "Today's Appointments",
      value: loading ? '...' : stats.todayAppointments.toLocaleString(),
      icon: Calendar,
      gradient: 'from-emerald-500 to-teal-600',
      shadow: 'shadow-emerald-500/25',
      description: 'Scheduled for today',
      route: '/appointments'
    },
    {
      title: 'Vitals Recorded',
      value: loading ? '...' : stats.vitalsRecordedToday.toLocaleString(),
      icon: Heart,
      gradient: 'from-rose-500 to-pink-600',
      shadow: 'shadow-rose-500/25',
      description: 'Recorded today',
      route: '/vitals'
    },
    {
      title: 'Active Queue',
      value: loading ? '...' : stats.todayAppointments.toLocaleString(),
      icon: Activity,
      gradient: 'from-amber-500 to-orange-600',
      shadow: 'shadow-amber-500/25',
      description: 'Patients waiting',
      route: '/queue'
    }
  ]

  const quickActions = [
    { label: 'Record Vitals', icon: Heart, route: '/vitals', gradient: 'from-rose-500 to-pink-600' },
    { label: 'Register Patient', icon: UserCheck, route: '/patient-registration', gradient: 'from-blue-500 to-indigo-600' },
    { label: 'View Appointments', icon: Calendar, route: '/appointments', gradient: 'from-emerald-500 to-teal-600' },
    { label: 'Patient Records', icon: Stethoscope, route: '/patients', gradient: 'from-violet-500 to-purple-600' }
  ]

  return (
    <div className="space-y-8 animate-fadeIn w-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nurse Dashboard</h1>
          <p className="text-gray-500 mt-1">Monitor patient vitals and manage daily tasks</p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
          <span className="text-sm text-gray-600">Refresh</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-red-700 text-sm">Failed to load dashboard data: {error}</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => (
          <button
            key={stat.title}
            onClick={() => navigate(stat.route)}
            className="text-left bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-gray-200 transition-all duration-200 group"
          >
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-lg ${stat.shadow} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-500 truncate">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{stat.value}</p>
                <p className="text-xs text-gray-400 mt-1">{stat.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Vitals */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between p-6 pb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Vital Signs</h3>
            <button
              onClick={() => navigate('/vitals')}
              className="text-sm text-indigo-600 hover:text-indigo-800 font-semibold transition-colors hover:underline underline-offset-2"
            >
              View all &rarr;
            </button>
          </div>
          <div className="px-6 pb-6">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 text-gray-300 animate-spin" />
              </div>
            ) : recentVitals.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Thermometer className="h-8 w-8 text-gray-200 mb-2" />
                <p className="text-sm text-gray-400">No vital signs recorded yet</p>
                <button
                  onClick={() => navigate('/vitals')}
                  className="mt-3 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Record vitals now
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left text-xs font-medium text-gray-500 uppercase py-2">Patient</th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase py-2">BP</th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase py-2">HR</th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase py-2">Temp</th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase py-2">O2 Sat</th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {recentVitals.map((vital, idx) => (
                      <tr key={vital.id || idx} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 text-sm font-medium text-gray-900">
                          {vital.patient_first_name || vital.patient_name || `Patient #${vital.patient_id}`}
                        </td>
                        <td className="py-3 text-sm text-gray-600">
                          {vital.blood_pressure_systolic && vital.blood_pressure_diastolic
                            ? `${vital.blood_pressure_systolic}/${vital.blood_pressure_diastolic}`
                            : '—'}
                        </td>
                        <td className="py-3 text-sm text-gray-600">
                          {vital.heart_rate ? `${vital.heart_rate} bpm` : '—'}
                        </td>
                        <td className="py-3 text-sm text-gray-600">
                          {vital.temperature ? `${vital.temperature}°${vital.temperature_unit || 'F'}` : '—'}
                        </td>
                        <td className="py-3 text-sm text-gray-600">
                          {vital.oxygen_saturation ? `${vital.oxygen_saturation}%` : '—'}
                        </td>
                        <td className="py-3 text-xs text-gray-400">
                          {vital.recorded_at ? getTimeAgo(vital.recorded_at) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => navigate(action.route)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group border border-gray-100"
              >
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${action.gradient} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-200`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-gray-800 font-medium flex-1 text-left">{action.label}</span>
                <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
              </button>
            ))}
          </div>

          {/* Recent Activity */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Recent Activity</h4>
            {recentActivities.length === 0 ? (
              <p className="text-xs text-gray-400">No recent activity</p>
            ) : (
              <div className="space-y-2">
                {recentActivities.slice(0, 4).map((activity, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <Clock className="h-3 w-3 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-600 truncate">{activity.action || activity.description}</span>
                    <span className="text-gray-400 flex-shrink-0">{getTimeAgo(activity.timestamp || activity.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Today's Appointments */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between p-6 pb-4">
          <h3 className="text-lg font-semibold text-gray-900">Upcoming Appointments</h3>
          <button
            onClick={() => navigate('/appointments')}
            className="text-sm text-indigo-600 hover:text-indigo-800 font-semibold transition-colors hover:underline underline-offset-2"
          >
            View all &rarr;
          </button>
        </div>
        <div className="px-6 pb-6">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 text-gray-300 animate-spin" />
            </div>
          ) : todayAppointments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              <Calendar className="h-8 w-8 text-gray-200 mb-2" />
              <p className="text-sm text-gray-400">No upcoming appointments</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {todayAppointments.map((appt) => (
                <div key={appt.id} className="border border-gray-100 rounded-xl p-4 hover:border-gray-200 hover:shadow-sm transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      appt.status === 'confirmed' ? 'bg-green-100 text-green-700'
                        : appt.status === 'pending' ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {appt.status}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(appt.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-900">
                    {appt.patient_first_name
                      ? `${appt.patient_first_name} ${appt.patient_last_name}`
                      : `Patient #${appt.patient_id}`}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {appt.reason || 'General consultation'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default NurseDashboard
