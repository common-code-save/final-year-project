import React, { useState, useEffect } from 'react'
import { Package, Search, AlertTriangle, TrendingDown, TrendingUp, RefreshCw, Plus, Edit, Trash2, X, ArrowDown, ArrowUp } from 'lucide-react'
import { api } from '../../services/api'

const PharmacistInventory = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [stockAdjustItem, setStockAdjustItem] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [stats, setStats] = useState(null)
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 })

  const categories = ['all', 'medication', 'equipment', 'supplies', 'consumable']

  useEffect(() => {
    fetchInventory()
    fetchStats()
  }, [pagination.page, filterCategory, filterStatus, searchTerm])

  const fetchInventory = async () => {
    try {
      setLoading(true)
      const params = { page: pagination.page, limit: 20 }
      if (searchTerm) params.search = searchTerm
      if (filterCategory !== 'all') params.category = filterCategory
      if (filterStatus !== 'all') params.status = filterStatus

      const result = await api.get('/inventory', { params })
      if (result?.data) {
        setItems(result.data.items || [])
        setPagination({
          page: result.data.page || 1,
          total: result.data.total || 0,
          totalPages: result.data.totalPages || 1
        })
      }
    } catch (err) {
      console.error('Error fetching inventory:', err)
      setErrorMessage('Failed to load inventory')
      setTimeout(() => setErrorMessage(''), 3000)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const result = await api.get('/inventory/stats')
      if (result?.data?.stats) setStats(result.data.stats)
    } catch (err) {
      console.error('Error fetching stats:', err)
    }
  }

  const handleAddItem = async (formData) => {
    try {
      await api.post('/inventory', formData)
      setSuccessMessage('Inventory item created successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowAddForm(false)
      fetchInventory()
      fetchStats()
    } catch (err) {
      setErrorMessage('Error creating item: ' + err.message)
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  const handleUpdateItem = async (id, formData) => {
    try {
      await api.put(`/inventory/${id}`, formData)
      setSuccessMessage('Inventory item updated successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setEditingItem(null)
      fetchInventory()
      fetchStats()
    } catch (err) {
      setErrorMessage('Error updating item: ' + err.message)
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  const handleDeleteItem = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return
    try {
      await api.delete(`/inventory/${id}`)
      setSuccessMessage('Item deleted successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      fetchInventory()
      fetchStats()
    } catch (err) {
      setErrorMessage('Error deleting item: ' + err.message)
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  const handleStockAdjust = async (id, data) => {
    try {
      await api.put(`/inventory/${id}/stock`, data)
      setSuccessMessage(`Stock ${data.type === 'incoming' ? 'added' : 'removed'} successfully!`)
      setTimeout(() => setSuccessMessage(''), 3000)
      setStockAdjustItem(null)
      fetchInventory()
      fetchStats()
    } catch (err) {
      setErrorMessage('Error adjusting stock: ' + err.message)
      setTimeout(() => setErrorMessage(''), 3000)
    }
  }

  const getStatusInfo = (status) => {
    switch (status) {
      case 'in_stock': return { label: 'In Stock', color: 'bg-green-100 text-green-800' }
      case 'low_stock': return { label: 'Low Stock', color: 'bg-yellow-100 text-yellow-800' }
      case 'out_of_stock': return { label: 'Out of Stock', color: 'bg-red-100 text-red-800' }
      case 'expired': return { label: 'Expired', color: 'bg-red-100 text-red-800' }
      default: return { label: status, color: 'bg-gray-100 text-gray-800' }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Inventory Management</h1>
          <p className="text-sm text-gray-500">Monitor and manage stock levels for all supplies</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={() => { fetchInventory(); fetchStats() }} className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button onClick={() => setShowAddForm(true)} className="flex items-center px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </button>
        </div>
      </div>

      {successMessage && <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">{successMessage}</div>}
      {errorMessage && <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">{errorMessage}</div>}

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white shadow rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-gray-500">Total Items</p><p className="text-2xl font-bold text-gray-900">{stats.total_items || 0}</p></div>
              <Package className="h-8 w-8 text-sky-500" />
            </div>
          </div>
          <div className="bg-white shadow rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-gray-500">Low Stock</p><p className="text-2xl font-bold text-yellow-600">{stats.low_stock || 0}</p></div>
              <TrendingDown className="h-8 w-8 text-yellow-500" />
            </div>
          </div>
          <div className="bg-white shadow rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-gray-500">Out of Stock</p><p className="text-2xl font-bold text-red-600">{stats.out_of_stock || 0}</p></div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </div>
          <div className="bg-white shadow rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-gray-500">Total Value</p><p className="text-2xl font-bold text-green-600">${Number(stats.total_value || 0).toFixed(2)}</p></div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </div>
        </div>
      )}

      {/* Critical Alert */}
      {stats && (stats.out_of_stock > 0 || stats.expired > 0) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
          <AlertTriangle className="h-5 w-5 text-red-600 mr-3 flex-shrink-0" />
          <p className="text-sm text-red-800">
            <strong>{(stats.out_of_stock || 0) + (stats.expired || 0)}</strong> item(s) need immediate attention (out of stock or expired).
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-4 bg-white p-4 rounded-lg shadow">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input type="text" placeholder="Search inventory..." value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPagination(p => ({ ...p, page: 1 })) }}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-500" />
        </div>
        <select value={filterCategory} onChange={(e) => { setFilterCategory(e.target.value); setPagination(p => ({ ...p, page: 1 })) }}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-500">
          {categories.map(cat => <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPagination(p => ({ ...p, page: 1 })) }}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-500">
          <option value="all">All Status</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {/* Inventory Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16"><RefreshCw className="h-8 w-8 text-sky-500 animate-spin" /></div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expiry</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.map((item) => {
                const statusInfo = getStatusInfo(item.status)
                const expired = item.expiry_date && new Date(item.expiry_date) < new Date()
                return (
                  <tr key={item._id || item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{item.item_name}</div>
                      {item.item_code && <div className="text-xs text-gray-500">Code: {item.item_code}</div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{item.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{item.quantity} {item.unit || ''}</div>
                      <div className="text-xs text-gray-500">Reorder at: {item.reorder_level}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusInfo.color}`}>{statusInfo.label}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${Number(item.unit_price || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-sm ${expired ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                        {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.location || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex space-x-2">
                        <button onClick={() => setStockAdjustItem(item)} className="text-green-600 hover:text-green-800" title="Adjust Stock">
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button onClick={() => setEditingItem(item)} className="text-blue-600 hover:text-blue-800" title="Edit">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDeleteItem(item._id || item.id)} className="text-red-600 hover:text-red-800" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {items.length === 0 && (
                <tr><td colSpan="8" className="px-6 py-16 text-center text-gray-500">No inventory items found</td></tr>
              )}
            </tbody>
          </table>
        )}

        {pagination.totalPages > 1 && (
          <div className="px-6 py-3 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-500">Page {pagination.page} of {pagination.totalPages} ({pagination.total} items)</p>
            <div className="flex space-x-2">
              <button disabled={pagination.page <= 1} onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                className="px-3 py-1 border rounded text-sm disabled:opacity-50">Previous</button>
              <button disabled={pagination.page >= pagination.totalPages} onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                className="px-3 py-1 border rounded text-sm disabled:opacity-50">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Stock Adjustment Modal */}
      {stockAdjustItem && (
        <StockAdjustModal
          item={stockAdjustItem}
          onClose={() => setStockAdjustItem(null)}
          onSave={(data) => handleStockAdjust(stockAdjustItem._id || stockAdjustItem.id, data)}
        />
      )}

      {/* Add/Edit Form */}
      {(showAddForm || editingItem) && (
        <InventoryForm
          item={editingItem}
          categories={categories.filter(c => c !== 'all')}
          onClose={() => { setShowAddForm(false); setEditingItem(null) }}
          onSave={editingItem
            ? (data) => handleUpdateItem(editingItem._id || editingItem.id, data)
            : handleAddItem
          }
        />
      )}
    </div>
  )
}

const StockAdjustModal = ({ item, onClose, onSave }) => {
  const [type, setType] = useState('incoming')
  const [quantity, setQuantity] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!quantity || parseInt(quantity) <= 0) return
    onSave({ quantity_change: parseInt(quantity), type, notes })
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Adjust Stock</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
        </div>
        <div className="bg-gray-50 p-3 rounded mb-4">
          <p className="text-sm font-medium text-gray-900">{item.item_name}</p>
          <p className="text-sm text-gray-500">Current Stock: {item.quantity} {item.unit || ''}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex space-x-4">
            <button type="button" onClick={() => setType('incoming')}
              className={`flex-1 flex items-center justify-center px-4 py-2 rounded-md border-2 ${type === 'incoming' ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-600'}`}>
              <ArrowUp className="h-4 w-4 mr-2" /> Add Stock
            </button>
            <button type="button" onClick={() => setType('outgoing')}
              className={`flex-1 flex items-center justify-center px-4 py-2 rounded-md border-2 ${type === 'outgoing' ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 text-gray-600'}`}>
              <ArrowDown className="h-4 w-4 mr-2" /> Remove Stock
            </button>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Quantity *</label>
            <input type="number" required min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
              placeholder="Enter quantity" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Notes</label>
            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500"
              placeholder="Reason for adjustment" />
          </div>
          <div className="flex justify-end space-x-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">Cancel</button>
            <button type="submit" className={`px-4 py-2 text-white rounded-md ${type === 'incoming' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}>
              {type === 'incoming' ? 'Add Stock' : 'Remove Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const InventoryForm = ({ item, categories, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    item_name: item?.item_name || '',
    item_code: item?.item_code || '',
    category: item?.category || 'medication',
    description: item?.description || '',
    quantity: item?.quantity || 0,
    unit: item?.unit || '',
    unit_price: item?.unit_price || 0,
    supplier: item?.supplier || '',
    batch_number: item?.batch_number || '',
    expiry_date: item?.expiry_date ? item.expiry_date.split('T')[0] : '',
    reorder_level: item?.reorder_level || 10,
    location: item?.location || ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-3xl shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">{item ? 'Edit Inventory Item' : 'Add Inventory Item'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Item Name *</label>
              <input type="text" required value={formData.item_name} onChange={(e) => setFormData({...formData, item_name: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Item Code</label>
              <input type="text" value={formData.item_code} onChange={(e) => setFormData({...formData, item_code: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Category</label>
              <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500">
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Quantity *</label>
              <input type="number" required min="0" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Unit</label>
              <input type="text" placeholder="e.g., tablets, boxes" value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})}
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
            <div>
              <label className="block text-sm font-medium text-gray-700">Reorder Level</label>
              <input type="number" min="0" value={formData.reorder_level} onChange={(e) => setFormData({...formData, reorder_level: parseInt(e.target.value) || 0})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-sky-500 focus:border-sky-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Location</label>
              <input type="text" placeholder="e.g., Shelf A-1" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})}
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
              {item ? 'Update Item' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PharmacistInventory
