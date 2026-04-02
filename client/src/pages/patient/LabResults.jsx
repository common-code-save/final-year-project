import React, { useState, useEffect } from 'react'
import { TestTube, Search, Eye, Calendar, Clock } from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'

const PatientLabResults = () => {
  const { user } = useAuth()
  const [labTests, setLabTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedResult, setSelectedResult] = useState(null)

  useEffect(() => {
    if (user?._id || user?.id) {
      fetchLabResults()
    }
  }, [user])

  const fetchLabResults = async () => {
    try {
      setLoading(true)
      const userId = user._id || user.id

      const patientRes = await api.get(`/patients/user/${userId}`).catch(() => null)
      if (!patientRes?.data) {
        setLoading(false)
        return
      }

      const patient = patientRes.data
      const pid = patient._id || patient.id

      const labRes = await api.get(`/lab/patient/${pid}`).catch(() => null)
      if (labRes?.data?.labTests) {
        setLabTests(labRes.data.labTests)
      } else if (Array.isArray(labRes?.data)) {
        setLabTests(labRes.data)
      }
    } catch (err) {
      console.error('Error fetching lab results:', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'pending': case 'ordered': return 'bg-yellow-100 text-yellow-800'
      case 'processing': case 'sample_collected': return 'bg-blue-100 text-blue-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredResults = labTests.filter(test => {
    const matchesSearch = (test.test_name || '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || test.status === filterStatus
    return matchesSearch && matchesStatus
  })

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading lab results...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">My Lab Results</h1>
        <p className="text-sm text-gray-500">View your laboratory test results</p>
      </div>

      <div className="flex gap-4 bg-white p-4 rounded-lg shadow">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search lab tests..."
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
          <option value="completed">Completed</option>
          <option value="ordered">Ordered</option>
          <option value="processing">Processing</option>
          <option value="sample_collected">Sample Collected</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredResults.map((test) => (
          <div key={test._id || test.id} className="bg-white shadow rounded-lg overflow-hidden">
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="h-12 w-12 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <TestTube className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-medium text-gray-900">{test.test_name}</h3>
                      <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusColor(test.status)}`}>
                        {test.status?.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                      <span className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {test.ordered_date ? new Date(test.ordered_date).toLocaleDateString() : 'N/A'}
                      </span>
                      {test.doctor_id?.user_id && (
                        <span>Ordered by Dr. {test.doctor_id.user_id.first_name} {test.doctor_id.user_id.last_name}</span>
                      )}
                      {test.test_type && <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{test.test_type}</span>}
                    </div>
                    {test.results && (
                      <p className="mt-2 text-sm text-gray-600">{test.results}</p>
                    )}
                    {test.normal_range && (
                      <p className="mt-1 text-xs text-gray-400">Normal range: {test.normal_range}</p>
                    )}
                  </div>
                </div>
                {test.results && (
                  <button
                    onClick={() => setSelectedResult(selectedResult === (test._id || test.id) ? null : (test._id || test.id))}
                    className="flex items-center px-3 py-1.5 text-sm text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-md"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    {selectedResult === (test._id || test.id) ? 'Hide' : 'View'}
                  </button>
                )}
              </div>

              {selectedResult === (test._id || test.id) && test.results && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Results</h4>
                  <p className="text-sm text-gray-900">{test.results}</p>
                  {test.normal_range && (
                    <p className="text-xs text-gray-500 mt-2">Normal Range: {test.normal_range}</p>
                  )}
                  {test.completed_date && (
                    <p className="text-xs text-gray-400 mt-2">Completed: {new Date(test.completed_date).toLocaleString()}</p>
                  )}
                </div>
              )}

              {!test.results && test.status !== 'completed' && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center text-sm text-yellow-600">
                    <Clock className="h-4 w-4 mr-2" />
                    Results are not yet available. You will be notified when they are ready.
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredResults.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <TestTube className="h-12 w-12 mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No lab results found</p>
        </div>
      )}
    </div>
  )
}

export default PatientLabResults