import React, { useState, useEffect } from 'react'
import { UserPlus, Search, Edit, CheckCircle, Phone, MapPin, Stethoscope } from 'lucide-react'
import { api } from '../../services/api'
import { validateEmail, validatePassword, getPasswordStrength, validateName } from '../../utils/helpers'
import toast from 'react-hot-toast'

const campuses = ['Tewodros', 'Maraki', 'Fasil', 'GC', 'Tseda']

const departments = [
  'Computer Science',
  'Information Technology',
  'Software Engineering',
  'Electrical Engineering',
  'Civil Engineering',
  'Mechanical Engineering',
  'Medicine',
  'Nursing',
  'Pharmacy',
  'Public Health',
  'Law',
  'Economics',
  'Management',
  'Accounting',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English Language',
  'Amharic Language',
  'History',
  'Geography',
  'Sociology',
  'Psychology',
  'Other'
]

const defaultForm = {
  first_name: '', last_name: '', age: '', gender: 'male', campus: '', department: '',
  dorm_no: '', block_no: '', phone: '', email: '', student_id: '',
  username: '', password: '', doctor_id: ''
}

const RegisterPatient = () => {
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editPatient, setEditPatient] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [newPatient, setNewPatient] = useState({ ...defaultForm })

  useEffect(() => { fetchPatients(); fetchDoctors() }, [])

  const fetchPatients = async () => {
    try {
      setLoading(true)
      const result = await api.get('/reception/patients', { params: { search: searchTerm } })
      if (result?.data?.patients) setPatients(result.data.patients)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const fetchDoctors = async () => {
    try {
      const result = await api.get('/reception/doctors')
      if (result?.data?.doctors) setDoctors(result.data.doctors)
    } catch (err) { console.error('Failed to fetch doctors:', err) }
  }

  useEffect(() => {
    const delay = setTimeout(fetchPatients, 300)
    return () => clearTimeout(delay)
  }, [searchTerm])

  const handleRegister = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    // Validate first name - letters only
    const firstNameError = validateName(newPatient.first_name)
    if (firstNameError) {
      setErrorMessage(firstNameError)
      toast.error(firstNameError)
      return
    }

    // Validate last name - letters only
    const lastNameError = validateName(newPatient.last_name)
    if (lastNameError) {
      setErrorMessage(lastNameError)
      toast.error(lastNameError)
      return
    }

    // Validate Student ID format
    if (!newPatient.student_id.startsWith('GUR/')) {
      const msg = 'Student ID must follow the format GUR/...'
      setErrorMessage(msg)
      toast.error(msg)
      return
    }

    // Validate email
    const emailError = validateEmail(newPatient.email)
    if (emailError) {
      setErrorMessage(emailError)
      toast.error(emailError)
      return
    }

    // Validate password (only for new registration)
    if (!editPatient) {
      const passwordValidation = validatePassword(newPatient.password)
      if (!passwordValidation.valid) {
        const msg = passwordValidation.errors.join('. ')
        setErrorMessage(msg)
        toast.error(msg)
        return
      }
    }

    try {
      const data = editPatient
        ? await api.put(`/reception/patients/${editPatient._id}`, newPatient)
        : await api.post('/reception/patients', newPatient)

      const hasDoctor = !editPatient && newPatient.doctor_id;
      const successMsg = editPatient
        ? 'Student updated successfully!'
        : `Student registered! MRN: ${data?.data?.patient?.mrn || 'Generated'}${hasDoctor ? ' - Doctor assigned, notifications sent.' : ''}`
      setSuccessMessage(successMsg)
      toast.success(successMsg)
      setTimeout(() => setSuccessMessage(''), 4000)
      setShowModal(false)
      setEditPatient(null)
      setNewPatient({ ...defaultForm })
      fetchPatients()
    } catch (err) {
      const msg = err.message || 'An error occurred'
      setErrorMessage(msg)
      toast.error(msg)
      // Modal stays open, form data is preserved so user can fix and resubmit
    }
  }

  const handleEdit = (patient) => {
    setEditPatient(patient)
    setNewPatient({
      first_name: patient.first_name || '',
      last_name: patient.last_name || '',
      age: patient.age || '',
      gender: patient.gender || 'male',
      campus: patient.campus || '',
      department: patient.department || '',
      dorm_no: patient.dorm_no || '',
      block_no: patient.block_no || '',
      phone: patient.phone || '',
      email: patient.email || '',
      student_id: patient.student_id || '',
      username: '',
      password: ''
    })
    setShowModal(true)
  }

  const openNewRegistration = () => {
    setEditPatient(null)
    setNewPatient({ ...defaultForm })
    setErrorMessage('')
    setShowModal(true)
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin mx-auto mb-4"></div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Student Registration</h1>
        <button onClick={openNewRegistration}
          className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">
          <UserPlus className="h-4 w-4 mr-2" /> Register New Student
        </button>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" /> <span className="font-medium">{successMessage}</span>
        </div>
      )}

      <div className="bg-white p-4 rounded-lg shadow">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input type="text" placeholder="Search by Student ID, MRN, name, or phone..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500" />
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">MRN</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Campus</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gender</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {patients.map((p) => (
              <tr key={p._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-teal-600">{p.mrn}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-blue-600">{p.student_id || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{p.first_name} {p.last_name}</div>
                  {p.department && <div className="text-xs text-gray-400">{p.department}</div>}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.campus || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 flex items-center gap-1"><Phone className="h-3 w-3" /> {p.phone || 'N/A'}</div>
                  {p.dorm_no && <div className="text-xs text-gray-400 flex items-center gap-1"><MapPin className="h-3 w-3" /> Dorm {p.dorm_no}, Block {p.block_no || '-'}</div>}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{p.gender}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button onClick={() => handleEdit(p)} className="text-teal-600 hover:text-teal-900"><Edit className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
            {patients.length === 0 && (
              <tr><td colSpan="7" className="px-6 py-16 text-center text-gray-500">No students found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-8 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <h3 className="text-lg font-medium text-gray-900 mb-4">{editPatient ? 'Edit Student' : 'Register New Student'}</h3>

            {errorMessage && (
              <div className="bg-red-50 border-2 border-red-300 text-red-800 px-4 py-3 rounded-lg mb-4 text-sm flex items-center gap-2 shadow-md">
                <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                <span className="font-medium">{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                  <input required value={newPatient.first_name} onChange={(e) => {
                    const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
                    const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                    setNewPatient({ ...newPatient, first_name: capitalized });
                  }}
                    className={`w-full px-3 py-2 border rounded-md focus:ring-teal-500 ${newPatient.first_name && validateName(newPatient.first_name) ? 'border-red-300 bg-red-50' : 'border-gray-300'}`} />
                  {newPatient.first_name && validateName(newPatient.first_name) && (
                    <p className="text-xs text-red-500 mt-1">{validateName(newPatient.first_name)}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                  <input required value={newPatient.last_name} onChange={(e) => {
                    const val = e.target.value.replace(/[^A-Za-z\s]/g, '');
                    const capitalized = val.charAt(0).toUpperCase() + val.slice(1);
                    setNewPatient({ ...newPatient, last_name: capitalized });
                  }}
                    className={`w-full px-3 py-2 border rounded-md focus:ring-teal-500 ${newPatient.last_name && validateName(newPatient.last_name) ? 'border-red-300 bg-red-50' : 'border-gray-300'}`} />
                  {newPatient.last_name && validateName(newPatient.last_name) && (
                    <p className="text-xs text-red-500 mt-1">{validateName(newPatient.last_name)}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                  <input type="number" min="1" max="150" value={newPatient.age} onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                  <select required value={newPatient.gender} onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500">
                    <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Campus</label>
                  <select value={newPatient.campus} onChange={(e) => setNewPatient({ ...newPatient, campus: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500">
                    <option value="">Select Campus</option>
                    {campuses.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <select value={newPatient.department} onChange={(e) => setNewPatient({ ...newPatient, department: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500">
                    <option value="">Select Department</option>
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dorm No</label>
                  <input value={newPatient.dorm_no} onChange={(e) => setNewPatient({ ...newPatient, dorm_no: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Block No</label>
                  <input value={newPatient.block_no} onChange={(e) => setNewPatient({ ...newPatient, block_no: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <input required value={newPatient.phone} onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={newPatient.email} onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-md focus:ring-teal-500 ${newPatient.email && validateEmail(newPatient.email) ? 'border-red-300 bg-red-50' : 'border-gray-300'}`} />
                  {newPatient.email && validateEmail(newPatient.email) && (
                    <p className="text-xs text-red-500 mt-1">{validateEmail(newPatient.email)}</p>
                  )}
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Student ID * (format: GUR/...)</label>
                  <input required value={newPatient.student_id} onChange={(e) => setNewPatient({ ...newPatient, student_id: e.target.value })}
                    placeholder="e.g., GUR/1234/15"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
                </div>

                {!editPatient && (
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                      <Stethoscope className="h-4 w-4" /> Assign Doctor
                    </label>
                    <select value={newPatient.doctor_id} onChange={(e) => setNewPatient({ ...newPatient, doctor_id: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500">
                      <option value="">-- Select Doctor (Optional) --</option>
                      {doctors.map(d => (
                        <option key={d._id} value={d._id}>
                          {d.name} {d.specialization ? `(${d.specialization})` : ''}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">Assigning a doctor will create an appointment and notify both the doctor and nurse.</p>
                  </div>
                )}

                {!editPatient && (
                  <>
                    <div className="col-span-2 border-t pt-4 mt-2">
                      <p className="text-sm font-medium text-gray-500 mb-2">Account Credentials</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
                      <input required value={newPatient.username} onChange={(e) => setNewPatient({ ...newPatient, username: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-teal-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                      <input type="password" required value={newPatient.password} onChange={(e) => setNewPatient({ ...newPatient, password: e.target.value })}
                        className={`w-full px-3 py-2 border rounded-md focus:ring-teal-500 ${newPatient.password && !validatePassword(newPatient.password).valid ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                        placeholder="Min 8 chars, upper, lower, number, special" />
                      {newPatient.password && (
                        <div className="mt-1">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full transition-all ${getPasswordStrength(newPatient.password).color}`} style={{ width: getPasswordStrength(newPatient.password).width }} />
                            </div>
                            <span className={`text-xs font-medium ${getPasswordStrength(newPatient.password).color.replace('bg-', 'text-')}`}>
                              {getPasswordStrength(newPatient.password).label}
                            </span>
                          </div>
                          {validatePassword(newPatient.password).errors.length > 0 && (
                            <ul className="text-xs text-red-500 mt-1 space-y-0.5">
                              {validatePassword(newPatient.password).errors.map((err, i) => <li key={i}>- {err}</li>)}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={() => { setShowModal(false); setEditPatient(null); setErrorMessage('') }}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm text-white bg-teal-600 rounded-md hover:bg-teal-700">
                  {editPatient ? 'Update Student' : 'Register Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default RegisterPatient
