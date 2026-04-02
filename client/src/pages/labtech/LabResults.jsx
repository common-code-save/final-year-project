import React, { useState } from 'react'
import { TestTube, Search, Filter, Plus, Edit, CheckCircle, Clock, AlertCircle, FileText, Download } from 'lucide-react'

const LabResults = () => {
  const [labTests, setLabTests] = useState([
    {
      id: 1,
      patient: 'John Doe',
      patientId: 'MRN001',
      test: 'Complete Blood Count',
      testType: 'Hematology',
      orderedBy: 'Dr. Smith',
      orderedDate: '2024-01-08',
      status: 'completed',
      results: 'All values within normal range',
      normalRange: 'WBC: 4.5-11.0 K/uL, RBC: 4.5-5.5 M/uL, Hgb: 13.5-17.5 g/dL',
      technician: 'Lab Tech 1',
      completedDate: '2024-01-09'
    },
    {
      id: 2,
      patient: 'Jane Smith',
      patientId: 'MRN002',
      test: 'HbA1c',
      testType: 'Chemistry',
      orderedBy: 'Dr. Johnson',
      orderedDate: '2024-01-05',
      status: 'completed',
      results: '7.2% (slightly elevated)',
      normalRange: '4.0-5.6%',
      technician: 'Lab Tech 2',
      completedDate: '2024-01-06'
    },
    {
      id: 3,
      patient: 'Bob Johnson',
      patientId: 'MRN003',
      test: 'Lipid Panel',
      testType: 'Chemistry',
      orderedBy: 'Dr. Williams',
      orderedDate: '2024-01-10',
      status: 'processing',
      results: '',
      normalRange: 'Total Cholesterol: <200 mg/dL, LDL: <100 mg/dL',
      technician: '',
      completedDate: ''
    },
    {
      id: 4,
      patient: 'Alice Brown',
      patientId: 'MRN004',
      test: 'Urinalysis',
      testType: 'Urinalysis',
      orderedBy: 'Dr. Davis',
      orderedDate: '2024-01-11',
      status: 'ordered',
      results: '',
      normalRange: 'Color: Yellow, pH: 4.5-8.0, Specific Gravity: 1.003-1.035',
      technician: '',
      completedDate: ''
    },
  ])
  const [showResultForm, setShowResultForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [editingTest, setEditingTest] = useState(null)

  const filteredTests = labTests.filter(test => 
    test.patient.toLowerCase().includes(searchTerm.toLowerCase()) ||
    test.test.toLowerCase().includes(searchTerm.toLowerCase()) ||
    test.patientId.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleEnterResults = (testData) => {
    if (editingTest) {
      setLabTests(labTests.map(t => 
        t.id === editingTest.id ? { ...t, ...testData, status: 'completed' } : t
      ))
      setEditingTest(null)
    } else {
      const updatedTest = labTests.map(t => 
        t.id === testData.id ? { ...t, ...testData, status: 'completed' } : t
      )
      setLabTests(updatedTest)
    }
    setShowResultForm(false)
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
      case 'cancelled': return <AlertCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-medium text-gray-900">Lab Results Management</h1>
        <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          <Download className="h-4 w-4 mr-2" />
          Export Results
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4 bg-white p-4 rounded-lg shadow">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search lab tests..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Status</option>
          <option value="ordered">Ordered</option>
          <option value="sample_collected">Sample Collected</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Lab Tests Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Test Details</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ordered</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Results</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredTests.map((test) => (
              <tr key={test.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{test.patient}</div>
                    <div className="text-sm text-gray-500">{test.patientId}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{test.test}</div>
                    <div className="text-sm text-gray-500">{test.testType}</div>
                    <div className="text-xs text-gray-400">Ordered by: {test.orderedBy}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {test.orderedDate}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(test.status)}
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(test.status)}`}>
                      {test.status.replace('_', ' ')}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {test.status === 'completed' ? (
                    <div>
                      <div className="text-sm font-medium text-gray-900">{test.results}</div>
                      <div className="text-xs text-gray-500">Tech: {test.technician}</div>
                      <div className="text-xs text-gray-400">{test.completedDate}</div>
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500">Pending</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    {test.status === 'processing' && (
                      <button
                        onClick={() => {
                          setEditingTest(test)
                          setShowResultForm(true)
                        }}
                        className="text-green-600 hover:text-green-900"
                        title="Enter Results"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    )}
                    <button className="text-blue-600 hover:text-blue-900">
                      <FileText className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Result Entry Form */}
      {showResultForm && (
        <ResultEntryForm
          test={editingTest}
          onClose={() => {
            setShowResultForm(false)
            setEditingTest(null)
          }}
          onSave={handleEnterResults}
        />
      )}
    </div>
  )
}

const ResultEntryForm = ({ test, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    results: test?.results || '',
    normalRange: test?.normalRange || '',
    technician: 'Lab Tech 1',
    notes: ''
  })

  const technicians = ['Lab Tech 1', 'Lab Tech 2', 'Lab Tech 3', 'Lab Tech 4']

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      id: test.id,
      ...formData,
      completedDate: new Date().toISOString().split('T')[0]
    })
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Enter Lab Results</h3>
          <div className="mt-2 mb-4 text-sm text-gray-600">
            <p>Patient: {test.patient} ({test.patientId})</p>
            <p>Test: {test.test} - {test.testType}</p>
          </div>
          
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Test Results</label>
              <textarea
                required
                value={formData.results}
                onChange={(e) => setFormData({...formData, results: e.target.value})}
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter the test results"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Normal Range</label>
              <textarea
                required
                value={formData.normalRange}
                onChange={(e) => setFormData({...formData, normalRange: e.target.value})}
                rows={2}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter the normal reference range"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Technician</label>
              <select
                required
                value={formData.technician}
                onChange={(e) => setFormData({...formData, technician: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Technician</option>
                {technicians.map(tech => (
                  <option key={tech} value={tech}>{tech}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Additional Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                rows={2}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Any additional notes or comments"
              />
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
              >
                Submit Results
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LabResults
