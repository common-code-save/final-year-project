import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

const Roles = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [action, setAction] = useState('create')
  const [roleForm, setRoleForm] = useState({ name: '', description: '', baseRole: 'doctor' })
  const [permissions, setPermissions] = useState({})
  const [restrictions, setRestrictions] = useState({})

  React.useEffect(() => {
    const actionParam = searchParams.get('action')
    if (actionParam) {
      setAction(actionParam)
    }
  }, [searchParams])

  const renderContent = () => {
    switch (action) {
      case 'create':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Roles</h2>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert(`Role "${roleForm.name}" created successfully.`); setRoleForm({ name: '', description: '', baseRole: 'doctor' }); }}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Role Name</label>
                <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="e.g., Senior Doctor" value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea className="w-full px-3 py-2 border border-gray-300 rounded-md" rows="3" placeholder="Role description..." value={roleForm.description} onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Base Role</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md" value={roleForm.baseRole} onChange={(e) => setRoleForm({ ...roleForm, baseRole: e.target.value })}>
                  <option value="doctor">Based on Doctor</option>
                  <option value="nurse">Based on Nurse</option>
                  <option value="labtech">Based on Lab Technician</option>
                  <option value="pharmacist">Based on Pharmacist</option>
                </select>
              </div>
            <button type="submit" className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Create Role
            </button>
            </form>
          </div>
        )
      case 'permissions':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Assign Permissions</h2>
            <p className="text-gray-600">Set permissions for each role.</p>
            <div className="mt-6 space-y-4">
              {['Doctor', 'Nurse', 'Lab Technician', 'Pharmacist', 'Patient'].map((role) => (
                <div key={role} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900">{role} Role</h3>
                  <div className="mt-3 space-y-2">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" defaultChecked />
                      <span className="text-sm">View Patient Records</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" defaultChecked />
                      <span className="text-sm">Edit Patient Records</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      <span className="text-sm">Delete Patient Records</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      case 'restrict':
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Restrict System Access</h2>
            <p className="text-gray-600">Control which parts of the system each role can access.</p>
            <div className="mt-6 space-y-4">
              {['Dashboard', 'Patient Records', 'Lab Results', 'Prescriptions', 'Appointments'].map((module) => (
                <div key={module} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900">{module}</h3>
                  <div className="mt-3 grid grid-cols-2 md:grid-cols-5 gap-2">
                    {['Doctor', 'Nurse', 'Lab Tech', 'Pharmacist', 'Patient'].map((role) => (
                      <label key={role} className="flex items-center">
                        <input type="checkbox" className="mr-2" defaultChecked={role !== 'Patient'} />
                        <span className="text-sm">{role}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      default:
        return (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Role & Permission Management</h2>
            <p className="text-gray-600">Select an action from the functions menu.</p>
          </div>
        )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Role & Permission Management</h1>
        <button 
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 text-gray-600 hover:text-gray-900"
        >
          Back to Dashboard
        </button>
      </div>
      
      {renderContent()}
    </div>
  )
}

export default Roles
