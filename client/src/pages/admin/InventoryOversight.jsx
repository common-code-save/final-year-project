import React, { useState, useEffect, useCallback } from 'react'
import { Package, Search, AlertTriangle, Plus, Edit, Trash2, RefreshCw, X, TrendingUp, TrendingDown, Clock, ChevronLeft, ChevronRight, Filter, BarChart3 } from 'lucide-react'
import { api } from '../../services/api'

const InventoryOversight = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [inventoryItems, setInventoryItems] = useState([])
  const [lowStockItems, setLowStockItems] = useState([])
  const [expiredItems, setExpiredItems] = useState([])
  const [medications, setMedications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [inventoryStats, setInventoryStats] = useState(null)
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, pages: 0 })

  const fetchInventoryData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = { page: pagination.page, limit: pagination.limit }
      if (searchTerm) params.search = searchTerm
      if (filterCategory !== 'all') params.category = filterCategory

      const [adminRes, statsRes, lowStockRes, expiredRes] = await Promise.allSettled([
        api.get('/admin/inventory', { params }),
        api.get('/inventory/stats'),
        api.get('/inventory/low-stock'),
        api.get('/inventory/expired')
      ])

      if (adminRes.status === 'fulfilled' && adminRes.value?.data) {
        const data = adminRes.value.data
        setInventoryItems(data.items || [])
        setLowStockItems(data.lowStock || [])
        setMedications(data.medications || [])
        if (data.pagination) setPagination(data.pagination)
      }

      if (statsRes.status === 'fulfilled' && statsRes.value?.data?.stats) {
        setInventoryStats(statsRes.value.data.stats)
      }

      if (lowStockRes.status === 'fulfilled' && lowStockRes.value?.data?.items) {
        setLowStockItems(lowStockRes.value.data.items)
      }

      if (expiredRes.status === 'fulfilled' && expiredRes.value?.data?.items) {
        setExpiredItems(expiredRes.value.data.items)
      }
    } catch (err) {
      console.error('Failed to fetch inventory data:', err)
      setError(err.message || 'Failed to load inventory data')
    } finally {
      setLoading(false)
    }
  }, [pagination.page, pagination.limit, searchTerm, filterCategory])

  useEffect(() => { fetchInventoryData() }, [fetchInventoryData])

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }))
  }

  const handleAddItem = async (formData) => {
    try {
      await api.post('/inventory', formData)
      setSuccessMessage('Inventory item created successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowAddForm(false)
      fetchInventoryData()
    } catch (err) {
      setError('Error creating item: ' + err.message)
    }
  }

  const handleUpdateItem = async (id, formData) => {
    try {
      await api.put(`/inventory/${id}`, formData)
      setSuccessMessage('Inventory item updated successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setEditingItem(null)
      fetchInventoryData()
    } catch (err) {
      setError('Error updating item: ' + err.message)
    }
  }

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return
    try {
      await api.delete(`/inventory/${id}`)
      setSuccessMessage('Item deleted successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      fetchInventoryData()
    } catch (err) {
      setError('Error deleting item: ' + err.message)
    }
  }

  const categories = ['all', 'medication', 'equipment', 'supplies', 'consumable']
  const statuses = ['all', 'in_stock', 'low_stock', 'out_of_stock', 'expired']

  const getStockStatus = (item) => {
    if (item.status === 'expired' || (item.expiry_date && new Date(item.expiry_date) < new Date())) {
      return { label: 'Expired', color: 'bg-red-100 text-red-800' }
    }
    if (item.quantity <= 0) return { label: 'Out of Stock', color: 'bg-red-100 text-red-800' }
    if (item.quantity <= (item.reorder_level || 10) * 0.5) return { label: 'Critical', color: 'bg-red-100 text-red-800' }
    if (item.quantity <= (item.reorder_level || 10)) return { label: 'Low Stock', color: 'bg-yellow-100 text-yellow-800' }
    return { label: 'In Stock', color: 'bg-green-100 text-green-800' }
  }

  const filteredItems = inventoryItems.filter(item => {
    if (filterStatus === 'all') return true
    const status = getStockStatus(item)
    return status.label.toLowerCase().replace(' ', '_') === filterStatus || item.status === filterStatus
  })

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white shadow rounded-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Items</p>
              <p className="text-2xl font-bold text-gray-900">{inventoryStats?.total_items ?? inventoryItems.length}</p>
              <p className="text-xs text-gray-400 mt-1">{inventoryStats?.total_quantity ?? 0} total units</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-violet-500 flex items-center justify-center">
              <Package className="h-5 w-5 text-white" />
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">In Stock</p>
              <p className="text-2xl font-bold text-green-600">{inventoryStats?.in_stock ?? 0}</p>
              <p className="text-xs text-gray-400 mt-1">Items available</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Low / Out of Stock</p>
              <p className="text-2xl font-bold text-yellow-600">
                {(inventoryStats?.low_stock ?? 0) + (inventoryStats?.out_of_stock ?? 0)}
              </p>
              <p className="text-xs text-gray-400 mt-1">{inventoryStats?.low_stock ?? 0} low, {inventoryStats?.out_of_stock ?? 0} out</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-yellow-500 flex items-center justify-center">
              <TrendingDown className="h-5 w-5 text-white" />
            </div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Value</p>
              <p className="text-2xl font-bold text-blue-600">${Number(inventoryStats?.total_value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              <p className="text-xs text-gray-400 mt-1">{inventoryStats?.expired ?? 0} expired items</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Alerts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alerts */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <h3 className="text-base font-semibold text-gray-900">Low Stock Alerts</h3>
            </div>
            <span className="text-xs font-medium bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
              {lowStockItems.length} items
            </span>
          </div>
          <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
            {lowStockItems.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">No low stock alerts</div>
            ) : (
              lowStockItems.slice(0, 8).map((item) => (
                <div key={item.id || item._id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.item_name}</p>
                    <p className="text-xs text-gray-500">{item.category} &middot; Reorder at {item.reorder_level}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-600">{item.quantity}</p>
                    <p className="text-xs text-gray-400">{item.unit || 'units'}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Expired Items */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-red-500" />
              <h3 className="text-base font-semibold text-gray-900">Expired Items</h3>
            </div>
            <span className="text-xs font-medium bg-red-100 text-red-800 px-2 py-1 rounded-full">
              {expiredItems.length} items
            </span>
          </div>
          <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
            {expiredItems.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">No expired items</div>
            ) : (
              expiredItems.slice(0, 8).map((item) => (
                <div key={item.id || item._id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.item_name}</p>
                    <p className="text-xs text-gray-500">{item.category} &middot; {item.supplier || 'No supplier'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-red-600">
                      {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : 'N/A'}
                    </p>
                    <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-5 py-4 border-b border-gray-200">
          <h3 className="text-base font-semibold text-gray-900">Inventory by Category</h3>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {['medication', 'equipment', 'supplies', 'consumable'].map((cat) => {
              const catItems = inventoryItems.filter(i => i.category === cat)
              const catValue = catItems.reduce((sum, i) => sum + (i.quantity * (i.unit_price || 0)), 0)
              return (
                <div key={cat} className="border border-gray-200 rounded-lg p-4 text-center">
                  <p className="text-sm font-medium text-gray-500 capitalize">{cat}</p>
                  <p className="text-xl font-bold text-gray-900 mt-1">{catItems.length}</p>
                  <p className="text-xs text-gray-400">${catValue.toFixed(2)} value</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )

  const renderInventoryTable = () => (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-lg shadow">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, code, or supplier..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPagination(prev => ({ ...prev, page: 1 })) }}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-violet-500 focus:border-transparent text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <select
            value={filterCategory}
            onChange={(e) => { setFilterCategory(e.target.value); setPagination(prev => ({ ...prev, page: 1 })) }}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-violet-500 text-sm"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-violet-500 text-sm"
          >
            {statuses.map(st => (
              <option key={st} value={st}>{st === 'all' ? 'All Status' : st.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-16">
            <RefreshCw className="h-8 w-8 text-violet-600 animate-spin" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit Price</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expiry</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredItems.map((item) => {
                    const status = getStockStatus(item)
                    return (
                      <tr key={item.id || item._id} className="hover:bg-gray-50">
                        <td className="px-5 py-3 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{item.item_name}</div>
                          <div className="text-xs text-gray-500">{item.item_code || '-'}</div>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <span className="text-sm text-gray-600 capitalize">{item.category || '-'}</span>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{item.quantity} {item.unit || ''}</div>
                          <div className="text-xs text-gray-500">Reorder: {item.reorder_level ?? '-'}</div>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${status.color}`}>
                            {status.label}
                          </span>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-sm text-gray-700">
                          ${Number(item.unit_price || 0).toFixed(2)}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-sm text-gray-500">
                          {item.supplier || '-'}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <span className={`text-sm ${
                            item.expiry_date && new Date(item.expiry_date) < new Date()
                              ? 'text-red-600 font-medium'
                              : 'text-gray-500'
                          }`}>
                            {item.expiry_date ? new Date(item.expiry_date).toLocaleDateString() : '-'}
                          </span>
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-sm text-gray-500">
                          {item.location || '-'}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setEditingItem(item)}
                              className="text-blue-600 hover:text-blue-800 p-1"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item.id || item._id)}
                              className="text-red-600 hover:text-red-800 p-1"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {filteredItems.length === 0 && (
                    <tr>
                      <td colSpan="9" className="px-6 py-12 text-center">
                        <Package className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 text-sm">No inventory items found</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="px-5 py-3 border-t border-gray-200 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} items
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page <= 1}
                    className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-5 w-5 text-gray-600" />
                  </button>
                  {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                    let pageNum
                    if (pagination.pages <= 5) {
                      pageNum = i + 1
                    } else if (pagination.page <= 3) {
                      pageNum = i + 1
                    } else if (pagination.page >= pagination.pages - 2) {
                      pageNum = pagination.pages - 4 + i
                    } else {
                      pageNum = pagination.page - 2 + i
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-8 h-8 rounded text-sm font-medium ${
                          pagination.page === pageNum
                            ? 'bg-violet-600 text-white'
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page >= pagination.pages}
                    className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )

  const renderMedications = () => (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      {medications.length === 0 ? (
        <div className="p-12 text-center">
          <Package className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No medications found</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Medication</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Form</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expiry</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {medications.map((med) => {
                const expired = med.expiry_date && new Date(med.expiry_date) < new Date()
                const lowStock = med.stock_quantity <= (med.min_stock_level || 10)
                return (
                  <tr key={med.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{med.name}</div>
                      <div className="text-xs text-gray-500">{med.generic_name} {med.strength}</div>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-sm text-gray-500 capitalize">{med.form || '-'}</td>
                    <td className="px-5 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{med.stock_quantity ?? '-'}</td>
                    <td className="px-5 py-3 whitespace-nowrap text-sm text-gray-900">${Number(med.unit_price || 0).toFixed(2)}</td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span className={`text-sm ${expired ? 'text-red-600 font-medium' : 'text-gray-500'}`}>
                        {med.expiry_date ? new Date(med.expiry_date).toLocaleDateString() : '-'}
                      </span>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      {expired
                        ? <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Expired</span>
                        : lowStock
                          ? <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">Low</span>
                          : <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">OK</span>
                      }
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-6 p-6 lg:p-8 w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Inventory Oversight</h1>
          <p className="text-sm text-gray-500 mt-1">Monitor and manage hospital inventory, stock levels, and medications</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchInventoryData}
            className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center px-4 py-2 bg-violet-600 text-white rounded-md hover:bg-violet-700 text-sm"
          >
            <Plus className="h-4 w-4 mr-2" /> Add Item
          </button>
        </div>
      </div>

      {/* Success/Error Messages */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg text-sm">
          {successMessage}
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
            <span className="text-red-800 text-sm">{error}</span>
          </div>
          <button onClick={fetchInventoryData} className="mt-2 text-sm text-red-600 underline hover:text-red-800">
            Retry
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { key: 'overview', label: 'Overview' },
              { key: 'inventory', label: 'All Inventory' },
              { key: 'medications', label: 'Medications' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? 'border-violet-500 text-violet-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'inventory' && renderInventoryTable()}
          {activeTab === 'medications' && renderMedications()}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {(showAddForm || editingItem) && (
        <InventoryFormModal
          item={editingItem}
          categories={categories.filter(c => c !== 'all')}
          onClose={() => { setShowAddForm(false); setEditingItem(null) }}
          onSave={editingItem
            ? (data) => handleUpdateItem(editingItem.id || editingItem._id, data)
            : handleAddItem
          }
        />
      )}
    </div>
  )
}

const InventoryFormModal = ({ item, categories, onClose, onSave }) => {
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
          <h3 className="text-lg font-medium text-gray-900">
            {item ? 'Edit Inventory Item' : 'Add New Inventory Item'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Item Name *</label>
              <input
                type="text"
                required
                value={formData.item_name}
                onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Item Code</label>
              <input
                type="text"
                value={formData.item_code}
                onChange={(e) => setFormData({ ...formData, item_code: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Quantity *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Unit</label>
              <input
                type="text"
                placeholder="e.g., tablets, boxes"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Unit Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) || 0 })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Supplier</label>
              <input
                type="text"
                value={formData.supplier}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Batch Number</label>
              <input
                type="text"
                value={formData.batch_number}
                onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Expiry Date</label>
              <input
                type="date"
                value={formData.expiry_date}
                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Reorder Level</label>
              <input
                type="number"
                min="0"
                value={formData.reorder_level}
                onChange={(e) => setFormData({ ...formData, reorder_level: parseInt(e.target.value) || 0 })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Location</label>
              <input
                type="text"
                placeholder="e.g., Shelf A-1"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-violet-500 focus:border-violet-500 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-violet-600 text-white rounded-md hover:bg-violet-700 text-sm"
            >
              {item ? 'Update Item' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default InventoryOversight
