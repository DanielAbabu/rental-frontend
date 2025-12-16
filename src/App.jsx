import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import LandlordDashboard from './pages/LandlordDashboard'
import LandlordProperties from './pages/landlord/Properties'
import LandlordContracts from './pages/landlord/Contracts'
import LandlordPayments from './pages/landlord/Payments'
// Maintenance removed
import LandlordLayout from './components/LandlordLayout'
import TenantDashboard from './pages/TenantDashboard'
import TenantLayout from './components/TenantLayout'
import TenantContracts from './pages/tenant/Contracts'
import TenantPayments from './pages/tenant/Payments'
import TenantListings from './pages/tenant/Listings'
// Maintenance removed
import AdminDashboard from './pages/AdminDashboard'
import AdminLayout from './components/AdminLayout'
import AdminUsers from './pages/admin/Users'
import AdminProperties from './pages/admin/Properties'
import AdminContracts from './pages/admin/Contracts'
import AdminPayments from './pages/admin/Payments'
import AdminMaintenance from './pages/admin/Maintenance'
import Layout from './components/Layout'
import { useState } from 'react'
import Profile from './pages/Profile'
import GoogleRole from './pages/GoogleRole'
import LandlordApplications from './pages/landlord/Applications'
import NotificationsPage from './pages/Notifications'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [role, setRole] = useState(localStorage.getItem('role') || '')

  const handleLogin = (data) => {
    localStorage.setItem('token', data.access)
    localStorage.setItem('role', data.user.role)
    setToken(data.access)
    setRole(data.user.role)
  }

  const handleLogout = () => {
    localStorage.clear()
    setToken('')
    setRole('')
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register onLogin={handleLogin} />} />
        <Route path="/google-role" element={<GoogleRole onLogin={handleLogin} />} />
        <Route path="/profile" element={<Profile />} />
        
        {token && role === 'admin' && (
          <>
            <Route path="/admin" element={<AdminLayout onLogout={handleLogout}><AdminDashboard /></AdminLayout>} />
            <Route path="/admin/users" element={<AdminLayout onLogout={handleLogout}><AdminUsers /></AdminLayout>} />
            <Route path="/admin/properties" element={<AdminLayout onLogout={handleLogout}><AdminProperties /></AdminLayout>} />
            <Route path="/admin/contracts" element={<AdminLayout onLogout={handleLogout}><AdminContracts /></AdminLayout>} />
            <Route path="/admin/payments" element={<AdminLayout onLogout={handleLogout}><AdminPayments /></AdminLayout>} />
            {/* Maintenance route removed */}
            <Route path="/" element={<Navigate to="/admin" />} />
          </>
        )}
        {token && role === 'landlord' && (
          <>
            <Route path="/" element={<LandlordLayout onLogout={handleLogout}><LandlordDashboard token={token} /></LandlordLayout>} />
            <Route path="/landlord/properties" element={<LandlordLayout onLogout={handleLogout}><LandlordProperties /></LandlordLayout>} />
            <Route path="/landlord/contracts" element={<LandlordLayout onLogout={handleLogout}><LandlordContracts /></LandlordLayout>} />
            <Route path="/landlord/applications" element={<LandlordLayout onLogout={handleLogout}><LandlordApplications /></LandlordLayout>} />
            <Route path="/landlord/payments" element={<LandlordLayout onLogout={handleLogout}><LandlordPayments /></LandlordLayout>} />
            <Route path="/notifications" element={<LandlordLayout onLogout={handleLogout}><NotificationsPage /></LandlordLayout>} />
            {/* Maintenance route removed */}
          </>
        )}
        {token && role === 'tenant' && (
          <>
            <Route path="/" element={<TenantLayout onLogout={handleLogout}><TenantDashboard token={token} /></TenantLayout>} />
            <Route path="/tenant/contracts" element={<TenantLayout onLogout={handleLogout}><TenantContracts /></TenantLayout>} />
            <Route path="/tenant/listings" element={<TenantLayout onLogout={handleLogout}><TenantListings /></TenantLayout>} />
            <Route path="/tenant/payments" element={<TenantLayout onLogout={handleLogout}><TenantPayments /></TenantLayout>} />
            <Route path="/notifications" element={<TenantLayout onLogout={handleLogout}><NotificationsPage /></TenantLayout>} />
            {/* Maintenance route removed */}
          </>
        )}
        
        <Route path="*" element={<Navigate to={token ? "/" : "/login"} />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App