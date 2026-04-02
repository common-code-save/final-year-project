import React, { useState, useEffect } from 'react'
import { DollarSign, Plus, Search, CheckCircle, Receipt, RefreshCw } from 'lucide-react'
import { api } from '../../services/api'

const Billing = () => {
  const [bills, setBills] = useState([])
  const [patients, setPatients] = useState([])
  const [billingStats, setBillingStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showPayModal, setShowPayModal] = useState(false)
  const [selectedBill, setSelectedBill] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [billForm, setBillForm] = useState({ patient_id: '', service_description: '', amount: '', discount: '', notes: '' })
  const [payForm, setPayForm] = useState({ paid_amount: '', payment_method: 'cash' })

  useEffect(() => { fetchData() }, [filterStatus])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [billRes, patientRes, statsRes] = await Promise.all([
        api.get('/reception/billing', { params: { status: filterStatus || undefined } }),
        api.get('/reception/patients'),
        api.get('/reception/billing/stats')
      ])
      if (billRes?.data?.billing) setBills(billRes.data.billing)
      if (patientRes?.data?.patients) setPatients(patientRes.data.patients)
      if (statsRes?.data?.stats) setBillingStats(statsRes.data.stats)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const handleCreateBill = async (e) => {
    e.preventDefault()
    try {
      await api.post('/reception/billing', billForm)
      setSuccessMessage('Bill created successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowCreateModal(false)
      setBillForm({ patient_id: '', service_description: '', amount: '', discount: '', notes: '' })
      fetchData()
    } catch (err) { alert('Error: ' + err.message) }
  }

  const handleRecordPayment = async (e) => {
    e.preventDefault()
    try {
      const result = await api.patch(`/reception/billing/${selectedBill._id}/pay`, payForm)
      setSuccessMessage(`Payment recorded! Receipt: ${result?.data?.bill?.receipt_number || 'N/A'}`)
      setTimeout(() => setSuccessMessage(''), 4000)
      setShowPayModal(false)
      setSelectedBill(null)
      setPayForm({ paid_amount: '', payment_method: 'cash' })
      fetchData()
    } catch (err) { alert('Error: ' + err.message) }
  }

  const openPayModal = (bill) => {
    setSelectedBill(bill)
    setPayForm({ paid_amount: (bill.total_amount - bill.paid_amount).toFixed(2), payment_method: 'cash' })
    setShowPayModal(true)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'partial': return 'bg-blue-100 text-blue-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPatientName = (bill) => {
    if (bill.patient_id?.first_name) return `${bill.patient_id.first_name} ${bill.patient_id.last_name || ''}`.trim()
    if (bill.patient_id?.user_id?.first_name) return `${bill.patient_id.user_id.first_name} ${bill.patient_id.user_id.last_name}`
    return 'Unknown'
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin mx-auto"></div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Billing & Payments</h1>
        <div className="flex gap-3">
          <button onClick={fetchData} className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh
          </button>
          <button onClick={() => setShowCreateModal(true)} className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">
            <Plus className="h-4 w-4 mr-2" /> Create Bill
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" /> <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {billingStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-500">Today's Bills</p>
            <p className="text-2xl font-bold text-gray-900">{billingStats.total_bills}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-500">Total Amount</p>
            <p className="text-2xl font-bold text-gray-900">ETB {billingStats.total_amount.toFixed(2)}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-500">Collected</p>
            <p className="text-2xl font-bold text-green-600">ETB {billingStats.total_paid.toFixed(2)}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-4">
            <p className="text-sm text-gray-500">Pending</p>
            <p className="text-2xl font-bold text-yellow-600">{billingStats.pending_count}</p>
          </div>
        </div>
      )}

      <div className="bg-white p-4 rounded-lg shadow flex gap-4 items-center">
        <label className="text-sm font-medium text-gray-700">Filter:</label>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="partial">Partial</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bill #</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {bills.map((bill) => (
              <tr key={bill._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-teal-600">{bill.bill_number}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{getPatientName(bill)}</td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{bill.service_description}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="text-gray-900 font-medium">ETB {bill.total_amount.toFixed(2)}</div>
                  {bill.paid_amount > 0 && <div className="text-xs text-green-600">Paid: ETB {bill.paid_amount.toFixed(2)}</div>}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(bill.payment_status)}`}>
                    {bill.payment_status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {bill.payment_status !== 'paid' && bill.payment_status !== 'cancelled' && (
                    <button onClick={() => openPayModal(bill)}
                      className="flex items-center gap-1 text-green-600 hover:text-green-900 text-sm">
                      <DollarSign className="h-4 w-4" /> Pay
                    </button>
                  )}
                  {bill.receipt_number && (
                    <span className="text-xs text-gray-400 ml-2">RCP: {bill.receipt_number}</span>
                  )}
                </td>
              </tr>
            ))}
            {bills.length === 0 && (
              <tr><td colSpan="6" className="px-6 py-16 text-center text-gray-500">No bills found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-8 mx-auto p-5 border w-full max-w-lg shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Bill</h3>
            <form onSubmit={handleCreateBill} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Patient *</label>
                <select required value={billForm.patient_id} onChange={(e) => setBillForm({ ...billForm, patient_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500">
                  <option value="">Select Patient</option>
                  {patients.map(p => (
                    <option key={p._id} value={p._id}>{p.first_name} {p.last_name} {p.mrn ? `(${p.mrn})` : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Service Description *</label>
                <input required value={billForm.service_description} onChange={(e) => setBillForm({ ...billForm, service_description: e.target.value })}
                  placeholder="e.g., Consultation Fee, Lab Test" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount (ETB) *</label>
                  <input type="number" step="0.01" required value={billForm.amount} onChange={(e) => setBillForm({ ...billForm, amount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount (ETB)</label>
                  <input type="number" step="0.01" value={billForm.discount} onChange={(e) => setBillForm({ ...billForm, discount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={billForm.notes} onChange={(e) => setBillForm({ ...billForm, notes: e.target.value })}
                  rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm text-white bg-teal-600 rounded-md hover:bg-teal-700">Create Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPayModal && selectedBill && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-8 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Receipt className="h-5 w-5 text-teal-600" /> Record Payment
            </h3>
            <div className="bg-gray-50 p-3 rounded mb-4">
              <p className="text-sm"><strong>Patient:</strong> {getPatientName(selectedBill)}</p>
              <p className="text-sm"><strong>Bill #:</strong> {selectedBill.bill_number}</p>
              <p className="text-sm"><strong>Total:</strong> ETB {selectedBill.total_amount.toFixed(2)}</p>
              <p className="text-sm"><strong>Balance:</strong> ETB {(selectedBill.total_amount - selectedBill.paid_amount).toFixed(2)}</p>
            </div>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (ETB) *</label>
                <input type="number" step="0.01" required value={payForm.paid_amount}
                  onChange={(e) => setPayForm({ ...payForm, paid_amount: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method *</label>
                <select value={payForm.payment_method} onChange={(e) => setPayForm({ ...payForm, payment_method: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500">
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="mobile">Mobile Payment</option>
                  <option value="insurance">Insurance</option>
                </select>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={() => { setShowPayModal(false); setSelectedBill(null) }}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm text-white bg-green-600 rounded-md hover:bg-green-700">Record Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Billing
