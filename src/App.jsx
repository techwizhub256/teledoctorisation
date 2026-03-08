import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuth } from './context/AuthContext'
import LandingPage from './pages/LandingPage'
import PatientApp from './pages/PatientApp'
import DoctorApp from './pages/DoctorApp'
import ConsultRoom from './pages/ConsultRoom'

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#010812' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 48, height: 48, border: '3px solid rgba(26,111,232,0.2)', borderTopColor: '#1a6fe8', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
        <p style={{ color: '#64748b', fontFamily: 'Sora, sans-serif', fontSize: '0.85rem' }}>Loading TeleDoctor...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
  if (!user) return <Navigate to="/" replace />
  if (role && user.role !== role) return <Navigate to={user.role === 'doctor' ? '/doctor' : '/patient'} replace />
  return children
}

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#01050f',
            color: '#e2e8f0',
            border: '1px solid rgba(255,255,255,0.1)',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '0.875rem',
            borderRadius: '10px',
          },
          success: {
            iconTheme: { primary: '#34d399', secondary: '#01050f' }
          },
          error: {
            iconTheme: { primary: '#f87171', secondary: '#01050f' }
          }
        }}
      />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/patient" element={
          <ProtectedRoute role="patient"><PatientApp /></ProtectedRoute>
        } />
        <Route path="/doctor" element={
          <ProtectedRoute role="doctor"><DoctorApp /></ProtectedRoute>
        } />
        <Route path="/consult" element={
          <ProtectedRoute><ConsultRoom /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
