import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { RefreshCw, Building } from 'lucide-react'
import { api } from '../../services/api'

const Departments = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [action, setAction] = useState('view')
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [deptForm, setDeptForm] = useState({ name: '', type: 'lab', description: '', location: '' })
  const [editDept, setEditDept] = useState({ id: '', name: '', description: '', location: '' })
  const [selectedStaff, setSelectedStaff] = useState([])
  const [availableStaff, setAvailableStaff] = useState([])
  const [selectedDeptId, setSelectedDeptId] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchDepartments = useCallback(async () => {
    setLoading(true)
    try {
      const result = await api.get('/admin/departments')
      if (result?.data?.departments) {
        setDepartments(result.data.departments)
      }
    } catch (err) {
      console.error('Failed to fetch departments:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchAvailableStaff = useCallback(async () => {
    try {
      const result = await api.get('/users')
      if (result?.data) {
        const users = result.data.users || result.data || []
        setAvailableStaff(users.filter(u => ['doctor', 'nurse', 'lab_technician', 'pharmacist'].includes(u.role)))
      }
    } catch (err) {
      console.error('Failed to fetch staff:', err)
    }
  }, [])

  useEffect(() => {
    fetchDepartments()
  }, [fetchDepartments])

  useEffect(() => {
    if (action === 'assign-staff') {
      fetchAvailableStaff()
    }
  }, [action, fetchAvailableStaff])

  React.useEffect(() => {
    const actionParam = searchParams.get('action')
    if (actionParam) {
      setAction(actionParam)
    }
  }, [searchParams])

  const handleCreateDepartment = async (e) => {
    e.preventDefault()
    if (!deptForm.name.trim()) return
    setSubmitting(true)
    try {
      await api.post('/departments', deptForm)
      alert('Department created successfully.')
      setDeptForm({ name: '', type: 'lab', description: '', location: '' })
      fetchDepartments()
      setAction('view')
    } catch (err) {
      console.error('Failed to create department:', err)
      alert('Failed to create department: ' + (err.message || 'Unknown error'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditDepartment = async (e) => {
    e.preventDefault()
    if (!editDept.id) return
    setSubmitting(true)
    try {
      await api.put(`/departments/${editDept.id}`, {
        name: editDept.name,
        description: editDept.description,
        location: editDept.location,
      })
      alert('Department updated successfully.')
      fetchDepartments()
      setAction('view')
    } catch (err) {
      console.error('Failed to update department:', err)
      alert('Failed to update department: ' + (err.message || 'Unknown error'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteDepartment = async (deptId, deptName) => {
    if (!window.confirm(`Are you sure you want to delete ${deptName}?`)) return
    try {
      await api.delete(`/departments/${deptId}`)
      alert('Department deleted.')
      fetchDepartments()
    } catch (err) {
      console.error('Failed to delete department:', err)
      alert('Failed to delete department: ' + (err.message || 'Unknown error'))
    }
  }

  const handleAssignStaff = async (e) => {
    e.preventDefault()
    if (!selectedDeptId || selectedStaff.length === 0) return
    setSubmitting(true)
    try {
      for (const userId of selectedStaff) {
        await api.post(`/departments/${selectedDeptId}/staff`, { user_id: userId })
      }
      alert(`${selectedStaff.length} staff member(s) assigned successfully.`)
      setSelectedStaff([])
      setSelectedDeptId('')
      fetchDepartments()
    } catch (err) {
      console.error('Failed to assign staff:', err)
      alert('Failed to assign staff: ' + (err.message || 'Unknown error'))
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (dept) => {
    setEditDept({
      id: dept.id,
      name: dept.name || '',
      description: dept.description || '',
      location: dept.location || '',
    })
    setAction('edit')
  }

  const renderContent = () => {
    switch (action) {
      case 'view':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">All Departments</h2>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 text-gray-300 animate-spin" />
              </div>
            ) : departments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Building className="h-8 w-8 text-gray-200 mb-2" />
                <p className="text-gray-500">No departments found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Head</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Staff</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {departments.map((dept) => (
                      <tr key={dept.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{dept.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 capitalize">{dept.type}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{dept.location || '-'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {dept.head_first_name ? `${dept.head_first_name} ${dept.head_last_name}` : 'Not assigned'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{dept.staff_count || 0}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${dept.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {dept.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                          <button
                            onClick={() => startEdit(dept)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteDepartment(dept.id, dept.name)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )
      case 'create':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Create Department</h2>
            <form className="space-y-4" onSubmit={handleCreateDepartment}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Department Name</label>
                <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="e.g., Laboratory" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Department Type</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md" value={deptForm.type} onChange={(e) => setDeptForm({ ...deptForm, type: e.target.value })}>
                  <option value="lab">Laboratory</option>
                  <option value="pharmacy">Pharmacy</option>
                  <option value="opd">Outpatient Department</option>
                  <option value="emergency">Emergency</option>
                  <option value="radiology">Radiology</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md" rows="3" placeholder="Department description..." value={deptForm.description} onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="e.g., Ground Floor, Room 101" value={deptForm.location} onChange={(e) => setDeptForm({ ...deptForm, location: e.target.value })} />
              </div>
              <div className="flex space-x-3">
                <button type="button" onClick={() => setAction('view')} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">
                  {submitting ? 'Creating...' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        )
      case 'edit':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Department</h2>
            {!editDept.id ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select department to edit</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  onChange={(e) => {
                    const dept = departments.find(d => d.id === parseInt(e.target.value))
                    if (dept) startEdit(dept)
                  }}
                  value=""
                >
                  <option value="">Select department...</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            ) : (
              <form className="space-y-4" onSubmit={handleEditDepartment}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department Name</label>
                  <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={editDept.name} onChange={(e) => setEditDept({ ...editDept, name: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md" rows="3" value={editDept.description} onChange={(e) => setEditDept({ ...editDept, description: e.target.value })}></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={editDept.location} onChange={(e) => setEditDept({ ...editDept, location: e.target.value })} />
                </div>
                <div className="flex space-x-3">
                  <button type="button" onClick={() => { setEditDept({ id: '', name: '', description: '', location: '' }); setAction('view'); }} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">
                    {submitting ? 'Updating...' : 'Update Department'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )
      case 'assign-staff':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Assign Staff to Departments</h2>
            <form className="space-y-4" onSubmit={handleAssignStaff}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Department</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  value={selectedDeptId}
                  onChange={(e) => setSelectedDeptId(e.target.value)}
                  required
                >
                  <option value="">Select department...</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Available Staff</label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {availableStaff.length === 0 ? (
                    <p className="text-sm text-gray-500">No available staff found</p>
                  ) : (
                    availableStaff.map((staff) => (
                      <label key={staff.id} className="flex items-center p-3 border border-gray-200 rounded">
                        <input type="checkbox" className="mr-3" checked={selectedStaff.includes(staff.id)} onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedStaff([...selectedStaff, staff.id]);
                          } else {
                            setSelectedStaff(selectedStaff.filter(s => s !== staff.id));
                          }
                        }} />
                        <span>{staff.first_name} {staff.last_name} ({staff.role})</span>
                      </label>
                    ))
                  )}
                </div>
              </div>
              <div className="flex space-x-3">
                <button type="button" onClick={() => setAction('view')} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={submitting || selectedStaff.length === 0} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">
                  {submitting ? 'Assigning...' : 'Assign Staff'}
                </button>
              </div>
            </form>
          </div>
        )
      case 'delete':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Delete Departments</h2>
            <p className="text-red-600 mb-4">Warning: This will remove the department and all associated data.</p>
            {departments.length === 0 ? (
              <p className="text-gray-500">No departments found</p>
            ) : (
              <div className="space-y-2">
                {departments.map((dept) => (
                  <div key={dept.id} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                    <div>
                      <div className="font-medium">{dept.name}</div>
                      <div className="text-sm text-gray-500">{dept.staff_count || 0} staff members</div>
                    </div>
                    <button
                      onClick={() => handleDeleteDepartment(dept.id, dept.name)}
                      className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => setAction('view')} className="mt-4 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
              Back to View
            </button>
          </div>
        )
      default:
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Department Management</h2>
            <p className="text-gray-600">Select an action from the functions menu.</p>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Department Management</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setAction('view')}
            className={`px-4 py-2 rounded-md ${action === 'view' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900 border border-gray-300'}`}
          >
            View
          </button>
          <button
            onClick={() => setAction('create')}
            className={`px-4 py-2 rounded-md ${action === 'create' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900 border border-gray-300'}`}
          >
            Create
          </button>
          <button
            onClick={() => setAction('assign-staff')}
            className={`px-4 py-2 rounded-md ${action === 'assign-staff' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-gray-900 border border-gray-300'}`}
          >
            Assign Staff
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 text-gray-600 hover:text-gray-900"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
      
      {renderContent()}
    </div>
  )
}

export default Departments
