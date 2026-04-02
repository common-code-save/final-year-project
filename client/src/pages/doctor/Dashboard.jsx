import React from 'react'
import logo from '../../assets/logo.png'

import { Users, Calendar, FileText, Clock } from 'lucide-react'

const DoctorDashboard = () => {
  const stats = [
    {
      title: 'Total Patients',
      value: '156',
      icon: Users,
      color: 'bg-blue-500',
      change: '+5 this week'
    },
    {
      title: "Today's Appointments",
      value: '8',
      icon: Calendar,
      color: 'bg-green-500',
      change: '3 completed'
    },
    {
      title: 'Pending Reports',
      value: '12',
      icon: FileText,
      color: 'bg-purple-500',
      change: '2 urgent'
    },
    {
      title: 'Available Hours',
      value: '4.5',
      icon: Clock,
      color: 'bg-orange-500',
      change: 'until 6 PM'
    }
  ]

  const todayAppointments = [
    { id: 1, patient: 'John Doe', time: '9:00 AM', status: 'completed' },
    { id: 2, patient: 'Jane Smith', time: '10:00 AM', status: 'in-progress' },
    { id: 3, patient: 'Bob Johnson', time: '11:00 AM', status: 'scheduled' },
    { id: 4, patient: 'Alice Brown', time: '2:00 PM', status: 'scheduled' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <img src={logo} alt="Logo" className="h-12 w-12 rounded-lg" />
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Doctor Dashboard</h1>
          <p className="mt-1 text-sm text-gray-600">
            Welcome back, Dr. Smith. Here's your overview for today.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`${stat.color} rounded-md p-3`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.title}
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {stat.value}
                      </div>
                    </dd>
                    <div className="text-xs text-gray-500 mt-1">
                      {stat.change}
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Today's Appointments */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Today's Appointments
          </h3>
          <div className="mt-5">
            <div className="flow-root">
              <ul className="-my-5 divide-y divide-gray-200">
                {todayAppointments.map((appointment) => (
                  <li key={appointment.id} className="py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                            <span className="text-xs font-medium text-gray-700">P</span>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {appointment.patient}
                          </p>
                          <p className="text-sm text-gray-500">
                            {appointment.time}
                          </p>
                        </div>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        appointment.status === 'completed' ? 'bg-green-100 text-green-800' :
                        appointment.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {appointment.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DoctorDashboard
