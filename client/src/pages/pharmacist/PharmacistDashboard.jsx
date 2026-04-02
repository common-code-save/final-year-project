import React, { useState, useEffect, useCallback } from 'react'
import {
  Pill,
  Package,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  RefreshCw,
  Shield,
  Building2,
  Award,
  Phone,
  ClipboardList,
  AlertTriangle,
  BookOpen,
  Activity,
  X
} from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import logo from '../../assets/logo.png'
import activityService from '../../services/activityService'

const PharmacistDashboard = () => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [pendingPrescriptions, setPendingPrescriptions] = useState([])
  const [dispensingRecords, setDispensingRecords] = useState([])
  const [stats, setStats] = useState({})
  const [activities, setActivities] = useState([])
  const [activitiesLoading, setActivitiesLoading] = useState(true)
  const [lowStockMeds, setLowStockMeds] = useState([])
  const [expiredMeds, setExpiredMeds] = useState([])
  const [inventoryStats, setInventoryStats] = useState(null)
  const [showDispenseModal, setShowDispenseModal] = useState(false)
  const [dispensingPrescription, setDispensingPrescription] = useState(null)
  const [dispenseForm, setDispenseForm] = useState({ quantityDispensed: '', batchNumber: '', expiryDate: '', notes: '' })
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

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

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [pendingRes, recordsRes, statsRes, lowStockRes, expiredRes, invStatsRes] = await Promise.all([
        api.get('/pharmacy/pending'),
        api.get('/pharmacy'),
        api.get('/pharmacy/stats'),
        api.get('/medications/low-stock'),
        api.get('/medications/expired'),
        api.get('/inventory/stats')
      ])

      if (pendingRes?.data?.prescriptions) setPendingPrescriptions(pendingRes.data.prescriptions)
      if (recordsRes?.data?.dispensingRecords) setDispensingRecords(recordsRes.data.dispensingRecords)
      if (statsRes?.data?.stats) setStats(statsRes.data.stats)
      if (lowStockRes?.data?.medications) setLowStockMeds(lowStockRes.data.medications)
      if (expiredRes?.data?.medications) setExpiredMeds(expiredRes.data.medications)
      if (invStatsRes?.data?.stats) setInventoryStats(invStatsRes.data.stats)
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    setActivitiesLoading(true)
    fetchActivities()
    const interval = setInterval(fetchActivities, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [fetchData, fetchActivities])

  const handleDispense = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        prescription_id: dispensingPrescription._id || dispensingPrescription.id,
        patient_id: dispensingPrescription.patient_id?._id || dispensingPrescription.patient_id?.id || dispensingPrescription.patient_id,
        medication_name: dispensingPrescription.medication_name,
        quantity_dispensed: parseInt(dispenseForm.quantityDispensed),
        batch_number: dispenseForm.batchNumber,
        expiry_date: dispenseForm.expiryDate,
        notes: dispenseForm.notes
      }

      await api.post('/pharmacy', payload)
      setSuccessMessage('Medication dispensed successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowDispenseModal(false)
      setDispensingPrescription(null)
      setDispenseForm({ quantityDispensed: '', batchNumber: '', expiryDate: '', notes: '' })
      fetchData()
    } catch (err) {
      setErrorMessage('Error dispensing: ' + (err.message || 'Unknown error'))
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  const openDispenseModal = (prescription) => {
    setDispensingPrescription(prescription)
    setDispenseForm({ quantityDispensed: '', batchNumber: '', expiryDate: '', notes: '' })
    setShowDispenseModal(true)
  }

  const pendingCount = pendingPrescriptions.length
  const dispensedCount = stats.dispensed || 0
  const partialCount = stats.partial || 0

  const getStatusColor = (status) => {
    switch (status) {
      case 'dispensed': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'active': return 'bg-yellow-100 text-yellow-800'
      case 'partial': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPatientName = (item) => {
    if (item.patient_id?.first_name) return `${item.patient_id.first_name} ${item.patient_id.last_name || ''}`.trim()
    if (item.patient_id?.user_id) return `${item.patient_id.user_id.first_name} ${item.patient_id.user_id.last_name}`
    return 'Unknown Patient'
  }

  const getDoctorName = (item) => {
    if (item.doctor_id?.user_id) return `${item.doctor_id.user_id.first_name} ${item.doctor_id.user_id.last_name}`
    if (item.prescription_id?.doctor_id?.user_id) return `${item.prescription_id.doctor_id.user_id.first_name} ${item.prescription_id.doctor_id.user_id.last_name}`
    return 'Unknown Doctor'
  }

  const statsDisplay = [
    { title: 'Pending Prescriptions', value: pendingCount.toString(), icon: Clock, color: 'bg-yellow-500', change: 'Awaiting dispensing' },
    { title: 'Dispensed', value: dispensedCount.toString(), icon: CheckCircle, color: 'bg-green-500', change: 'Completed' },
    { title: 'Low Stock Meds', value: lowStockMeds.length.toString(), icon: AlertTriangle, color: 'bg-orange-500', change: 'Need restocking' },
    { title: 'Expired Meds', value: expiredMeds.length.toString(), icon: AlertCircle, color: 'bg-red-500', change: 'Require removal' }
  ]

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
          <h1 className="text-2xl font-semibold text-gray-900">Pharmacy Dashboard</h1>
          <p className="text-sm text-gray-500">Manage medications and dispensing</p>
        </div>
        <button onClick={fetchData} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          <RefreshCw className="h-4 w-4 mr-2" /> Refresh Data
        </button>
      </div>

      {successMessage && <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">{successMessage}</div>}
      {errorMessage && <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">{errorMessage}</div>}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statsDisplay.map((stat) => (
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

      {/* Alerts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alerts - Real Data */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            <h3 className="text-lg font-medium text-gray-900">Low Stock Alerts ({lowStockMeds.length})</h3>
          </div>
          <div className="p-5 space-y-3 max-h-80 overflow-y-auto">
            {lowStockMeds.length > 0 ? lowStockMeds.map((med) => (
              <div key={med._id || med.id} className="flex items-center justify-between p-3 rounded-lg border bg-orange-50 border-orange-200">
                <div>
                  <p className="text-sm font-medium text-gray-900">{med.name}</p>
                  <p className="text-xs text-gray-500">Stock: {med.stock_quantity} | Min: {med.min_stock_level}</p>
                </div>
                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                  med.stock_quantity <= 0 ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {med.stock_quantity <= 0 ? 'Out of Stock' : 'Low Stock'}
                </span>
              </div>
            )) : (
              <div className="text-center py-6">
                <CheckCircle className="h-10 w-10 text-green-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">All medications are well stocked</p>
              </div>
            )}
          </div>
        </div>

        {/* Expired Medications - Real Data */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-medium text-gray-900">Expired Medications ({expiredMeds.length})</h3>
          </div>
          <div className="p-5 space-y-3 max-h-80 overflow-y-auto">
            {expiredMeds.length > 0 ? expiredMeds.map((med) => (
              <div key={med._id || med.id} className="flex items-center justify-between p-3 rounded-lg border bg-red-50 border-red-200">
                <div>
                  <p className="text-sm font-medium text-gray-900">{med.name}</p>
                  <p className="text-xs text-gray-500">Expired: {med.expiry_date ? new Date(med.expiry_date).toLocaleDateString() : 'N/A'}</p>
                  <p className="text-xs text-gray-500">Stock: {med.stock_quantity}</p>
                </div>
                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 text-red-800">Expired</span>
              </div>
            )) : (
              <div className="text-center py-6">
                <CheckCircle className="h-10 w-10 text-green-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No expired medications</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inventory Summary */}
      {inventoryStats && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Inventory Overview</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">{inventoryStats.total_items || 0}</p>
              <p className="text-xs text-gray-500">Total Items</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{inventoryStats.in_stock || 0}</p>
              <p className="text-xs text-gray-500">In Stock</p>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <p className="text-2xl font-bold text-yellow-600">{inventoryStats.low_stock || 0}</p>
              <p className="text-xs text-gray-500">Low Stock</p>
            </div>
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <p className="text-2xl font-bold text-red-600">{(inventoryStats.out_of_stock || 0) + (inventoryStats.expired || 0)}</p>
              <p className="text-xs text-gray-500">Out of Stock / Expired</p>
            </div>
          </div>
        </div>
      )}

      {/* Pending Prescriptions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Pending Prescriptions ({pendingCount})</h3>
          <button onClick={fetchData} className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm">
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
        <div className="p-6">
          {pendingPrescriptions.length > 0 ? (
            <div className="space-y-3">
              {pendingPrescriptions.slice(0, 10).map((prescription) => (
                <div key={prescription._id || prescription.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <Pill className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{getPatientName(prescription)}</p>
                      <p className="text-sm text-gray-500">{prescription.medication_name} {prescription.dosage}</p>
                      <p className="text-xs text-gray-400">{prescription.frequency} for {prescription.duration} - By: {getDoctorName(prescription)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">Pending</span>
                    <button onClick={() => openDispenseModal(prescription)}
                      className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm">Dispense</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No pending prescriptions</p>
              <p className="text-gray-400 text-sm">All prescriptions have been dispensed</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Dispensing Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Dispensing Activity</h3>
        </div>
        <div className="p-6">
          {dispensingRecords.length > 0 ? (
            <div className="space-y-3">
              {dispensingRecords.slice(0, 5).map((record) => (
                <div key={record._id || record.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{getPatientName(record)}</p>
                      <p className="text-sm text-gray-500">{record.medication_name} - Qty: {record.quantity_dispensed}</p>
                      {record.batch_number && <p className="text-xs text-gray-400">Batch: {record.batch_number}</p>}
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(record.status)}`}>
                    {record.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-4">No dispensing records yet</p>
          )}
        </div>
      </div>

      {/* Dispense Modal */}
      {showDispenseModal && dispensingPrescription && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Dispense Medicine</h3>
              <button onClick={() => setShowDispenseModal(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="mb-4 text-sm text-gray-600 bg-gray-50 p-3 rounded">
              <p><strong>Patient:</strong> {getPatientName(dispensingPrescription)}</p>
              <p><strong>Medication:</strong> {dispensingPrescription.medication_name} {dispensingPrescription.dosage}</p>
              <p><strong>Prescribed:</strong> {dispensingPrescription.frequency} for {dispensingPrescription.duration}</p>
              <p><strong>Doctor:</strong> {getDoctorName(dispensingPrescription)}</p>
              {dispensingPrescription.instructions && <p><strong>Instructions:</strong> {dispensingPrescription.instructions}</p>}
            </div>
            <form onSubmit={handleDispense} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Quantity Dispensed *</label>
                  <input type="number" required min="1" value={dispenseForm.quantityDispensed}
                    onChange={(e) => setDispenseForm({...dispenseForm, quantityDispensed: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
                    placeholder="Enter quantity" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Batch Number *</label>
                  <input type="text" required value={dispenseForm.batchNumber}
                    onChange={(e) => setDispenseForm({...dispenseForm, batchNumber: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
                    placeholder="e.g., BATCH001" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Expiry Date *</label>
                  <input type="date" required min={new Date().toISOString().split('T')[0]} value={dispenseForm.expiryDate}
                    onChange={(e) => setDispenseForm({...dispenseForm, expiryDate: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Dispensing Notes</label>
                <textarea value={dispenseForm.notes}
                  onChange={(e) => setDispenseForm({...dispenseForm, notes: e.target.value})} rows={3}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
                  placeholder="Any notes about the dispensing process" />
              </div>
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setShowDispenseModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Cancel</button>
                <button type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">Dispense Medicine</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default PharmacistDashboard
