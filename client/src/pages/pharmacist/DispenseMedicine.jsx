import React, { useState, useEffect } from 'react'
import { Pill, Search, CheckCircle, Package, Clock, RefreshCw, X, History, Filter } from 'lucide-react'
import { api } from '../../services/api'

const DispenseMedicine = () => {
  const [activeTab, setActiveTab] = useState('pending')
  const [prescriptions, setPrescriptions] = useState([])
  const [dispensingRecords, setDispensingRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [showDispenseForm, setShowDispenseForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [editingPrescription, setEditingPrescription] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [historyPagination, setHistoryPagination] = useState({ page: 1, total: 0, totalPages: 1 })

  useEffect(() => {
    if (activeTab === 'pending') {
      fetchPendingPrescriptions()
    } else {
      fetchDispensingHistory()
    }
  }, [activeTab, historyPagination.page])

  const fetchPendingPrescriptions = async () => {
    try {
      setLoading(true)
      const result = await api.get('/pharmacy/pending')
      if (result?.data?.prescriptions) {
        setPrescriptions(result.data.prescriptions)
      }
    } catch (err) {
      console.error('Error fetching prescriptions:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchDispensingHistory = async () => {
    try {
      setLoading(true)
      const result = await api.get('/pharmacy', { params: { page: historyPagination.page, limit: 15 } })
      if (result?.data) {
        setDispensingRecords(result.data.dispensingRecords || [])
        setHistoryPagination({
          page: result.data.page || 1,
          total: result.data.total || 0,
          totalPages: result.data.totalPages || 1
        })
      }
    } catch (err) {
      console.error('Error fetching dispensing history:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDispenseMedicine = async (dispenseData) => {
    try {
      const payload = {
        prescription_id: editingPrescription._id || editingPrescription.id,
        patient_id: editingPrescription.patient_id?._id || editingPrescription.patient_id?.id || editingPrescription.patient_id,
        medication_name: editingPrescription.medication_name,
        quantity_dispensed: parseInt(dispenseData.quantityDispensed),
        batch_number: dispenseData.batchNumber,
        expiry_date: dispenseData.expiryDate,
        notes: dispenseData.notes
      }

      await api.post('/pharmacy', payload)
      setSuccessMessage('Medication dispensed successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowDispenseForm(false)
      setEditingPrescription(null)
      fetchPendingPrescriptions()
    } catch (err) {
      setErrorMessage('Error dispensing medication: ' + (err.message || 'Unknown error'))
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'partial': return 'bg-blue-100 text-blue-800'
      case 'dispensed': return 'bg-green-100 text-green-800'
      case 'active': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPatientName = (prescription) => {
    if (prescription.patient_id?.first_name) return `${prescription.patient_id.first_name} ${prescription.patient_id.last_name || ''}`.trim()
    if (prescription.patient_id?.user_id) return `${prescription.patient_id.user_id.first_name} ${prescription.patient_id.user_id.last_name}`
    return 'Unknown Patient'
  }

  const getDoctorName = (prescription) => {
    if (prescription.doctor_id?.user_id) return `${prescription.doctor_id.user_id.first_name} ${prescription.doctor_id.user_id.last_name}`
    if (prescription.prescription_id?.doctor_id?.user_id) return `${prescription.prescription_id.doctor_id.user_id.first_name} ${prescription.prescription_id.doctor_id.user_id.last_name}`
    return 'Unknown Doctor'
  }

  const filteredPrescriptions = prescriptions.filter(prescription => {
    const patientName = getPatientName(prescription)
    const medication = prescription.medication_name || ''
    const mrn = prescription.patient_id?.mrn || ''
    const studentId = prescription.patient_id?.student_id || ''
    const matchesSearch = patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medication.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mrn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentId.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const pendingCount = prescriptions.filter(p => p.status === 'active' || p.status === 'pending').length

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-sky-200 border-t-sky-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-medium text-gray-900">Medicine Dispensing</h1>
          <p className="text-sm text-gray-500">
            {activeTab === 'pending'
              ? `${pendingCount} prescription(s) awaiting dispensing`
              : `${dispensingRecords.length} dispensing records`
            }
          </p>
        </div>
        <button onClick={activeTab === 'pending' ? fetchPendingPrescriptions : fetchDispensingHistory}
          className="flex items-center px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700">
          <RefreshCw className="h-4 w-4 mr-2" /> Refresh
        </button>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" /><span className="font-medium">{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">{errorMessage}</div>
      )}

      {/* Tabs */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button onClick={() => setActiveTab('pending')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                activeTab === 'pending' ? 'border-sky-500 text-sky-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              <Pill className="h-4 w-4" /> Pending Prescriptions
              {pendingCount > 0 && <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-0.5 rounded-full">{pendingCount}</span>}
            </button>
            <button onClick={() => setActiveTab('history')}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                activeTab === 'history' ? 'border-sky-500 text-sky-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              <History className="h-4 w-4" /> Dispensing History
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'pending' && (
            <>
              {/* Search */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input type="text" placeholder="Search by Student ID, MRN, patient name, or medication..."
                    value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-500 focus:border-transparent" />
                </div>
              </div>

              {/* Prescriptions Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Medication</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prescription Details</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredPrescriptions.map((prescription) => (
                      <tr key={prescription._id || prescription.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{getPatientName(prescription)}</div>
                          {prescription.patient_id?.user_id?.phone && (
                            <div className="text-sm text-gray-500">{prescription.patient_id.user_id.phone}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{prescription.medication_name}</div>
                          <div className="text-sm text-gray-500">{prescription.dosage}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{prescription.frequency}</div>
                          <div className="text-sm text-gray-500">{prescription.duration}</div>
                          <div className="text-xs text-gray-400">By: {getDoctorName(prescription)}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(prescription.status)}`}>
                            <Clock className="h-3 w-3 mr-1" /> Pending
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button onClick={() => { setEditingPrescription(prescription); setShowDispenseForm(true) }}
                            className="flex items-center gap-1 text-green-600 hover:text-green-900" title="Dispense Medicine">
                            <Pill className="h-4 w-4" /> Dispense
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredPrescriptions.length === 0 && (
                      <tr>
                        <td colSpan="5" className="px-6 py-16 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                              <Package className="h-8 w-8 text-gray-400" />
                            </div>
                            <p className="text-gray-500 font-medium">No record found</p>
                            <p className="text-gray-400 text-sm">
                              {searchTerm ? 'Try a different search term' : 'All prescriptions have been dispensed'}
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === 'history' && (
            <>
              {/* History Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Medication</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Batch</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {dispensingRecords.map((record) => (
                      <tr key={record._id || record.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{getPatientName(record)}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{record.medication_name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{record.quantity_dispensed}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.batch_number || '-'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.dispensing_date ? new Date(record.dispensing_date).toLocaleDateString() : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(record.status)}`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {dispensingRecords.length === 0 && (
                      <tr>
                        <td colSpan="6" className="px-6 py-16 text-center text-gray-500">No dispensing records found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* History Pagination */}
              {historyPagination.totalPages > 1 && (
                <div className="px-6 py-3 border-t border-gray-200 flex items-center justify-between">
                  <p className="text-sm text-gray-500">Page {historyPagination.page} of {historyPagination.totalPages} ({historyPagination.total} records)</p>
                  <div className="flex space-x-2">
                    <button disabled={historyPagination.page <= 1}
                      onClick={() => setHistoryPagination(p => ({ ...p, page: p.page - 1 }))}
                      className="px-3 py-1 border rounded text-sm disabled:opacity-50">Previous</button>
                    <button disabled={historyPagination.page >= historyPagination.totalPages}
                      onClick={() => setHistoryPagination(p => ({ ...p, page: p.page + 1 }))}
                      className="px-3 py-1 border rounded text-sm disabled:opacity-50">Next</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Dispensing Form Modal */}
      {showDispenseForm && editingPrescription && (
        <DispenseForm
          prescription={editingPrescription}
          onClose={() => { setShowDispenseForm(false); setEditingPrescription(null) }}
          onSave={handleDispenseMedicine}
        />
      )}
    </div>
  )
}

const DispenseForm = ({ prescription, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    quantityDispensed: '',
    batchNumber: '',
    expiryDate: '',
    notes: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  const getPatientName = () => {
    if (prescription.patient_id?.first_name) return `${prescription.patient_id.first_name} ${prescription.patient_id.last_name || ''}`.trim()
    if (prescription.patient_id?.user_id) return `${prescription.patient_id.user_id.first_name} ${prescription.patient_id.user_id.last_name}`
    return 'Unknown Patient'
  }

  const getDoctorName = () => {
    if (prescription.doctor_id?.user_id) return `${prescription.doctor_id.user_id.first_name} ${prescription.doctor_id.user_id.last_name}`
    return 'Unknown Doctor'
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Dispense Medicine</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
        </div>
        <div className="mb-4 text-sm text-gray-600 bg-gray-50 p-3 rounded">
          <p><strong>Patient:</strong> {getPatientName()}</p>
          <p><strong>Medication:</strong> {prescription.medication_name} {prescription.dosage}</p>
          <p><strong>Prescribed:</strong> {prescription.frequency} for {prescription.duration}</p>
          <p><strong>Doctor:</strong> {getDoctorName()}</p>
          {prescription.instructions && <p><strong>Instructions:</strong> {prescription.instructions}</p>}
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Quantity Dispensed *</label>
              <input type="number" required min="1" value={formData.quantityDispensed}
                onChange={(e) => setFormData({...formData, quantityDispensed: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500"
                placeholder="Enter quantity" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Batch Number *</label>
              <input type="text" required value={formData.batchNumber}
                onChange={(e) => setFormData({...formData, batchNumber: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500"
                placeholder="e.g., BATCH001" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Expiry Date *</label>
              <input type="date" required min={new Date().toISOString().split('T')[0]} value={formData.expiryDate}
                onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Dispensing Notes</label>
            <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} rows={3}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500"
              placeholder="Any notes about the dispensing process" />
          </div>
          <div className="flex justify-end space-x-3">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Cancel</button>
            <button type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">Dispense Medicine</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default DispenseMedicine
