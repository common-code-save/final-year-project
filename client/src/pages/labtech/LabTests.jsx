import React, { useState, useEffect } from 'react'
import { Beaker, Search, CheckCircle, Clock, AlertCircle, FileText, RefreshCw, TestTube } from 'lucide-react'
import { api } from '../../services/api'
import toast from 'react-hot-toast'

const LabTests = () => {
  const [labTests, setLabTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedTest, setSelectedTest] = useState(null)
  const [resultData, setResultData] = useState({ results: '', normal_range: '', notes: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { fetchLabTests() }, [])

  const fetchLabTests = async () => {
    try {
      setLoading(true)
      const result = await api.get('/lab', { params: { limit: 50 } })
      if (result?.data?.labTests) {
        setLabTests(result.data.labTests)
      } else if (result?.data && Array.isArray(result.data)) {
        setLabTests(result.data)
      }
    } catch (err) {
      console.error('Error fetching lab tests:', err)
      toast.error('Failed to load lab tests')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (testId, status) => {
    try {
      await api.put(`/lab/${testId}`, { status })
      toast.success(`Status updated to ${status.replace('_', ' ')}`)
      fetchLabTests()
    } catch (err) {
      toast.error('Failed to update status: ' + err.message)
    }
  }

  const handleSubmitResults = async (e) => {
    e.preventDefault()
    if (!selectedTest) return
    try {
      setSubmitting(true)
      await api.put(`/lab/${selectedTest._id || selectedTest.id}/results`, {
        results: resultData.results,
        normal_range: resultData.normal_range
      })
      toast.success('Results submitted successfully')
      setSelectedTest(null)
      setResultData({ results: '', normal_range: '', notes: '' })
      fetchLabTests()
    } catch (err) {
      toast.error('Failed to submit results: ' + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'ordered': return 'bg-gray-100 text-gray-800'
      case 'sample_collected': return 'bg-yellow-100 text-yellow-800'
      case 'processing': return 'bg-blue-100 text-blue-800'
      case 'completed': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'ordered': return <Clock className="h-4 w-4" />
      case 'sample_collected': return <AlertCircle className="h-4 w-4" />
      case 'processing': return <TestTube className="h-4 w-4" />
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
    return 'Unknown Patient'
  }

  const getDoctorName = (test) => {
    if (test.doctor_id?.user_id) {
      return `Dr. ${test.doctor_id.user_id.first_name || ''} ${test.doctor_id.user_id.last_name || ''}`.trim()
    }
    return 'Unknown Doctor'
  }

  const filteredTests = labTests.filter(test => {
    const patientName = getPatientName(test)
    const mrn = test.patient_id?.mrn || ''
    const studentId = test.patient_id?.student_id || ''
    const matchesSearch = patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (test.test_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      mrn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentId.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || test.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const processingCount = labTests.filter(t => t.status === 'processing').length
  const collectedCount = labTests.filter(t => t.status === 'sample_collected').length
  const orderedCount = labTests.filter(t => t.status === 'ordered').length

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading Lab Tests...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Lab Tests</h1>
          <p className="text-sm text-gray-500">Manage and process laboratory tests</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 text-sm">
            {orderedCount > 0 && <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full">{orderedCount} Ordered</span>}
            {collectedCount > 0 && <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full">{collectedCount} Collected</span>}
            {processingCount > 0 && <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">{processingCount} Processing</span>}
          </div>
          <button onClick={fetchLabTests}
            className="flex items-center px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
            <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="flex gap-4 bg-white p-4 rounded-lg shadow">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Student ID, MRN, patient name, or test name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500"
        >
          <option value="all">All Status</option>
          <option value="ordered">Ordered</option>
          <option value="sample_collected">Sample Collected</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Test</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTests.map((test) => (
                <tr key={test._id || test.id} className={`hover:bg-gray-50 cursor-pointer ${selectedTest?._id === (test._id || test.id) ? 'bg-amber-50' : ''}`}
                    onClick={() => test.status === 'processing' && setSelectedTest(test)}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{getPatientName(test)}</div>
                    {test.patient_id?.mrn && <div className="text-xs text-gray-500">{test.patient_id.mrn}</div>}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{test.test_name}</div>
                    {test.test_type && <div className="text-xs text-gray-500">{test.test_type}</div>}
                    <div className="text-xs text-gray-400">{getDoctorName(test)}</div>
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
                        <button onClick={(e) => { e.stopPropagation(); handleUpdateStatus(test._id || test.id, 'sample_collected') }}
                          className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                          Collect
                        </button>
                      )}
                      {test.status === 'sample_collected' && (
                        <button onClick={(e) => { e.stopPropagation(); handleUpdateStatus(test._id || test.id, 'processing') }}
                          className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200">
                          Start
                        </button>
                      )}
                      {test.status === 'processing' && (
                        <button onClick={(e) => { e.stopPropagation(); setSelectedTest(test) }}
                          className="flex items-center gap-1 text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200">
                          <CheckCircle className="h-3 w-3" /> Results
                        </button>
                      )}
                      {test.status === 'completed' && (
                        <button className="text-blue-600 hover:text-blue-800">
                          <FileText className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTests.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Beaker className="h-12 w-12 text-gray-300" />
                      <p className="text-gray-500 font-medium">No record found</p>
                      <p className="text-gray-400 text-sm">Try a different search term or filter</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              {selectedTest ? 'Enter Results' : 'Select a Processing Test'}
            </h3>
          </div>
          <div className="p-6">
            {selectedTest ? (
              <form onSubmit={handleSubmitResults} className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-lg text-sm">
                  <p><strong>Patient:</strong> {getPatientName(selectedTest)}</p>
                  <p><strong>Test:</strong> {selectedTest.test_name}</p>
                  {selectedTest.test_type && <p><strong>Type:</strong> {selectedTest.test_type}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Test Results *</label>
                  <textarea required value={resultData.results}
                    onChange={(e) => setResultData({...resultData, results: e.target.value})}
                    rows={4}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500"
                    placeholder="Enter test results..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Normal Range</label>
                  <input type="text" value={resultData.normal_range}
                    onChange={(e) => setResultData({...resultData, normal_range: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500"
                    placeholder="e.g., 4.5-11.0 K/uL" />
                </div>
                <div className="flex space-x-3">
                  <button type="button" onClick={() => { setSelectedTest(null); setResultData({ results: '', normal_range: '', notes: '' }) }}
                    className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting}
                    className="flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-amber-600 rounded-md hover:bg-amber-700 disabled:opacity-50">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {submitting ? 'Submitting...' : 'Submit'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Beaker className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p>Select a processing test to enter results</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LabTests
