import { Navigate, Route, Routes } from 'react-router-dom'

import AppShell from './components/AppShell'
import LoadingScreen from './components/LoadingScreen'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import AdminDashboard from './pages/AdminDashboard'
import AwarenessPage from './pages/AwarenessPage'
import CampaignBuilder from './pages/CampaignBuilder'
import FakeLoginPage from './pages/FakeLoginPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import RiskReportPage from './pages/RiskReportPage'
import UserInbox from './pages/UserInbox'

function HomeRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingScreen />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Navigate to={user.role === 'admin' ? '/admin' : '/inbox'} replace />
}

function AdminLayout({ children }) {
  return (
    <ProtectedRoute role="admin">
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  )
}

function UserLayout({ children }) {
  return (
    <ProtectedRoute role="user">
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
      <Route path="/admin/campaigns" element={<AdminLayout><CampaignBuilder /></AdminLayout>} />
      <Route path="/inbox" element={<UserLayout><UserInbox /></UserLayout>} />
      <Route path="/risk" element={<UserLayout><RiskReportPage /></UserLayout>} />
      <Route path="/phish/:token" element={<FakeLoginPage />} />
      <Route path="/awareness/:token" element={<AwarenessPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
