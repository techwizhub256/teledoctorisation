import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import HealthTipBanner from '../components/HealthTipBanner'
import AIMedBot from '../components/AIMedBot'
import BookingWizard from '../components/BookingWizard'
import FindDoctors from '../components/FindDoctors'
import FileManager from '../components/FileManager'
import ProfilePage from '../components/ProfilePage'
import { useNavigate } from 'react-router-dom'
import {
  Calendar, Video, Clock, CheckCircle, XCircle, Plus, X,
  Activity, Users, FileText, MessageSquare, ArrowRight, Heart,
  TrendingUp, AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'

const TAB_TITLES = {
  dashboard: 'Patient Dashboard',
  appointments: 'My Appointments',
  doctors: 'Find Doctors',
  medbot: 'AI MedBot',
  files: 'Medical Files',
  profile: 'My Profile',
}

export default function PatientApp() {
  const { user } = useAuth()
  const { appointments, cancelAppointment, doctors } = useApp()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showBooking, setShowBooking] = useState(false)
  const navigate = useNavigate()

  const myAppts = appointments.filter(a => a.patientId === user?.id)
  const upcomingAppts = myAppts.filter(a => a.status === 'confirmed' || a.status === 'pending')
  const completedAppts = myAppts.filter(a => a.status === 'completed')

  const statusStyle = {
    confirmed: 'badge-green',
    pending: 'badge-amber',
    completed: 'badge-blue',
    cancelled: 'badge-red',
  }

  const DashboardView = () => (
    <div>
      <HealthTipBanner />

      {/* Welcome */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h2 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '1.5rem' }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]}! 👋
        </h2>
        <p style={{ color: '#64748b', marginTop: '0.3rem', fontSize: '0.9rem' }}>Your health summary for today, {new Date().toLocaleDateString('en-UG', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4" style={{ gap: 14, marginBottom: '1.75rem' }}>
        {[
          { label: 'Upcoming', value: upcomingAppts.length, icon: Calendar, color: '#1a6fe8', bg: 'rgba(26,111,232,0.1)' },
          { label: 'Completed', value: completedAppts.length, icon: CheckCircle, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Doctors Seen', value: new Set(myAppts.map(a => a.doctorId)).size, icon: Users, color: '#0abfa8', bg: 'rgba(10,191,168,0.1)' },
          { label: 'Files Stored', value: '0', icon: FileText, color: '#f5a623', bg: 'rgba(245,166,35,0.1)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: 6 }}>{s.label}</div>
                <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '2rem', lineHeight: 1 }}>{s.value}</div>
              </div>
              <div style={{ width: 38, height: 38, background: s.bg, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <s.icon size={18} color={s.color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5" style={{ gap: '1.5rem' }}>
        {/* Upcoming appointments */}
        <div style={{ gridColumn: 'span 3' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '0.95rem' }}>Upcoming Appointments</h3>
            <button className="btn-ghost" style={{ padding: '0.3rem 0.7rem', fontSize: '0.75rem' }} onClick={() => setActiveTab('appointments')}>
              View All <ArrowRight size={13} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {upcomingAppts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#475569' }}>
                <Calendar size={36} style={{ margin: '0 auto 0.75rem', opacity: 0.3 }} />
                <p style={{ fontSize: '0.85rem' }}>No upcoming appointments</p>
                <button className="btn-primary" style={{ marginTop: '1rem', fontSize: '0.8rem' }} onClick={() => setShowBooking(true)}>
                  <Plus size={15} /> Book Now
                </button>
              </div>
            ) : (
              upcomingAppts.slice(0, 3).map(appt => (
                <div key={appt.id} className="appt-item">
                  <img src={appt.avatar} alt={appt.doctorName} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: 'white', fontSize: '0.875rem', fontFamily: 'Sora, sans-serif' }}>{appt.doctorName}</div>
                    <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{appt.specialty}</div>
                    <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                      <span style={{ color: '#94a3b8', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Calendar size={11} /> {appt.date}
                      </span>
                      <span style={{ color: '#94a3b8', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Clock size={11} /> {appt.time}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <span className={`badge ${statusStyle[appt.status]}`}>{appt.status}</span>
                    {appt.status === 'confirmed' && (
                      <button className="btn-primary" style={{ padding: '0.3rem 0.7rem', fontSize: '0.7rem' }} onClick={() => navigate('/consult')}>
                        <Video size={12} /> Join
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          <button className="btn-primary" style={{ width: '100%', marginTop: '1rem', justifyContent: 'center', padding: '0.65rem' }} onClick={() => setShowBooking(true)}>
            <Plus size={16} /> Book New Appointment
          </button>
        </div>

        {/* Right panel */}
        <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Health card */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(26,111,232,0.12), rgba(10,191,168,0.08))' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
              <div style={{ width: 36, height: 36, background: 'rgba(239,68,68,0.15)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Heart size={18} color="#f87171" />
              </div>
              <div>
                <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '0.875rem' }}>Health Profile</div>
                <div style={{ color: '#64748b', fontSize: '0.72rem' }}>Your medical summary</div>
              </div>
            </div>
            {[
              { label: 'Blood Type', value: user?.bloodType || 'Not set' },
              { label: 'Allergies', value: user?.allergies || 'None recorded' },
              { label: 'Location', value: user?.location || 'Kampala, Uganda' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.45rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: '#64748b', fontSize: '0.78rem' }}>{item.label}</span>
                <span style={{ color: 'white', fontSize: '0.78rem', fontWeight: 600 }}>{item.value}</span>
              </div>
            ))}
            <button className="btn-ghost" style={{ width: '100%', marginTop: '0.85rem', justifyContent: 'center', fontSize: '0.78rem' }} onClick={() => setActiveTab('profile')}>
              Update Profile
            </button>
          </div>

          {/* Quick access doctors */}
          <div>
            <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '0.875rem', marginBottom: '0.75rem' }}>Available Now</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {doctors.filter(d => d.available).slice(0, 3).map(doc => (
                <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.65rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10 }}>
                  <img src={doc.avatar} alt={doc.name} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ color: 'white', fontSize: '0.78rem', fontWeight: 600, fontFamily: 'Sora, sans-serif', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.name}</div>
                    <div style={{ color: '#0abfa8', fontSize: '0.68rem' }}>{doc.specialty}</div>
                  </div>
                  <button className="btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.68rem', flexShrink: 0 }} onClick={() => setActiveTab('doctors')}>
                    Book
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const AppointmentsView = () => {
    const [filter, setFilter] = useState('all')
    const displayed = myAppts.filter(a => filter === 'all' || a.status === filter)
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {['all', 'confirmed', 'pending', 'completed', 'cancelled'].map(f => (
              <button key={f} className={`tab-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>
                {f}
              </button>
            ))}
          </div>
          <button className="btn-primary" style={{ fontSize: '0.82rem' }} onClick={() => setShowBooking(true)}>
            <Plus size={15} /> New Appointment
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {displayed.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#475569' }}>
              <Calendar size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
              <p>No appointments found.</p>
            </div>
          ) : displayed.map(appt => (
            <div key={appt.id} className="appt-item">
              <img src={appt.avatar} alt={appt.doctorName} style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: 'white', fontFamily: 'Sora, sans-serif' }}>{appt.doctorName}</div>
                <div style={{ color: '#0abfa8', fontSize: '0.78rem' }}>{appt.specialty}</div>
                {appt.notes && <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: 3 }}>{appt.notes}</div>}
                <div style={{ display: 'flex', gap: 16, marginTop: 6 }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Calendar size={12} /> {appt.date}
                  </span>
                  <span style={{ color: '#94a3b8', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} /> {appt.time}
                  </span>
                  <span style={{ color: '#94a3b8', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Video size={12} /> {appt.type}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                <span className={`badge ${statusStyle[appt.status]}`} style={{ textTransform: 'capitalize' }}>{appt.status}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {appt.status === 'confirmed' && (
                    <button className="btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }} onClick={() => navigate('/consult')}>
                      <Video size={13} /> Join Call
                    </button>
                  )}
                  {(appt.status === 'pending' || appt.status === 'confirmed') && (
                    <button style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, cursor: 'pointer', color: '#f87171', display: 'flex', alignItems: 'center', gap: 4 }}
                      onClick={() => { cancelAppointment(appt.id); toast.success('Appointment cancelled') }}>
                      <XCircle size={13} /> Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardView />
      case 'appointments': return <AppointmentsView />
      case 'doctors': return <FindDoctors />
      case 'medbot': return <AIMedBot />
      case 'files': return <FileManager />
      case 'profile': return <ProfilePage />
      default: return <DashboardView />
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#010812' }}>
      <Sidebar activeTab={activeTab} setTab={setActiveTab} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Topbar title={TAB_TITLES[activeTab] || 'Dashboard'} setMobileOpen={setMobileOpen} mobileOpen={mobileOpen} />
        <main style={{ flex: 1, overflowY: 'auto', padding: '1.75rem', background: '#010812' }}>
          {renderTab()}
        </main>
      </div>

      {/* Booking modal */}
      {showBooking && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={e => e.target === e.currentTarget && setShowBooking(false)}>
          <div className="glass anim-fade-up" style={{ width: '100%', maxWidth: 560, borderRadius: 20, padding: '1.75rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '1.25rem' }}>Book Appointment</h2>
              <button className="btn-ghost" style={{ padding: '0.3rem' }} onClick={() => setShowBooking(false)}><X size={18} /></button>
            </div>
            <BookingWizard onClose={() => setShowBooking(false)} />
          </div>
        </div>
      )}
    </div>
  )
}
