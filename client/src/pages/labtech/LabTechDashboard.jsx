import React, { useState, useEffect, useCallback } from 'react'
import { 
  TestTube, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  Users,
  Beaker,
  Microscope,
  Shield,
  Building2,
  Award,
  Phone,
  ClipboardList,
  Target,
  Zap,
  RefreshCw,
  Activity
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { api } from '../../services/api'
import logo from '../../assets/logo.png'
import activityService from '../../services/activityService'

const LabTechDashboard = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [filterStatus, setFilterStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [labStats, setLabStats] = useState({})
  const [pendingTests, setPendingTests] = useState([])
  const [recentTests, setRecentTests] = useState([])
  const [testTypes, setTestTypes] = useState([])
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
    fetchDashboardData()
    setActivitiesLoading(true)
    fetchActivities()
    const interval = setInterval(fetchActivities, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchActivities])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')

      const [statsRes, pendingRes, allRes, typesRes] = await Promise.allSettled([
        api.get('/lab/stats'),
        api.get('/lab/pending'),
        api.get('/lab', { params: { limit: 20 } }),
        api.get('/lab/test-types')
      ])

      if (statsRes.status === 'fulfilled' && statsRes.value?.data?.stats) {
        setLabStats(statsRes.value.data.stats)
      }

      if (pendingRes.status === 'fulfilled' && pendingRes.value?.data?.labTests) {
        setPendingTests(pendingRes.value.data.labTests)
      }

      if (allRes.status === 'fulfilled') {
        const data = allRes.value?.data
        if (data?.labTests) {
          setRecentTests(data.labTests)
        }
      }

      if (typesRes.status === 'fulfilled' && typesRes.value?.data?.testTypes) {
        const types = typesRes.value.data.testTypes
        const colors = ['bg-blue-500', 'bg-blue-400', 'bg-blue-600', 'bg-blue-500', 'bg-blue-400', 'bg-blue-600']
        setTestTypes(types.map((t, i) => ({
          name: t || 'Other',
          count: 0,
          color: colors[i % colors.length]
        })))
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const totalOrdered = labStats.ordered || 0
  const totalSampleCollected = labStats.sample_collected || 0
  const totalProcessing = labStats.processing || 0
  const totalCompleted = labStats.completed || 0
  const totalCancelled = labStats.cancelled || 0
  const totalAll = totalOrdered + totalSampleCollected + totalProcessing + totalCompleted + totalCancelled

  const stats = [
    {
      title: 'Total Tests',
      value: totalAll,
      icon: TestTube,
      color: 'bg-blue-500',
      change: 'All time',
      description: 'Total lab tests in system'
    },
    {
      title: 'Pending Tests',
      value: totalOrdered + totalSampleCollected,
      icon: Clock,
      color: 'bg-blue-400',
      change: `${totalOrdered} ordered, ${totalSampleCollected} collected`,
      description: 'Awaiting processing'
    },
    {
      title: 'In Progress',
      value: totalProcessing,
      icon: RefreshCw,
      color: 'bg-blue-500',
      change: 'Currently processing',
      description: 'Being analyzed'
    },
    {
      title: 'Completed',
      value: totalCompleted,
      icon: CheckCircle,
      color: 'bg-blue-500',
      change: totalCancelled > 0 ? `${totalCancelled} cancelled` : 'All clear',
      description: 'Successfully completed'
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'ordered': return 'bg-blue-100 text-blue-800'
      case 'sample_collected': return 'bg-blue-100 text-blue-800'
      case 'processing': return 'bg-blue-100 text-blue-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      case 'cancelled': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (status) => {
    switch (status) {
      case 'ordered': return 'bg-blue-100 text-blue-800'
      case 'sample_collected': return 'bg-blue-100 text-blue-800'
      case 'processing': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPatientName = (test) => {
    if (test.patient_id?.user_id) {
      return `${test.patient_id.user_id.first_name || ''} ${test.patient_id.user_id.last_name || ''}`.trim()
    }
    if (test.patient_id?.first_name) {
      return `${test.patient_id.first_name} ${test.patient_id.last_name || ''}`.trim()
    }
    return 'Unknown Patient'
  }

  const getDoctorName = (test) => {
    if (test.doctor_id?.user_id) {
      return `Dr. ${test.doctor_id.user_id.first_name || ''} ${test.doctor_id.user_id.last_name || ''}`.trim()
    }
    return 'Unknown Doctor'
  }

  const labTechProfile = {
    name: user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : 'Lab Technician',
    title: 'Medical Laboratory Technologist',
    department: 'University of Gondar Student Clinic Laboratory',
    specialization: 'Clinical Chemistry & Hematology'
  }

  const labDepartmentInfo = {
    name: 'Clinical Laboratory',
    location: 'Ground Floor, Main Clinic Building',
    phone: '+251 581 110 206',
    operatingHours: 'Monday - Saturday: 7:00 AM - 6:00 PM | Sunday: Emergency Only',
    sections: ['Hematology', 'Clinical Chemistry', 'Urinalysis', 'Microbiology', 'Serology'],
    turnaroundTime: 'Routine: 2-4 hours | Urgent: 30-60 minutes'
  }

  const equipmentStatus = [
    { name: 'Hematology Analyzer', status: 'operational', testsToday: totalAll > 0 ? Math.ceil(totalAll * 0.3) : 0 },
    { name: 'Chemistry Analyzer', status: 'operational', testsToday: totalAll > 0 ? Math.ceil(totalAll * 0.4) : 0 },
    { name: 'Microscope', status: 'operational', testsToday: totalAll > 0 ? Math.ceil(totalAll * 0.2) : 0 },
    { name: 'Centrifuge', status: 'operational', testsToday: totalAll > 0 ? Math.ceil(totalAll * 0.1) : 0 }
  ]

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-start space-x-4">
            <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Microscope className="h-8 w-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">{labTechProfile.name}</h3>
              <p className="text-sm text-blue-600 font-medium">{labTechProfile.title}</p>
              <p className="text-sm text-gray-500">{labTechProfile.department}</p>
              <div className="mt-3 flex items-center space-x-1.5 text-gray-600">
                <Beaker className="h-4 w-4 text-gray-400" />
                <span className="text-sm">{labTechProfile.specialization}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{labDepartmentInfo.name}</h3>
              <p className="text-sm text-gray-500">{labDepartmentInfo.location}</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center space-x-2 text-gray-600">
              <Clock className="h-4 w-4 text-gray-400" />
              <span>{labDepartmentInfo.operatingHours}</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Phone className="h-4 w-4 text-gray-400" />
              <span>{labDepartmentInfo.phone}</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Zap className="h-4 w-4 text-gray-400" />
              <span>{labDepartmentInfo.turnaroundTime}</span>
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Lab Sections</p>
            <div className="flex flex-wrap gap-2">
              {labDepartmentInfo.sections.map((section) => (
                <span key={section} className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-lg">
                  {section}
                </span>
              ))}
            </div>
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
            <h3 className="text-lg font-medium text-gray-900">Recent Tests</h3>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
            >
              <option value="all">All Status</option>
              <option value="ordered">Ordered</option>
              <option value="sample_collected">Sample Collected</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="p-6">
            {recentTests.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <TestTube className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p>No tests found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentTests
                  .filter(test => filterStatus === 'all' || test.status === filterStatus)
                  .slice(0, 8)
                  .map((test) => (
                  <div key={test._id || test.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <TestTube className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{getPatientName(test)}</p>
                        <p className="text-sm text-gray-500">{test.test_name} {test.test_type ? `• ${test.test_type}` : ''}</p>
                        <p className="text-xs text-gray-400">
                          {test.ordered_date ? new Date(test.ordered_date).toLocaleDateString() : 'N/A'} by {getDoctorName(test)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(test.status)}`}>
                        {test.status?.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Pending Actions</h3>
          </div>
          <div className="p-6">
            {pendingTests.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p>No pending tests</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingTests.slice(0, 5).map((test) => (
                  <div key={test._id || test.id} className="p-3 border border-blue-200 bg-blue-50 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{getPatientName(test)}</p>
                        <p className="text-sm text-gray-600">{test.test_name}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {test.ordered_date ? new Date(test.ordered_date).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(test.status)}`}>
                        {test.status?.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {testTypes.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Test Types</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {testTypes.map((type) => (
                <div key={type.name} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-2 rounded-lg ${type.color}`}>
                      <Beaker className="h-5 w-5 text-white" />
                    </div>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{type.name}</p>
                  <p className="text-xs text-gray-500">Lab test category</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Equipment Status</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {equipmentStatus.map((equipment, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900 text-sm">{equipment.name}</h4>
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(equipment.status)}`}>
                    {equipment.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{equipment.testsToday} tests today</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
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
                  <div className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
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

  const renderEquipment = () => (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Equipment Status</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {equipmentStatus.map((equipment, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">{equipment.name}</h4>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(equipment.status)}`}>
                    {equipment.status}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Tests Today:</span>
                    <span className="text-gray-900">{equipment.testsToday}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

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
            <p className="text-xs text-gray-500">University of Gondar Student Clinic</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0" />
          <p className="text-sm font-medium text-blue-800">{error}</p>
          <button onClick={fetchDashboardData} className="ml-auto text-sm text-blue-600 underline">Retry</button>
        </div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Laboratory Dashboard</h1>
          <p className="text-sm text-gray-500">Manage lab tests and results</p>
        </div>
        <button onClick={fetchDashboardData}
          className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {['overview', 'equipment'].map((tab) => (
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
          {activeTab === 'equipment' && renderEquipment()}
        </div>
      </div>
    </div>
  )
}

export default LabTechDashboard
