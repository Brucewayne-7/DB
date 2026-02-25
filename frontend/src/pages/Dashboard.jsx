import React, { useState } from 'react'
import { useNavigate } from "react-router-dom"
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { Users, CheckCircle, TrendingUp } from 'lucide-react'

const mockAttendanceData = [
  { date: 'Mon', attended: 45, absent: 5 },
  { date: 'Tue', attended: 48, absent: 2 },
  { date: 'Wed', attended: 42, absent: 8 },
  { date: 'Thu', attended: 50, absent: 0 },
  { date: 'Fri', attended: 46, absent: 4 }
]

const mockStats = [
  { label: 'Total Students', value: 150, icon: Users },
  { label: 'Today Present', value: 142, icon: CheckCircle },
  { label: 'Recognition Rate', value: '98.5%', icon: TrendingUp }
]

export default function Dashboard() {
  const navigate = useNavigate()
  const [stats] = useState(mockStats)
  const [attendance] = useState(mockAttendanceData)

  const handleLogout = () => {
    localStorage.removeItem("token")
    navigate("/login")
  }

  return (
    <div className="p-8 bg-gradient-to-br from-slate-900 via-blue-900/5 to-purple-900/5 min-h-screen text-white">

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <Users className="w-10 h-10" />
          Face Attendance Dashboard
        </h1>

        <button
          onClick={handleLogout}
          className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
        >
          Logout
        </button>
      </div>

      <p className="text-gray-400 mb-6">
        Real-time AI-powered attendance tracking
      </p>

      {/* Navigation Buttons */}
      <div className="flex gap-4 mb-10">
        <button
          onClick={() => navigate("/register-face")}
          className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700"
        >
          Register Face
        </button>

        <button
          onClick={() => navigate("/attendance-log")}
          className="bg-green-600 px-4 py-2 rounded hover:bg-green-700"
        >
          Attendance Log
        </button>

        <button
          onClick={() => navigate("/analytics")}
          className="bg-purple-600 px-4 py-2 rounded hover:bg-purple-700"
        >
          Analytics
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {stats.map((stat, idx) => (
          <div key={idx} className="p-6 bg-slate-800 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold mt-2">{stat.value}</p>
              </div>
              <stat.icon className="w-12 h-12 text-blue-400" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Weekly Attendance */}
        <div className="p-6 bg-slate-800 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-4">Weekly Attendance</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={attendance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip />
              <Legend />
              <Bar dataKey="attended" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              <Bar dataKey="absent" fill="#ef4444" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recognition Accuracy */}
        <div className="p-6 bg-slate-800 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-4">Recognition Accuracy</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={[
              { time: '9:00', accuracy: 97 },
              { time: '10:00', accuracy: 98 },
              { time: '11:00', accuracy: 98.5 },
              { time: '12:00', accuracy: 98.2 },
              { time: '1:00', accuracy: 98.8 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="time" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" domain={[95, 100]} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="accuracy"
                stroke="#8b5cf6"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  )
}
