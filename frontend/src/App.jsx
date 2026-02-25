import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import RegisterFace from "./pages/RegisterFace";
import AttendanceLog from "./pages/AttendanceLog";
import Analytics from "./pages/Analytics";
import PrivateRoute from "./pages/PrivateRoute";

function App() {
  return (
    <Router>
      <Routes>

        {/* Public */}
        <Route path="/" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        {/* Protected */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/register-face"
          element={
            <PrivateRoute>
              <RegisterFace />
            </PrivateRoute>
          }
        />

        <Route
          path="/attendance-log"
          element={
            <PrivateRoute>
              <AttendanceLog />
            </PrivateRoute>
          }
        />

        <Route
          path="/analytics"
          element={
            <PrivateRoute>
              <Analytics />
            </PrivateRoute>
          }
        />

      </Routes>
    </Router>
  );
}

export default App;
