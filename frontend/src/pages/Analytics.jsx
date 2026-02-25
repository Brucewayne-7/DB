import React, { useEffect, useState } from 'react'
import {
  PieChart, Pie, BarChart, Bar,
  LineChart, Line, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'
import { BarChart3, TrendingUp, Users } from 'lucide-react'
import { attendanceAPI } from '../api'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Analytics() {
  const navigate = useNavigate()

  const [stats, setStats] = useState([])
  const [monthlyData, setMonthlyData] = useState([])
  const [dailyData, setDailyData] = useState([])
  const [summary, setSummary] = useState({
    totalStudents: 0,
    avgAttendance: 0,
    recognitionAccuracy: 0
  })

  // 🔐 Protect page + fetch data
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      navigate("/")
    } else {
      fetchAnalytics(token)
    }
  }, [navigate])

  const fetchAnalytics = async (token) => {
    try {
      const res = await attendanceAPI.getAnalytics(token)

      // Expecting backend to send structured data
      setStats(res.data.todayStats || [])
      setMonthlyData(res.data.monthlyTrend || [])
      setDailyData(res.data.dailyPattern || [])
      setSummary(res.data.summary || {})
    } catch (err) {
      toast.error("Failed to load analytics")
      console.error(err)
    }
  }

  return (
    <div className="p-8 bg-gradient-to-br from-slate-900 via-blue-900/5 to-purple-900/5 min-h-screen">
      <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
        <BarChart3 className="w-10 h-10" />
        Attendance Analytics
      </h1>
      <p className="text-gray-400 mb-8">Comprehensive attendance insights and trends</p>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

        <div className="glass-card p-6 border border-blue-400/20">
          <div className="flex justify-between mb-4">
            <h3 className="text-gray-300 font-semibold">Total Students</h3>
            <Users className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-white">
            {summary.totalStudents}
          </p>
        </div>

        <div className="glass-card p-6 border border-blue-400/20">
          <div className="flex justify-between mb-4">
            <h3 className="text-gray-300 font-semibold">Avg Attendance</h3>
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-white">
            {summary.avgAttendance}%
          </p>
        </div>

        <div className="glass-card p-6 border border-blue-400/20">
          <div className="flex justify-between mb-4">
            <h3 className="text-gray-300 font-semibold">Recognition Acc.</h3>
            <TrendingUp className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-3xl font-bold text-white">
            {summary.recognitionAccuracy}%
          </p>
        </div>

      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

        {/* Pie Chart */}
        <div className="glass-card p-6 border border-blue-400/20">
          <h2 className="text-xl font-bold text-white mb-4">Today's Status</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={stats}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label
              >
                {stats.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Line Chart */}
        <div className="glass-card p-6 border border-blue-400/20">
          <h2 className="text-xl font-bold text-white mb-4">Monthly Trend</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip />
              <Line type="monotone" dataKey="rate" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Bar Chart */}
      <div className="glass-card p-6 border border-blue-400/20">
        <h2 className="text-xl font-bold text-white mb-4">Daily Pattern</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="day" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip />
            <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  )
}
