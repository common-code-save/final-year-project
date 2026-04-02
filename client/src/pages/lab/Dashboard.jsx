import React, { useState, useEffect, useCallback } from 'react'
import {
  TestTube,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  RefreshCw,
  FileText,
  Beaker,
  User,
  Calendar,
  Microscope,
  TrendingUp,
  Activity,
  ClipboardList,
  AlertTriangle
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { api } from '../../services/api'
import logo from '../../assets/logo.png'
import activityService from '../../services/activityService'
import toast from 'react-hot-toast'

const LabDashboard = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [stats, setStats] = useState({})
  const [pendingTests, setPendingTests] = useState([])
  const [allTests, setAllTests] = useState([])
  const [testTypes, setTestTypes] = useState([])
  const [activities, setActivities] = useState([])
  const [activitiesLoading, setActivitiesLoading] = useState(true)

  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [processingId, setProcessingId] = useState(null)

  const [selectedTest, setSelectedTest] = useState(null)
  const [showResultForm, setShowResultForm] = useState(false)
  const [resultData, setResultData] = useState({ results: '', normal_range: '' })

  const [viewingTest, setViewingTest] = useState(null)
  const [selectedActivity, setSelectedActivity] = useState(null)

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
      setError('')

      const [statsRes, pendingRes, allRes, typesRes] = await Promise.allSettled([
        api.get('/lab/stats'),
        api.get('/lab/pending'),
        api.get('/lab', { params: { limit: 50 } }),
        api.get('/lab/test-types')
      ])

      if (statsRes.status === 'fulfilled' && statsRes.value?.data?.stats) {
        setStats(statsRes.value.data.stats)
      }

      if (pendingRes.status === 'fulfilled' && pendingRes.value?.data?.labTests) {
        setPendingTests(pendingRes.value.data.labTests)
      }

      if (allRes.status === 'fulfilled') {
        const data = allRes.value?.data
        if (data?.labTests) {
          setAllTests(data.labTests)
        }
      }

      if (typesRes.status === 'fulfilled' && typesRes.value?.data?.testTypes) {
        setTestTypes(typesRes.value.data.testTypes)
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      setError('Failed to load dashboard data')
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
  }, [fetchDashboardData, fetchActivities])

  const handleUpdateStatus = async (testId, status) => {
    try {
      setProcessingId(testId)
      await api.put(`/lab/${testId}`, { status })
      toast.success(`Status updated to ${status.replace('_', ' ')}`)
      fetchDashboardData()
    } catch (err) {
      toast.error('Failed to update status')
    } finally {
      setProcessingId(null)
    }
  }

  const handleSubmitResults = async (e) => {
    e.preventDefault()
    if (!selectedTest) return
    try {
      setProcessingId(selectedTest._id || selectedTest.id)
      await api.put(`/lab/${selectedTest._id || selectedTest.id}/results`, resultData)
      toast.success('Results submitted successfully')
      setShowResultForm(false)
      setSelectedTest(null)
      setResultData({ results: '', normal_range: '' })
      fetchDashboardData()
    } catch (err) {
      toast.error('Failed to submit results')
    } finally {
      setProcessingId(null)
    }
  }

  const totalOrdered = stats.ordered || 0
  const totalSampleCollected = stats.sample_collected || 0
  const totalProcessing = stats.processing || 0
  const totalCompleted = stats.completed || 0
  const totalCancelled = stats.cancelled || 0
  const totalAll = totalOrdered + totalSampleCollected + totalProcessing + totalCompleted + totalCancelled

  const statsCards = [
    {
      title: 'Total Tests',
      value: totalAll,
      icon: TestTube,
      color: 'bg-blue-500',
      change: 'All time',
      description: 'Total lab tests in system'
    },
    {
      title: 'Pending',
      value: totalOrdered + totalSampleCollected,
      icon: Clock,
      color: 'bg-yellow-500',
      change: `${totalOrdered} ordered, ${totalSampleCollected} collected`,
      description: 'Awaiting processing'
    },
    {
      title: 'In Progress',
      value: totalProcessing,
      icon: RefreshCw,
      color: 'bg-purple-500',
      change: 'Currently processing',
      description: 'Being analyzed'
    },
    {
      title: 'Completed',
      value: totalCompleted,
      icon: CheckCircle,
      color: 'bg-green-500',
      change: totalCancelled > 0 ? `${totalCancelled} cancelled` : 'All clear',
      description: 'Successfully completed'
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'ordered': return 'bg-yellow-100 text-yellow-800'
      case 'sample_collected': return 'bg-blue-100 text-blue-800'
      case 'processing': return 'bg-purple-100 text-purple-800'
      case 'completed': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'ordered': return <Clock className="h-4 w-4" />
      case 'sample_collected': return <AlertCircle className="h-4 w-4" />
      case 'processing': return <RefreshCw className="h-4 w-4 animate-spin" />
      case 'completed': return <CheckCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  const getPatientName = (test) => {
    if (test.patient_id?.user_id) {
      return `${test.patient_id.user_id.first_name || ''} ${test.patient_id.user_id.last_name || ''}`.trim()
    }
    if (test.patient_id?.first_name) {
      return `${test.patient_id.first_name} ${test.patient_id.last_name || ''}`.trim()
    }
    if (test.patient_first_name) {
      return `${test.patient_first_name} ${test.patient_last_name || ''}`.trim()
    }
    return 'Unknown Patient'
  }

  const getDoctorName = (test) => {
    if (test.doctor_id?.user_id) {
      return `Dr. ${test.doctor_id.user_id.first_name || ''} ${test.doctor_id.user_id.last_name || ''}`.trim()
    }
    if (test.doctor_first_name) {
      return `Dr. ${test.doctor_first_name} ${test.doctor_last_name || ''}`.trim()
    }
    return 'Unknown Doctor'
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    try {
      return new Date(dateStr).toLocaleDateString()
    } catch {
      return dateStr
    }
  }

  const filteredTests = allTests.filter(test => {
    const patientName = getPatientName(test).toLowerCase()
    const testName = (test.test_name || '').toLowerCase()
    const matchesSearch = !searchTerm || patientName.includes(searchTerm.toLowerCase()) || testName.includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || test.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const labProfile = {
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
              <h3 className="text-lg font-semibold text-gray-900">{labProfile.name}</h3>
              <p className="text-sm text-blue-600 font-medium">{labProfile.title}</p>
              <p className="text-sm text-gray-500">{labProfile.department}</p>
              <div className="mt-3 flex items-center space-x-1.5 text-gray-600">
                <Beaker className="h-4 w-4 text-gray-400" />
                <span className="text-sm">{labProfile.specialization}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-blue-600" />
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
              <Activity className="h-4 w-4 text-gray-400" />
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
        {statsCards.map((stat) => (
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
            {allTests.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <TestTube className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p>No tests found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {allTests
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
                          {formatDate(test.ordered_date)} by {getDoctorName(test)}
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
                        <p className="text-xs text-gray-500 mt-1">{formatDate(test.ordered_date)}</p>
                      </div>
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
      </div>

      {testTypes.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Test Types</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {testTypes.map((type, idx) => (
                <div key={type} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 rounded-lg bg-blue-500">
                      <Beaker className="h-5 w-5 text-white" />
                    </div>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{type}</p>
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
                  <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-800">
                    {equipment.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{equipment.testsToday} tests today</p>
              </div>
            ))}
          </div>
        </div>
      </div>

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
                <button
                  key={idx}
                  onClick={() => setSelectedActivity(activity)}
                  className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors duration-200 text-left"
                >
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
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderRequests = () => (
    <div className="space-y-6">
      <div className="flex gap-4 bg-white p-4 rounded-lg shadow">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by patient or test name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Status</option>
          <option value="ordered">Ordered</option>
          <option value="sample_collected">Sample Collected</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Lab Requests</h3>
          <span className="text-sm text-gray-500">
            {filteredTests.length} test{filteredTests.length !== 1 ? 's' : ''} found
          </span>
        </div>
        {filteredTests.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <ClipboardList className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500">No lab requests found</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Test</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ordered By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTests.map((test) => (
                <tr key={test._id || test.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                        <User className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{getPatientName(test)}</div>
                        {test.patient_id?.mrn && <div className="text-xs text-gray-500">{test.patient_id.mrn}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{test.test_name}</div>
                    {test.test_type && <div className="text-xs text-gray-500">{test.test_type}</div>}
                    {test.description && <div className="text-xs text-gray-400 truncate max-w-xs">{test.description}</div>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {getDoctorName(test)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(test.ordered_date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      {getStatusIcon(test.status)}
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(test.status)}`}>
                        {test.status?.replace('_', ' ')}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center space-x-2">
                      {test.status === 'ordered' && (
                        <button
                          onClick={() => handleUpdateStatus(test._id || test.id, 'sample_collected')}
                          disabled={processingId === (test._id || test.id)}
                          className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50"
                        >
                          Collect Sample
                        </button>
                      )}
                      {test.status === 'sample_collected' && (
                        <button
                          onClick={() => handleUpdateStatus(test._id || test.id, 'processing')}
                          disabled={processingId === (test._id || test.id)}
                          className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200 disabled:opacity-50"
                        >
                          Start Processing
                        </button>
                      )}
                      {test.status === 'processing' && (
                        <button
                          onClick={() => {
                            setSelectedTest(test)
                            setShowResultForm(true)
                            setResultData({ results: '', normal_range: '' })
                          }}
                          className="flex items-center gap-1 text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                        >
                          <TestTube className="h-3 w-3" /> Enter Results
                        </button>
                      )}
                      {test.status === 'completed' && (
                        <button
                          onClick={() => setViewingTest(test)}
                          className="flex items-center gap-1 text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                        >
                          <FileText className="h-3 w-3" /> View
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
            {['overview', 'requests'].map((tab) => (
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
          {activeTab === 'requests' && renderRequests()}
        </div>
      </div>

      {showResultForm && selectedTest && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Enter Lab Results</h3>
            <div className="mb-4 p-3 bg-gray-50 rounded text-sm">
              <p><strong>Test:</strong> {selectedTest.test_name}</p>
              <p><strong>Patient:</strong> {getPatientName(selectedTest)}</p>
              {selectedTest.test_type && <p><strong>Type:</strong> {selectedTest.test_type}</p>}
              {selectedTest.description && <p><strong>Description:</strong> {selectedTest.description}</p>}
            </div>
            <form onSubmit={handleSubmitResults} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Results *</label>
                <textarea
                  required
                  value={resultData.results}
                  onChange={(e) => setResultData({ ...resultData, results: e.target.value })}
                  rows={4}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter test results"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Normal Range</label>
                <input
                  type="text"
                  value={resultData.normal_range}
                  onChange={(e) => setResultData({ ...resultData, normal_range: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 4.5-11.0 K/uL"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => { setShowResultForm(false); setSelectedTest(null) }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processingId}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  {processingId ? 'Submitting...' : 'Submit Results'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingTest && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-medium text-gray-900">Lab Test Details</h3>
              <button onClick={() => setViewingTest(null)} className="text-gray-400 hover:text-gray-600">
                <span className="text-xl">&times;</span>
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-lg">
                <p><strong>Patient:</strong> {getPatientName(viewingTest)}</p>
                <p><strong>Test:</strong> {viewingTest.test_name}</p>
                <p><strong>Type:</strong> {viewingTest.test_type || 'N/A'}</p>
                <p><strong>Status:</strong> <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusColor(viewingTest.status)}`}>{viewingTest.status?.replace('_', ' ')}</span></p>
                <p><strong>Ordered:</strong> {formatDate(viewingTest.ordered_date)}</p>
                <p><strong>Ordered By:</strong> {getDoctorName(viewingTest)}</p>
                {viewingTest.completed_date && <p><strong>Completed:</strong> {formatDate(viewingTest.completed_date)}</p>}
              </div>
              {viewingTest.results && (
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="font-medium text-green-800 mb-1">Results:</p>
                  <p className="text-green-700">{viewingTest.results}</p>
                  {viewingTest.normal_range && (
                    <p className="text-xs text-green-600 mt-2">Normal Range: {viewingTest.normal_range}</p>
                  )}
                </div>
              )}
              {viewingTest.description && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-700 mb-1">Description:</p>
                  <p className="text-gray-600">{viewingTest.description}</p>
                </div>
              )}
            </div>
            <div className="flex justify-end pt-4 border-t mt-4">
              <button
                onClick={() => setViewingTest(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedActivity && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-2xl bg-white">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-amber-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">Activity Details</h3>
              </div>
              <button
                onClick={() => setSelectedActivity(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100"
              >
                <span className="text-xl">&times;</span>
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
                  <p className="text-sm text-gray-900">
                    {(() => {
                      const now = new Date()
                      const then = new Date(selectedActivity.timestamp)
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
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LabDashboard
