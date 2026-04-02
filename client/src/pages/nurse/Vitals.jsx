import React, { useState, useEffect } from 'react'
import { HeartPulse, Search, Plus, User, Thermometer, Activity, Wind, Weight, Ruler, CheckCircle, AlertCircle } from 'lucide-react'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'

const Vitals = () => {
  const { user } = useAuth()
  const [patients, setPatients] = useState([])
  const [vitalRecords, setVitalRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [patientsRes, vitalsRes] = await Promise.all([
        api.get('/patients'),
        api.get('/vitals')
      ])

      if (patientsRes?.data) {
        const list = Array.isArray(patientsRes.data.patients) ? patientsRes.data.patients
          : Array.isArray(patientsRes.data) ? patientsRes.data : []
        setPatients(list)
      }

      if (vitalsRes?.data) {
        const vitalsList = Array.isArray(vitalsRes.data.vitalSigns) ? vitalsRes.data.vitalSigns
          : Array.isArray(vitalsRes.data) ? vitalsRes.data : []
        setVitalRecords(vitalsList)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRecordVitals = async (vitalsData) => {
    try {
      await api.post('/vitals', vitalsData)
      setSuccessMessage('Vital signs recorded successfully!')
      setTimeout(() => setSuccessMessage(''), 3000)
      setShowForm(false)
      setSelectedPatient(null)
      fetchData()
    } catch (err) {
      alert('Error recording vitals: ' + err.message)
    }
  }

  const filteredPatients = patients.filter(p =>
    (`${p.first_name || ''} ${p.last_name || ''}`.trim()).toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.mrn || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.student_id || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getLatestVitals = (patientId) => {
    return vitalRecords.find(v => {
      const pid = typeof v.patient_id === 'object' ? v.patient_id?._id : v.patient_id
      return pid === patientId || pid === parseInt(patientId)
    })
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-rose-200 border-t-rose-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Vital Signs</h1>
          <p className="text-sm text-gray-500">Record and view patient vital signs</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center px-4 py-2 bg-rose-600 text-white rounded-md hover:bg-rose-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Record Vitals
        </button>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Recent Vital Signs */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Vital Signs</h3>
        </div>
        {vitalRecords.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <HeartPulse className="h-12 w-12 mx-auto text-gray-300 mb-3" />
            <p>No vital signs recorded yet</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">BP</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Heart Rate</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Temp</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">O2 Sat</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Resp Rate</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {vitalRecords.slice(0, 20).map((vital) => (
                <tr key={vital._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-rose-100 flex items-center justify-center mr-3">
                        <User className="h-4 w-4 text-rose-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {`${vital.patient_id?.first_name || ''} ${vital.patient_id?.last_name || ''}`.trim() || (vital.patient_id?.user_id ? `${vital.patient_id.user_id.first_name || ''} ${vital.patient_id.user_id.last_name || ''}`.trim() : '') || 'Unknown'}
                        </div>
                        {vital.patient_id?.mrn && (
                          <div className="text-xs text-gray-500">{vital.patient_id.mrn}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vital.blood_pressure_systolic && vital.blood_pressure_diastolic
                      ? `${vital.blood_pressure_systolic}/${vital.blood_pressure_diastolic}`
                      : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vital.heart_rate ? `${vital.heart_rate} bpm` : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vital.temperature ? `${vital.temperature}°${vital.temperature_unit || 'F'}` : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vital.oxygen_saturation ? `${vital.oxygen_saturation}%` : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {vital.respiratory_rate ? `${vital.respiratory_rate}/min` : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {vital.recorded_at ? new Date(vital.recorded_at).toLocaleString() : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Patient List for Quick Vitals */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Patients</h3>
        </div>
        <div className="p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by Student ID, MRN, or patient name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredPatients.map((patient) => {
              const latestVitals = getLatestVitals(patient._id || patient.id)
              return (
                <div
                  key={patient._id || patient.id}
                  className="p-3 border border-gray-200 rounded-lg hover:border-rose-300 hover:bg-rose-50 cursor-pointer transition-all"
                  onClick={() => { setSelectedPatient(patient); setShowForm(true) }}
                >
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-rose-100 flex items-center justify-center">
                      <User className="h-5 w-5 text-rose-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {`${patient.first_name || ''} ${patient.last_name || ''}`.trim()}
                      </p>
                      <p className="text-xs text-gray-500">{patient.mrn || 'No MRN'}</p>
                    </div>
                    {latestVitals && (
                      <div className="text-xs text-gray-400">
                        <HeartPulse className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {showForm && (
        <VitalsForm
          patients={patients}
          preselectedPatient={selectedPatient}
          onClose={() => { setShowForm(false); setSelectedPatient(null) }}
          onSave={handleRecordVitals}
        />
      )}
    </div>
  )
}

const VitalsForm = ({ patients, preselectedPatient, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    patient_id: preselectedPatient?._id || preselectedPatient?.id || '',
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    heart_rate: '',
    temperature: '',
    temperature_unit: 'F',
    oxygen_saturation: '',
    respiratory_rate: '',
    weight: '',
    height: '',
    notes: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.patient_id) {
      alert('Please select a patient')
      return
    }
    const data = { ...formData }
    Object.keys(data).forEach(key => {
      if (key !== 'patient_id' && key !== 'temperature_unit' && key !== 'notes' && data[key] === '') {
        delete data[key]
      }
    })
    if (data.blood_pressure_systolic) data.blood_pressure_systolic = parseInt(data.blood_pressure_systolic)
    if (data.blood_pressure_diastolic) data.blood_pressure_diastolic = parseInt(data.blood_pressure_diastolic)
    if (data.heart_rate) data.heart_rate = parseInt(data.heart_rate)
    if (data.temperature) data.temperature = parseFloat(data.temperature)
    if (data.oxygen_saturation) data.oxygen_saturation = parseFloat(data.oxygen_saturation)
    if (data.respiratory_rate) data.respiratory_rate = parseInt(data.respiratory_rate)
    if (data.weight) data.weight = parseFloat(data.weight)
    if (data.height) data.height = parseFloat(data.height)
    onSave(data)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Record Vital Signs</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Patient *</label>
            <select
              required
              value={formData.patient_id}
              onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500"
              disabled={!!preselectedPatient}
            >
              <option value="">Select Patient</option>
              {patients.map(p => (
                <option key={p._id || p.id} value={p._id || p.id}>
                  {`${p.first_name || ''} ${p.last_name || ''}`.trim()} {p.mrn ? `(${p.mrn})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 flex items-center gap-1">
                <Activity className="h-4 w-4" /> Blood Pressure (Systolic)
              </label>
              <input type="number" min="40" max="300"
                value={formData.blood_pressure_systolic}
                onChange={(e) => setFormData({ ...formData, blood_pressure_systolic: e.target.value })}
                placeholder="120"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Blood Pressure (Diastolic)</label>
              <input type="number" min="20" max="200"
                value={formData.blood_pressure_diastolic}
                onChange={(e) => setFormData({ ...formData, blood_pressure_diastolic: e.target.value })}
                placeholder="80"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 flex items-center gap-1">
                <HeartPulse className="h-4 w-4" /> Heart Rate (bpm)
              </label>
              <input type="number" min="20" max="300"
                value={formData.heart_rate}
                onChange={(e) => setFormData({ ...formData, heart_rate: e.target.value })}
                placeholder="72"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 flex items-center gap-1">
                <Thermometer className="h-4 w-4" /> Temperature
              </label>
              <div className="flex gap-2">
                <input type="number" step="0.1" min="90" max="115"
                  value={formData.temperature}
                  onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                  placeholder="98.6"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500" />
                <select
                  value={formData.temperature_unit}
                  onChange={(e) => setFormData({ ...formData, temperature_unit: e.target.value })}
                  className="mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500"
                >
                  <option value="F">°F</option>
                  <option value="C">°C</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 flex items-center gap-1">
                <Wind className="h-4 w-4" /> Oxygen Saturation (%)
              </label>
              <input type="number" step="0.1" min="0" max="100"
                value={formData.oxygen_saturation}
                onChange={(e) => setFormData({ ...formData, oxygen_saturation: e.target.value })}
                placeholder="98"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Respiratory Rate (/min)</label>
              <input type="number" min="5" max="60"
                value={formData.respiratory_rate}
                onChange={(e) => setFormData({ ...formData, respiratory_rate: e.target.value })}
                placeholder="16"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 flex items-center gap-1">
                <Weight className="h-4 w-4" /> Weight (kg)
              </label>
              <input type="number" step="0.1" min="0.5" max="500"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                placeholder="70"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 flex items-center gap-1">
                <Ruler className="h-4 w-4" /> Height (cm)
              </label>
              <input type="number" step="0.1" min="10" max="300"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                placeholder="170"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-rose-500 focus:border-rose-500"
              placeholder="Additional observations"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
              Cancel
            </button>
            <button type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-rose-600 rounded-md hover:bg-rose-700">
              Record Vitals
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Vitals