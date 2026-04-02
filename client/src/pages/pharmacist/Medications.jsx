import React, { useState, useEffect } from 'react'
import { Pill, Search, Plus, Edit, Trash2, AlertTriangle, Download, RefreshCw, X, TrendingDown } from 'lucide-react'
import { api } from '../../services/api'

const Medications = () => {
  const [medications, setMedications] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingMed, setEditingMed] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 })

  const categories = ['all', 'Analgesic', 'Antibiotic', 'Antiviral', 'Antifungal', 'Cardiovascular', 'Diabetes', 'Gastrointestinal', 'Mental Health', 'Respiratory', 'Vitamins', 'Other']

  useEffect(() => {
    fetchMedications()
  }, [pagination.page, filterCategory, searchTerm])

  const fetchMedications = async () => {
    try {
      setLoading(true)
      const params = { page: pagination.page, limit: 20 }
      if (searchTerm) params.search = searchTerm
      if (filterCategory !== 'all') params.category = filterCategory

      const result = await api.get('/medications', { params })
      if (result?.data) {
        setMedications(result.data.medications || [])
        setPagination({
          page: result.data.page || 1,
          total: result.data.total || 0,
          totalPages: result.data.totalPages || 1
        })
      }
    } catch (err) {
      console.error('Error fetching medications:', err)
      setErrorMessage('Failed to load medications')
      setTimeout(() => setErrorMessage(''), 3000)
    } finally {
      setLoading(false)
    }
  }

  const handleAddMedication = async (formData) => {
    try {
      await api.post('/medications', formData)
      setSuccessMessage('Medication added successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowAddForm(false)
      fetchMedications()
    } catch (err) {
      setErrorMessage('Error adding medication: ' + err.message)
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  const handleUpdateMedication = async (id, formData) => {
    try {
      await api.put(`/medications/${id}`, formData)
      setSuccessMessage('Medication updated successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setEditingMed(null)
      fetchMedications()
    } catch (err) {
      setErrorMessage('Error updating medication: ' + err.message)
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this medication?')) return
    try {
      await api.delete(`/medications/${id}`)
      setSuccessMessage('Medication deleted successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      fetchMedications()
    } catch (err) {
      setErrorMessage('Error deleting medication: ' + err.message)
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  const getStockStatus = (current, min) => {
    if (current <= 0) return { label: 'Out of Stock', color: 'bg-red-100 text-red-800' }
    if (current <= min * 0.5) return { label: 'Critical', color: 'bg-red-100 text-red-800' }
    if (current <= min) return { label: 'Low', color: 'bg-yellow-100 text-yellow-800' }
    return { label: 'Normal', color: 'bg-green-100 text-green-800' }
  }

  const isExpired = (expiryDate) => {
    if (!expiryDate) return false
    return new Date(expiryDate) < new Date()
  }

  const lowStockCount = medications.filter(m => m.stock_quantity <= m.min_stock_level).length
  const expiredCount = medications.filter(m => isExpired(m.expiry_date)).length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Medications</h1>
          <p className="text-sm text-gray-500">Manage medication catalog and stock levels</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={fetchMedications} className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button onClick={() => setShowAddForm(true)} className="flex items-center px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Medication
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">{successMessage}</div>
      )}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">{errorMessage}</div>
      )}

      {/* Alerts */}
      {(lowStockCount > 0 || expiredCount > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lowStockCount > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center">
              <TrendingDown className="h-5 w-5 text-yellow-600 mr-3 flex-shrink-0" />
              <p className="text-sm text-yellow-800"><strong>{lowStockCount}</strong> medication(s) running low on stock</p>
            </div>
          )}
          {expiredCount > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-600 mr-3 flex-shrink-0" />
              <p className="text-sm text-red-800"><strong>{expiredCount}</strong> medication(s) expired</p>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-4 bg-white p-4 rounded-lg shadow">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search medications..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPagination(p => ({ ...p, page: 1 })) }}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => { setFilterCategory(e.target.value); setPagination(p => ({ ...p, page: 1 })) }}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-500"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>
          ))}
        </select>
      </div>

      {/* Medications Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="h-8 w-8 text-sky-500 animate-spin" />
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Medication</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expiry</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {medications.map((med) => {
                const status = getStockStatus(med.stock_quantity, med.min_stock_level)
                const expired = isExpired(med.expiry_date)
                return (
                  <tr key={med._id || med.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{med.name}</div>
                      <div className="text-xs text-gray-500">{med.strength} {med.form}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{med.category || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{med.stock_quantity}</div>
                      <div className="text-xs text-gray-500">Min: {med.min_stock_level}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${status.color}`}>{status.label}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${Number(med.unit_price || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-sm ${expired ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                        {med.expiry_date ? new Date(med.expiry_date).toLocaleDateString() : '-'}
                        {expired && <span className="ml-1 text-xs">(Expired)</span>}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex space-x-2">
                        <button onClick={() => setEditingMed(med)} className="text-blue-600 hover:text-blue-800"><Edit className="h-4 w-4" /></button>
                        <button onClick={() => handleDelete(med._id || med.id)} className="text-red-600 hover:text-red-800"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {medications.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center text-gray-500">No medications found</td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-6 py-3 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-500">Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)</p>
            <div className="flex space-x-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                className="px-3 py-1 border rounded text-sm disabled:opacity-50"
              >Previous</button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                className="px-3 py-1 border rounded text-sm disabled:opacity-50"
              >Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Form Modal */}
      {(showAddForm || editingMed) && (
        <MedicationForm
          medication={editingMed}
          categories={categories.filter(c => c !== 'all')}
          onClose={() => { setShowAddForm(false); setEditingMed(null) }}
          onSave={editingMed
            ? (data) => handleUpdateMedication(editingMed._id || editingMed.id, data)
            : handleAddMedication
          }
        />
      )}
    </div>
  )
}

const MedicationForm = ({ medication, categories, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: medication?.name || '',
    generic_name: medication?.generic_name || '',
    strength: medication?.strength || '',
    form: medication?.form || 'tablet',
    category: medication?.category || '',
    description: medication?.description || '',
    stock_quantity: medication?.stock_quantity || 0,
    min_stock_level: medication?.min_stock_level || 10,
    unit_price: medication?.unit_price || 0,
    supplier: medication?.supplier || '',
    batch_number: medication?.batch_number || '',
    expiry_date: medication?.expiry_date ? medication.expiry_date.split('T')[0] : '',
    side_effects: medication?.side_effects || '',
    contraindications: medication?.contraindications || ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-3xl shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">{medication ? 'Edit Medication' : 'Add New Medication'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Medication Name *</label>
              <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Generic Name</label>
              <input type="text" value={formData.generic_name} onChange={(e) => setFormData({...formData, generic_name: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Strength</label>
              <input type="text" placeholder="e.g., 500mg" value={formData.strength} onChange={(e) => setFormData({...formData, strength: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Form</label>
              <select value={formData.form} onChange={(e) => setFormData({...formData, form: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500">
                {['tablet', 'capsule', 'syrup', 'injection', 'inhaler', 'cream', 'drops', 'suspension', 'other'].map(f =>
                  <option key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</option>
                )}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Category</label>
              <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500">
                <option value="">Select category</option>
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Stock Quantity</label>
              <input type="number" min="0" value={formData.stock_quantity} onChange={(e) => setFormData({...formData, stock_quantity: parseInt(e.target.value) || 0})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Minimum Stock Level</label>
              <input type="number" min="0" value={formData.min_stock_level} onChange={(e) => setFormData({...formData, min_stock_level: parseInt(e.target.value) || 0})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Unit Price ($)</label>
              <input type="number" step="0.01" min="0" value={formData.unit_price} onChange={(e) => setFormData({...formData, unit_price: parseFloat(e.target.value) || 0})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Supplier</label>
              <input type="text" value={formData.supplier} onChange={(e) => setFormData({...formData, supplier: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Batch Number</label>
              <input type="text" value={formData.batch_number} onChange={(e) => setFormData({...formData, batch_number: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Expiry Date</label>
              <input type="date" value={formData.expiry_date} onChange={(e) => setFormData({...formData, expiry_date: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows={2}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700">
              {medication ? 'Update Medication' : 'Add Medication'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Medications
