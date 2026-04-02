import React, { useState, useEffect } from 'react'
import { ClipboardList, Search, Clock, CheckCircle, AlertCircle, User, Calendar, Eye, RefreshCw, TestTube } from 'lucide-react'
import { api } from '../../services/api'
import toast from 'react-hot-toast'

const LabRequests = () => {
  const [labTests, setLabTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedTest, setSelectedTest] = useState(null)
  const [showResultForm, setShowResultForm] = useState(false)
  const [resultData, setResultData] = useState({ results: '', normal_range: '' })
  const [processingId, setProcessingId] = useState(null)

  useEffect(() => { fetchLabTests() }, [])

  const fetchLabTests = async () => {
    try {
      setLoading(true)
      const result = await api.get('/lab')
      if (result?.data?.labTests) {
        setLabTests(result.data.labTests)
      } else if (result?.data) {
        const list = Array.isArray(result.data.labTests) ? result.data.labTests : Array.isArray(result.data) ? result.data : []
        setLabTests(list)
      }
    } catch (err) {
      console.error('Error fetching lab tests:', err)
      toast.error('Failed to load lab requests')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (testId, status) => {
    try {
      setProcessingId(testId)
      await api.put(`/lab/${testId}`, { status })
      toast.success(`Test status updated to ${status}`)
      fetchLabTests()
    } catch (err) {
      toast.error('Failed to update status: ' + err.message)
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
      fetchLabTests()
    } catch (err) {
      toast.error('Failed to submit results: ' + err.message)
    } finally {
      setProcessingId(null)
    }
  }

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

  const filteredTests = labTests.filter(test => {
    const patientName = `${test.patient_id?.first_name || ''} ${test.patient_id?.last_name || ''}`.trim()
      || (test.patient_id?.user_id ? `${test.patient_id.user_id.first_name} ${test.patient_id.user_id.last_name}` : '')
    const mrn = test.patient_id?.mrn || ''
    const studentId = test.patient_id?.student_id || ''
    const matchesSearch = patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (test.test_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      mrn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentId.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || test.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const pendingCount = labTests.filter(t => t.status === 'ordered' || t.status === 'sample_collected' || t.status === 'processing').length

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Lab Requests...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Lab Requests</h1>
          <p className="text-sm text-gray-500">
            {pendingCount > 0 ? `${pendingCount} request(s) pending` : 'No pending requests'}
          </p>
        </div>
        <button onClick={fetchLabTests}
          className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="flex gap-4 bg-white p-4 rounded-lg shadow">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input type="text" placeholder="Search by Student ID, MRN, patient name, or test name..."
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500" />
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500">
          <option value="all">All Status</option>
          <option value="ordered">Ordered</option>
          <option value="sample_collected">Sample Collected</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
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
                    <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center mr-3">
                      <User className="h-4 w-4 text-amber-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {`${test.patient_id?.first_name || ''} ${test.patient_id?.last_name || ''}`.trim() || (test.patient_id?.user_id ? `${test.patient_id.user_id.first_name || ''} ${test.patient_id.user_id.last_name || ''}`.trim() : '') || 'Unknown'}
                      </div>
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
                  Dr. {test.doctor_id?.user_id?.first_name || 'Unknown'} {test.doctor_id?.user_id?.last_name || ''}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {test.ordered_date ? new Date(test.ordered_date).toLocaleDateString() : 'N/A'}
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
                      <button onClick={() => handleUpdateStatus(test._id || test.id, 'sample_collected')}
                        disabled={processingId === (test._id || test.id)}
                        className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                        Collect Sample
                      </button>
                    )}
                    {test.status === 'sample_collected' && (
                      <button onClick={() => handleUpdateStatus(test._id || test.id, 'processing')}
                        disabled={processingId === (test._id || test.id)}
                        className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200">
                        Start Processing
                      </button>
                    )}
                    {test.status === 'processing' && (
                      <button onClick={() => { setSelectedTest(test); setShowResultForm(true) }}
                        className="flex items-center gap-1 text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200">
                        <TestTube className="h-3 w-3" /> Enter Results
                      </button>
                    )}
                    {test.status === 'completed' && test.results && (
                      <span className="text-xs text-gray-500 truncate max-w-[100px]" title={test.results}>
                        {test.results.substring(0, 30)}...
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredTests.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <ClipboardList className="h-12 w-12 text-gray-300" />
                    <p className="text-gray-500 font-medium">No record found</p>
                    <p className="text-gray-400 text-sm">Try a different search term or filter</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showResultForm && selectedTest && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Enter Lab Results</h3>
            <div className="mb-4 p-3 bg-gray-50 rounded text-sm">
              <p><strong>Test:</strong> {selectedTest.test_name}</p>
              <p><strong>Patient:</strong> {`${selectedTest.patient_id?.first_name || ''} ${selectedTest.patient_id?.last_name || ''}`.trim() || `${selectedTest.patient_id?.user_id?.first_name || ''} ${selectedTest.patient_id?.user_id?.last_name || ''}`.trim()}</p>
            </div>
            <form onSubmit={handleSubmitResults} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Results *</label>
                <textarea required value={resultData.results}
                  onChange={(e) => setResultData({ ...resultData, results: e.target.value })}
                  rows={4} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
                  placeholder="Enter test results" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Normal Range</label>
                <input type="text" value={resultData.normal_range}
                  onChange={(e) => setResultData({ ...resultData, normal_range: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
                  placeholder="e.g., 4.5-11.0 K/uL" />
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={() => { setShowResultForm(false); setSelectedTest(null) }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                  Cancel
                </button>
                <button type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-amber-600 rounded-md hover:bg-amber-700">
                  Submit Results
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default LabRequests