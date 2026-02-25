import React, { useState, useEffect } from 'react'
import { Clock, CheckCircle, XCircle, Download } from 'lucide-react'
import { attendanceAPI } from '../api'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function AttendanceLog() {
  const navigate = useNavigate()

  const [logs, setLogs] = useState([])
  const [studentId, setStudentId] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(false)

  // 🔐 Protect page
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      navigate("/")
    } else {
      fetchLogs(token)
    }
  }, [navigate])

  // 📡 Fetch attendance logs from backend
  const fetchLogs = async (token) => {
    try {
      setLoading(true)
      const res = await attendanceAPI.getAttendanceLogs(token)
      setLogs(res.data || [])
    } catch (err) {
      toast.error("Failed to load attendance logs")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    const csv = ['Date,Time,Status,Confidence']
      .concat(logs.map(l => `${l.date},${l.time},${l.status},${l.confidence}`))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'attendance.csv'
    a.click()
  }

  const filteredLogs =
    filter === 'all' ? logs : logs.filter(l => l.status === filter)

  return (
    <div className="p-8 bg-gradient-to-br from-slate-900 via-blue-900/5 to-purple-900/5 min-h-screen">
      <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
        <Clock className="w-10 h-10" />
        Attendance Log
      </h1>
      <p className="text-gray-400 mb-8">View and manage attendance records</p>

      <div className="glass-card p-6 border border-blue-400/20 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <div>
            <label className="block text-sm text-gray-300 mb-2">Student ID</label>
            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full bg-slate-800/50 border border-blue-400/20 rounded-lg px-4 py-2 text-white"
              placeholder="Enter student ID"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Filter</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full bg-slate-800/50 border border-blue-400/20 rounded-lg px-4 py-2 text-white"
            >
              <option value="all">All</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleExport}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>

        </div>
      </div>

      <div className="glass-card border border-blue-400/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800/50 border-b border-blue-400/20">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Time</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Confidence</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-blue-400/10">
              {loading ? (
                <tr>
                  <td colSpan="4" className="text-center py-6 text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-6 text-gray-400">
                    No attendance records found
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4 text-white">{log.date}</td>
                    <td className="px-6 py-4 text-gray-300">{log.time}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {log.status === 'Present' ? (
                          <CheckCircle className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-400" />
                        )}
                        <span className={log.status === 'Present'
                          ? 'text-emerald-400'
                          : 'text-red-400'}>
                          {log.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-300">
                      {log.confidence ? `${log.confidence}%` : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>
      </div>
    </div>
  )
}