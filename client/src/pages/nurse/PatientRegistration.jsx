import React, { useState, useEffect } from 'react'
import { UserPlus, Search, Calendar, Phone, Mail, MapPin, Save, Eye } from 'lucide-react'
import { validateEmail, validateName } from '../../utils/helpers'
import { api } from '../../services/api'
import toast from 'react-hot-toast'

const PatientRegistration = () => {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingPatient, setEditingPatient] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showDetails, setShowDetails] = useState(null)

  useEffect(() => { fetchPatients() }, [])

  const fetchPatients = async () => {
    try {
      setLoading(true)
      const result = await api.get('/patients')
      if (result?.data?.patients) {
        setPatients(result.data.patients)
      } else if (result?.data && Array.isArray(result.data)) {
        setPatients(result.data)
      }
    } catch (err) {
      console.error('Error fetching patients:', err)
      toast.error('Failed to load patients')
    } finally {
      setLoading(false)
    }
  }

  const filteredPatients = patients.filter(patient => {
    const name = `${patient.first_name || ''} ${patient.last_name || ''}`.trim()
    const mrn = patient.mrn || ''
    const studentId = patient.student_id || ''
    const email = patient.email || ''
    return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mrn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const handleSavePatient = async (patientData) => {
    try {
      if (editingPatient) {
        await api.put(`/patients/${editingPatient._id || editingPatient.id}`, patientData)
        toast.success('Patient updated successfully!')
        setEditingPatient(null)
      } else {
        await api.post('/patients', patientData)
        toast.success('Patient registered successfully!')
      }
      setShowForm(false)
      fetchPatients()
    } catch (err) {
      toast.error(err.message || 'Failed to save patient')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Patient Registration</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Register New Patient
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
        </div>
      )}

      {/* Search */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Student ID, MRN, name, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Patients List */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient Info</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Medical Info</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registered</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredPatients.map((patient) => (
              <tr key={patient._id || patient.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{`${patient.first_name || ''} ${patient.last_name || ''}`.trim()}</div>
                    <div className="text-sm text-gray-500">{patient.mrn || 'N/A'}</div>
                    <div className="text-xs text-gray-400">{patient.gender} {patient.dob ? `• ${patient.dob}` : ''}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{patient.email || 'N/A'}</div>
                  <div className="text-sm text-gray-500">{patient.phone || 'N/A'}</div>
                  <div className="text-xs text-gray-400">{patient.address || ''}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">Blood: {patient.blood_type || 'N/A'}</div>
                  <div className="text-sm text-gray-500">Allergies: {patient.allergies || 'None'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {patient.created_at ? new Date(patient.created_at).toLocaleDateString() : 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setShowDetails(patient)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        setEditingPatient(patient)
                        setShowForm(true)
                      }}
                      className="text-green-600 hover:text-green-900"
                    >
                      <Save className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredPatients.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <Search className="h-12 w-12 text-gray-300" />
                    <p className="text-gray-500 font-medium">No record found</p>
                    <p className="text-gray-400 text-sm">Try a different search term</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Registration Form Modal */}
      {(showForm || editingPatient) && (
        <PatientForm
          patient={editingPatient}
          onClose={() => {
            setShowForm(false)
            setEditingPatient(null)
          }}
          onSave={handleSavePatient}
        />
      )}

      {/* Patient Details Modal */}
      {showDetails && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Patient Details</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-700">Medical Record Number</p>
                  <p className="text-sm text-gray-900">{showDetails.mrn}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Name</p>
                  <p className="text-sm text-gray-900">{showDetails.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Date of Birth</p>
                  <p className="text-sm text-gray-900">{showDetails.dob}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Gender</p>
                  <p className="text-sm text-gray-900">{showDetails.gender}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Contact</p>
                  <p className="text-sm text-gray-900">{showDetails.email}</p>
                  <p className="text-sm text-gray-900">{showDetails.phone}</p>
                  <p className="text-sm text-gray-900">{showDetails.address}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Medical Information</p>
                  <p className="text-sm text-gray-900">Blood Type: {showDetails.bloodType}</p>
                  <p className="text-sm text-gray-900">Allergies: {showDetails.allergies}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Registration Date</p>
                  <p className="text-sm text-gray-900">{showDetails.registered}</p>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowDetails(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setEditingPatient(showDetails)
                    setShowDetails(null)
                  }}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const PatientForm = ({ patient, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: patient?.name || '',
    email: patient?.email || '',
    phone: patient?.phone || '',
    dob: patient?.dob || '',
    gender: patient?.gender || 'male',
    address: patient?.address || '',
    bloodType: patient?.bloodType || 'O+',
    allergies: patient?.allergies || ''
  })
  const [formError, setFormError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')

    // Validate name - letters only
    const nameError = validateName(formData.name)
    if (nameError) {
      setFormError(nameError)
      toast.error(nameError)
      return
    }

    // Validate email
    const emailError = validateEmail(formData.email)
    if (emailError) {
      setFormError(emailError)
      toast.error(emailError)
      return
    }

    onSave(formData)
    toast.success(patient ? 'Patient updated successfully!' : 'Patient registered successfully!')
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            {patient ? 'Edit Patient' : 'Register New Patient'}
          </h3>
          {formError && (
            <div className="mt-3 bg-red-50 border border-red-200 text-red-800 px-4 py-2 rounded-lg text-sm">
              {formError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
                    setFormData({...formData, name: val})
                  }}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${formData.name && validateName(formData.name) ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                />
                {formData.name && validateName(formData.name) && (
                  <p className="text-xs text-red-500 mt-1">{validateName(formData.name)}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${formData.email && validateEmail(formData.email) ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                />
                {formData.email && validateEmail(formData.email) && (
                  <p className="text-xs text-red-500 mt-1">{validateEmail(formData.email)}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                <input
                  type="date"
                  required
                  value={formData.dob}
                  onChange={(e) => setFormData({...formData, dob: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Gender</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Blood Type</label>
                <select
                  value={formData.bloodType}
                  onChange={(e) => setFormData({...formData, bloodType: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Allergies</label>
              <textarea
                value={formData.allergies}
                onChange={(e) => setFormData({...formData, allergies: e.target.value})}
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter known allergies or 'None'"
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
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                {patient ? 'Update' : 'Register'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PatientRegistration
