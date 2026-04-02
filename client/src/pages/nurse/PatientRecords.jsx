import React, { useState } from 'react'
import { HeartPulse, Thermometer, Activity, User, Search, Save, Clock } from 'lucide-react'

const NurseVitals = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [vitalsData, setVitalsData] = useState({
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    heartRate: '',
    temperature: '',
    respiratoryRate: '',
    oxygenSaturation: '',
    weight: '',
    height: '',
    painLevel: '0',
    notes: ''
  })

  const patients = [
    { id: 1, name: 'John Doe', mrn: 'MRN001', age: 45, room: '101-A', lastVitals: '2024-01-15 08:00 AM', status: 'pending' },
    { id: 2, name: 'Jane Smith', mrn: 'MRN002', age: 32, room: '102-B', lastVitals: '2024-01-15 08:15 AM', status: 'recorded' },
    { id: 3, name: 'Bob Johnson', mrn: 'MRN003', age: 58, room: '103-A', lastVitals: '2024-01-15 08:30 AM', status: 'pending' },
    { id: 4, name: 'Alice Brown', mrn: 'MRN004', age: 28, room: '104-C', lastVitals: '2024-01-15 09:00 AM', status: 'recorded' },
    { id: 5, name: 'Charlie Wilson', mrn: 'MRN005', age: 65, room: '105-A', lastVitals: null, status: 'pending' },
  ]

  const recentVitals = [
    { id: 1, patient: 'John Doe', mrn: 'MRN001', time: '08:00 AM', bp: '120/80', hr: '72', temp: '98.6°F', status: 'normal' },
    { id: 2, patient: 'Jane Smith', mrn: 'MRN002', time: '08:15 AM', bp: '135/90', hr: '88', temp: '99.2°F', status: 'elevated' },
    { id: 3, patient: 'Bob Johnson', mrn: 'MRN003', time: '08:30 AM', bp: '150/95', hr: '95', temp: '100.4°F', status: 'critical' },
  ]

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.mrn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.room.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSaveVitals = () => {
    alert('Vitals saved successfully!')
    setSelectedPatient(null)
    setVitalsData({
      bloodPressureSystolic: '',
      bloodPressureDiastolic: '',
      heartRate: '',
      temperature: '',
      respiratoryRate: '',
      oxygenSaturation: '',
      weight: '',
      height: '',
      painLevel: '0',
      notes: ''
    })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'normal': return 'bg-green-100 text-green-800'
      case 'elevated': return 'bg-yellow-100 text-yellow-800'
      case 'critical': return 'bg-red-100 text-red-800'
      case 'recorded': return 'bg-blue-100 text-blue-800'
      case 'pending': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Vitals & Intake</h1>
          <p className="text-sm text-gray-500">Record patient vital signs</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search patients by name, MRN, or room..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-rose-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Patient List */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Patients - Vitals Due</h3>
          </div>
          <div className="p-4 space-y-2">
            {filteredPatients.map((patient) => (
              <div
                key={patient.id}
                onClick={() => setSelectedPatient(patient)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedPatient?.id === patient.id
                    ? 'border-rose-500 bg-rose-50'
                    : 'border-gray-200 hover:border-rose-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-rose-100 flex items-center justify-center">
                      <User className="h-5 w-5 text-rose-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{patient.name}</p>
                      <p className="text-sm text-gray-500">{patient.mrn} • Room {patient.room} • Age {patient.age}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(patient.status)}`}>
                    {patient.status}
                  </span>
                </div>
                {patient.lastVitals && (
                  <p className="text-xs text-gray-400 mt-1 ml-13">Last vitals: {patient.lastVitals}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Vitals Form */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              {selectedPatient ? `Record Vitals - ${selectedPatient.name}` : 'Select a Patient'}
            </h3>
          </div>
          <div className="p-6">
            {selectedPatient ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Systolic BP (mmHg)</label>
                    <input
                      type="number"
                      value={vitalsData.bloodPressureSystolic}
                      onChange={(e) => setVitalsData({...vitalsData, bloodPressureSystolic: e.target.value})}
                      placeholder="120"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-rose-500 focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Diastolic BP (mmHg)</label>
                    <input
                      type="number"
                      value={vitalsData.bloodPressureDiastolic}
                      onChange={(e) => setVitalsData({...vitalsData, bloodPressureDiastolic: e.target.value})}
                      placeholder="80"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-rose-500 focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Heart Rate (bpm)</label>
                    <input
                      type="number"
                      value={vitalsData.heartRate}
                      onChange={(e) => setVitalsData({...vitalsData, heartRate: e.target.value})}
                      placeholder="72"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-rose-500 focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Temperature (°F)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={vitalsData.temperature}
                      onChange={(e) => setVitalsData({...vitalsData, temperature: e.target.value})}
                      placeholder="98.6"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-rose-500 focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Respiratory Rate</label>
                    <input
                      type="number"
                      value={vitalsData.respiratoryRate}
                      onChange={(e) => setVitalsData({...vitalsData, respiratoryRate: e.target.value})}
                      placeholder="16"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-rose-500 focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">O₂ Saturation (%)</label>
                    <input
                      type="number"
                      value={vitalsData.oxygenSaturation}
                      onChange={(e) => setVitalsData({...vitalsData, oxygenSaturation: e.target.value})}
                      placeholder="98"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-rose-500 focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={vitalsData.weight}
                      onChange={(e) => setVitalsData({...vitalsData, weight: e.target.value})}
                      placeholder="70"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-rose-500 focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Height (cm)</label>
                    <input
                      type="number"
                      value={vitalsData.height}
                      onChange={(e) => setVitalsData({...vitalsData, height: e.target.value})}
                      placeholder="170"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-rose-500 focus:border-rose-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pain Level (0-10)</label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={vitalsData.painLevel}
                    onChange={(e) => setVitalsData({...vitalsData, painLevel: e.target.value})}
                    className="mt-1 block w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>No Pain</span>
                    <span className="font-medium text-rose-600">{vitalsData.painLevel}/10</span>
                    <span>Severe</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Notes</label>
                  <textarea
                    value={vitalsData.notes}
                    onChange={(e) => setVitalsData({...vitalsData, notes: e.target.value})}
                    rows={2}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-rose-500 focus:border-rose-500"
                    placeholder="Additional observations..."
                  />
                </div>
                <button
                  onClick={handleSaveVitals}
                  className="w-full flex items-center justify-center px-4 py-2 bg-rose-600 text-white rounded-md hover:bg-rose-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Vitals
                </button>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <HeartPulse className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                <p>Select a patient to record vitals</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Vitals */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recently Recorded Vitals</h3>
        </div>
        <div className="p-6">
          <div className="space-y-3">
            {recentVitals.map((vital) => (
              <div key={vital.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900">{vital.patient} <span className="text-sm text-gray-500">({vital.mrn})</span></p>
                    <p className="text-sm text-gray-500">{vital.time} - BP: {vital.bp}, HR: {vital.hr}, Temp: {vital.temp}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(vital.status)}`}>
                  {vital.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default NurseVitals
