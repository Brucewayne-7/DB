import React, { useState, useEffect } from 'react'
import { attendanceAPI } from './api'
import { Users, CheckCircle, Clock } from 'lucide-react'

export default function Dashboard() {
  const [reports, setReports] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadReports()
  }, [])

  const loadReports = async () => {
    try {
      setLoading(true)
      const res = await attendanceAPI.getReports()
      setReports(res.data)
    } catch (err) {
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-blue-900 to-purple-900 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8 flex items-center gap-2">
          <Users className="w-10 h-10" />
          Attendance Dashboard
        </h1>

        {reports && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="glass-dark card text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-80">Total Students</p>
                  <p className="text-3xl font-bold mt-2">{reports.total_students}</p>
                </div>
                <Users className="w-12 h-12 opacity-20" />
              </div>
            </div>

            <div className="glass-dark card text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-80">Attendance Rate</p>
                  <p className="text-3xl font-bold mt-2">{(reports.attendance_rate * 100).toFixed(1)}%</p>
                </div>
                <CheckCircle className="w-12 h-12 opacity-20" />
              </div>
            </div>

            <div className="glass-dark card text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-80">Avg Confidence</p>
                  <p className="text-3xl font-bold mt-2">
                    {reports.summary.length > 0 
                      ? (reports.summary.reduce((a, b) => a + b.avg_confidence, 0) / reports.summary.length * 100).toFixed(1)
                      : '0'}%
                  </p>
                </div>
                <Clock className="w-12 h-12 opacity-20" />
              </div>
            </div>
          </div>
        )}

        <div className="glass-dark card text-white">
          <h2 className="text-2xl font-bold mb-4">Student Attendance Summary</h2>
          {reports?.summary && reports.summary.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="border-b border-purple-400">
                  <th className="text-left p-2">Student ID</th>
                  <th className="text-left p-2">Present Days</th>
                  <th className="text-left p-2">Avg Confidence</th>
                </tr>
              </thead>
              <tbody>
                {reports.summary.map((item, i) => (
                  <tr key={i} className="border-b border-slate-700 hover:bg-slate-700 transition">
                    <td className="p-2">{item.student_id}</td>
                    <td className="p-2"><span className="badge badge-success">{item.present_days}</span></td>
                    <td className="p-2">{(item.avg_confidence * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-center py-8 opacity-60">No attendance records yet</p>
          )}
        </div>

        {loading && <p className="text-center text-white mt-4">Loading...</p>}
      </div>
    </div>
  )
}
