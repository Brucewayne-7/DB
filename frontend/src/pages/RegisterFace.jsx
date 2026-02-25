import React, { useState } from 'react'
import { Camera, Upload, CheckCircle } from 'lucide-react'
import { attendanceAPI } from '../api'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

export default function RegisterFace() {
  const navigate = useNavigate()

  const [studentId, setStudentId] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)

  // 🔐 Protect page manually (extra safety)
  React.useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      navigate("/") // redirect to login
    }
  }, [navigate])

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImage(file)
      const reader = new FileReader()
      reader.onloadend = () => setPreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!studentId || !name || !email || !image) {
      toast.error('Please fill all fields and select an image')
      return
    }

    try {
      setLoading(true)

      const token = localStorage.getItem("token")

      await attendanceAPI.registerFace(studentId, name, email, image, token)

      toast.success('Face registered successfully!')

      setStudentId('')
      setName('')
      setEmail('')
      setImage(null)
      setPreview(null)

    } catch (err) {
      toast.error('Failed to register face. Try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 bg-gradient-to-br from-slate-900 via-blue-900/5 to-purple-900/5 min-h-screen">
      <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
        <Camera className="w-10 h-10" />
        Register New Face
      </h1>
      <p className="text-gray-400 mb-8">Enroll a student for face recognition</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl">
        <div className="glass-card p-8 border border-blue-400/20">
          <form onSubmit={handleSubmit} className="space-y-6">

            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full bg-slate-800/50 border border-blue-400/20 rounded-lg px-4 py-2 text-white"
              placeholder="Student ID"
            />

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800/50 border border-blue-400/20 rounded-lg px-4 py-2 text-white"
              placeholder="Full Name"
            />

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-800/50 border border-blue-400/20 rounded-lg px-4 py-2 text-white"
              placeholder="Email"
            />

            <label className="w-full flex flex-col items-center justify-center border-2 border-dashed border-blue-400/30 rounded-lg p-6 cursor-pointer">
              <Upload className="w-8 h-8 text-blue-400 mb-2" />
              <p className="text-sm text-gray-300">Click to upload</p>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-2 rounded-lg"
            >
              {loading ? 'Registering...' : 'Register Face'}
            </button>

          </form>
        </div>

        <div className="glass-card p-8 border border-blue-400/20">
          {preview ? (
            <img src={preview} alt="Preview" className="w-full rounded-lg" />
          ) : (
            <div className="w-full h-64 bg-slate-800/50 rounded-lg flex items-center justify-center">
              <Camera className="w-16 h-16 text-blue-400/30" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
