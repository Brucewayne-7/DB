import axios from 'axios'

const API_BASE = 'http://localhost:5001/api'

// 🔐 Helper function to attach token automatically
const authHeader = () => {
  const token = localStorage.getItem("token")
  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
}

export const attendanceAPI = {

  // ✅ Register Face (Protected)
  registerFace: (studentId, name, email, imageFile) => {
    const formData = new FormData()
    formData.append('student_id', studentId)
    formData.append('name', name)
    formData.append('email', email)
    formData.append('image', imageFile)

    return axios.post(
      `${API_BASE}/register-face`,
      formData,
      {
        ...authHeader(),
        headers: {
          ...authHeader().headers,
          "Content-Type": "multipart/form-data"
        }
      }
    )
  },

  // ✅ Mark Attendance (Protected)
  markAttendance: (imageFile) => {
    const formData = new FormData()
    formData.append('image', imageFile)

    return axios.post(
      `${API_BASE}/mark-attendance`,
      formData,
      {
        ...authHeader(),
        headers: {
          ...authHeader().headers,
          "Content-Type": "multipart/form-data"
        }
      }
    )
  },

  // ✅ Get Attendance Logs (Protected)
  getAttendanceLogs: () =>
    axios.get(`${API_BASE}/attendance-logs`, authHeader()),

  // ✅ Get Analytics Data (Protected)
  getAnalytics: () =>
    axios.get(`${API_BASE}/analytics`, authHeader()),

  // (Optional) If you still use old endpoints
  getAttendance: (studentId, days) =>
    axios.get(`${API_BASE}/attendance`, {
      params: { student_id: studentId, days },
      ...authHeader()
    }),

  getReports: () =>
    axios.get(`${API_BASE}/reports`, authHeader())
}
