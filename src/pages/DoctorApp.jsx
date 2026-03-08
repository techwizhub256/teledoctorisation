import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import ProfilePage from '../components/ProfilePage'
import { useNavigate } from 'react-router-dom'
import { consult1, consult2, consult3, consult4, consult5, patient, oldAge } from '../assets/index.js'
import {
  Calendar, Video, Clock, CheckCircle, Users, TrendingUp,
  Activity, Star, FileText, MessageSquare, DollarSign, ArrowRight,
  Check, X, Eye, BarChart3
} from 'lucide-react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'
import toast from 'react-hot-toast'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const TAB_TITLES = {
  dashboard: 'Doctor Dashboard',
  schedule: 'My Schedule',
  patients: 'My Patients',
  analytics: 'Analytics',
  messages: 'Messages',
  profile: 'My Profile',
}

const PATIENT_REQUESTS = [
  { id: 'r1', name: 'John Mukasa',    age: 35, complaint: 'Recurring headaches and dizziness',      date: '2026-03-10', time: '10:00 AM', status: 'pending',   avatar: consult1 },
  { id: 'r2', name: 'Nakayima Rose',  age: 28, complaint: 'Fever and body weakness for 3 days',     date: '2026-03-10', time: '11:30 AM', status: 'confirmed', avatar: consult2 },
  { id: 'r3', name: 'Ssemakula B.',   age: 45, complaint: 'Blood pressure monitoring',              date: '2026-03-11', time: '2:00 PM',  status: 'confirmed', avatar: consult3 },
  { id: 'r4', name: 'Akello Grace',   age: 52, complaint: 'Diabetes type 2 follow-up',             date: '2026-03-12', time: '9:00 AM',  status: 'pending',   avatar: patient  },
  { id: 'r5', name: 'Ochieng Tom',    age: 31, complaint: 'Skin rash on arms and neck',            date: '2026-03-13', time: '3:30 PM',  status: 'completed', avatar: oldAge   },
]

export default function DoctorApp() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [requests, setRequests] = useState(PATIENT_REQUESTS)

  const acceptRequest = (id) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'confirmed' } : r))
    toast.success('Appointment confirmed!')
  }
  const declineRequest = (id) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'declined' } : r))
    toast.error('Appointment declined')
  }

  const statusStyle = {
    confirmed: 'badge-green', pending: 'badge-amber', completed: 'badge-blue', declined: 'badge-red'
  }

  const DashboardView = () => (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h2 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '1.5rem' }}>
          Welcome back, {user?.name?.replace('Dr. ', '')} 🩺
        </h2>
        <p style={{ color: '#64748b', marginTop: '0.3rem', fontSize: '0.9rem' }}>
          {new Date().toLocaleDateString('en-UG', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4" style={{ gap: 14, marginBottom: '1.75rem' }}>
        {[
          { label: 'Today\'s Patients', value: 6, icon: Users, color: '#1a6fe8', bg: 'rgba(26,111,232,0.1)', trend: '+2' },
          { label: 'Total This Month', value: 89, icon: Calendar, color: '#0abfa8', bg: 'rgba(10,191,168,0.1)', trend: '+12' },
          { label: 'Avg. Rating', value: '4.9★', icon: Star, color: '#f5a623', bg: 'rgba(245,166,35,0.1)' },
          { label: 'Revenue (UGX)', value: '4.2M', icon: TrendingUp, color: '#ec4899', bg: 'rgba(236,72,153,0.1)', trend: '+18%' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ color: '#64748b', fontSize: '0.72rem', marginBottom: 6 }}>{s.label}</div>
                <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '1.8rem', lineHeight: 1 }}>{s.value}</div>
                {s.trend && <div style={{ color: '#34d399', fontSize: '0.7rem', marginTop: 4 }}>↑ {s.trend} this week</div>}
              </div>
              <div style={{ width: 38, height: 38, background: s.bg, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <s.icon size={18} color={s.color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5" style={{ gap: '1.5rem' }}>
        {/* Patient requests */}
        <div style={{ gridColumn: 'span 3' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '0.95rem' }}>Patient Requests</h3>
            <button className="btn-ghost" style={{ padding: '0.3rem 0.7rem', fontSize: '0.75rem' }} onClick={() => setActiveTab('schedule')}>
              View All <ArrowRight size={13} />
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {requests.slice(0, 4).map(req => (
              <div key={req.id} className="appt-item">
                <img src={req.avatar} alt={req.name} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: 'white', fontSize: '0.875rem', fontFamily: 'Sora, sans-serif' }}>{req.name}</div>
                  <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: 2 }}>{req.complaint}</div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                    <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>{req.date} · {req.time}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                  <span className={`badge ${statusStyle[req.status]}`} style={{ textTransform: 'capitalize' }}>{req.status}</span>
                  {req.status === 'pending' && (
                    <div style={{ display: 'flex', gap: 5 }}>
                      <button onClick={() => acceptRequest(req.id)} style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 7, padding: '0.3rem 0.6rem', cursor: 'pointer', color: '#34d399', display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.72rem' }}>
                        <Check size={12} /> Accept
                      </button>
                      <button onClick={() => declineRequest(req.id)} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 7, padding: '0.3rem 0.6rem', cursor: 'pointer', color: '#f87171', display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.72rem' }}>
                        <X size={12} />
                      </button>
                    </div>
                  )}
                  {req.status === 'confirmed' && (
                    <button className="btn-primary" style={{ padding: '0.3rem 0.7rem', fontSize: '0.72rem' }} onClick={() => navigate('/consult')}>
                      <Video size={12} /> Start
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Doctor profile card */}
          <div className="card" style={{ textAlign: 'center', background: 'linear-gradient(135deg, rgba(26,111,232,0.08), rgba(10,191,168,0.06))' }}>
            <img src={user?.avatar} alt={user?.name} style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(26,111,232,0.4)', margin: '0 auto 0.75rem' }} />
            <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '1rem' }}>{user?.name}</div>
            <div style={{ color: '#0abfa8', fontSize: '0.8rem', marginTop: 2 }}>{user?.specialty || 'General Medicine'}</div>
            <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: 2 }}>{user?.hospital || 'Mulago Hospital'}</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 4, marginTop: 10 }}>
              {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="#f5a623" color="#f5a623" />)}
              <span style={{ color: '#fbbf24', fontSize: '0.8rem', fontWeight: 700, marginLeft: 4 }}>4.9</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: '1rem' }}>
              {[{ label: 'Patients', val: '1,247' }, { label: 'Experience', val: user?.experience || '8 yrs' }].map(s => (
                <div key={s.label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 9, padding: '0.6rem' }}>
                  <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '0.95rem' }}>{s.val}</div>
                  <div style={{ color: '#64748b', fontSize: '0.7rem' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Today's schedule */}
          <div>
            <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '0.875rem', marginBottom: '0.75rem' }}>Today's Schedule</div>
            {requests.filter(r => r.status !== 'declined').slice(0, 3).map((req, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ width: 50, textAlign: 'center' }}>
                  <div style={{ color: '#60a5fa', fontSize: '0.72rem', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}>{req.time}</div>
                </div>
                <div style={{ width: 2, height: 32, background: req.status === 'confirmed' ? '#34d399' : req.status === 'pending' ? '#fbbf24' : '#64748b', borderRadius: 1 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ color: 'white', fontSize: '0.78rem', fontWeight: 600 }}>{req.name}</div>
                  <div style={{ color: '#64748b', fontSize: '0.68rem' }}>Age {req.age}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  const AnalyticsView = () => {
    const chartData = {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      datasets: [
        {
          label: 'Consultations',
          data: [8, 12, 9, 15, 11, 6],
          backgroundColor: 'rgba(26,111,232,0.6)',
          borderRadius: 6,
        },
        {
          label: 'Revenue (×10K UGX)',
          data: [36, 54, 40, 67, 49, 27],
          backgroundColor: 'rgba(10,191,168,0.5)',
          borderRadius: 6,
        }
      ]
    }
    const chartOptions = {
      responsive: true,
      plugins: { legend: { labels: { color: '#94a3b8', font: { size: 11 } } } },
      scales: {
        x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
        y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
      }
    }

    return (
      <div>
        <div className="grid grid-cols-2 lg:grid-cols-4" style={{ gap: 14, marginBottom: '1.75rem' }}>
          {[
            { label: 'This Month', value: '89', sub: 'Consultations', color: '#1a6fe8' },
            { label: 'Revenue', value: 'UGX 4.2M', sub: 'This month', color: '#0abfa8' },
            { label: 'Avg Rating', value: '4.9/5', sub: '312 reviews', color: '#f5a623' },
            { label: 'Completion Rate', value: '94%', sub: 'Appointments', color: '#10b981' },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div style={{ color: '#64748b', fontSize: '0.72rem', marginBottom: 6 }}>{s.label}</div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: s.color, fontSize: '1.6rem', lineHeight: 1 }}>{s.value}</div>
              <div style={{ color: '#475569', fontSize: '0.72rem', marginTop: 4 }}>{s.sub}</div>
            </div>
          ))}
        </div>
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', marginBottom: '1.25rem', fontSize: '0.95rem' }}>Weekly Performance</h3>
          <Bar data={chartData} options={chartOptions} height={80} />
        </div>
        <div className="grid md:grid-cols-2" style={{ gap: '1.5rem' }}>
          <div className="card">
            <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', marginBottom: '1rem', fontSize: '0.9rem' }}>Top Complaints</h3>
            {[
              { label: 'Hypertension / BP', pct: 28 },
              { label: 'Malaria symptoms', pct: 22 },
              { label: 'Diabetes follow-up', pct: 18 },
              { label: 'Respiratory infections', pct: 15 },
              { label: 'General checkup', pct: 17 },
            ].map(item => (
              <div key={item.label} style={{ marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{item.label}</span>
                  <span style={{ color: '#60a5fa', fontSize: '0.8rem', fontWeight: 600 }}>{item.pct}%</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${item.pct}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', marginBottom: '1rem', fontSize: '0.9rem' }}>Patient Demographics</h3>
            {[
              { label: 'Age 18–30', pct: 32, color: '#1a6fe8' },
              { label: 'Age 31–50', pct: 45, color: '#0abfa8' },
              { label: 'Age 51+', pct: 23, color: '#f5a623' },
            ].map(item => (
              <div key={item.label} style={{ marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{item.label}</span>
                  <span style={{ color: item.color, fontSize: '0.8rem', fontWeight: 600 }}>{item.pct}%</span>
                </div>
                <div className="progress-bar">
                  <div style={{ height: '100%', width: `${item.pct}%`, background: item.color, borderRadius: 999, transition: 'width 0.8s ease' }} />
                </div>
              </div>
            ))}
            <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1rem' }}>
              {[
                { label: 'Male patients', value: '58%' },
                { label: 'Female patients', value: '42%' },
                { label: 'Returning patients', value: '74%' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ color: '#64748b', fontSize: '0.78rem' }}>{item.label}</span>
                  <span style={{ color: 'white', fontSize: '0.82rem', fontWeight: 600 }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const ScheduleView = () => {
    const [filter, setFilter] = useState('all')
    const displayed = requests.filter(r => filter === 'all' || r.status === filter)
    return (
      <div>
        <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          {['all', 'pending', 'confirmed', 'completed', 'declined'].map(f => (
            <button key={f} className={`tab-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>{f}</button>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {displayed.map(req => (
            <div key={req.id} className="appt-item">
              <img src={req.avatar} alt={req.name} style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: 'white', fontFamily: 'Sora, sans-serif' }}>{req.name}</div>
                <div style={{ color: '#64748b', fontSize: '0.78rem', marginTop: 2 }}>{req.complaint}</div>
                <div style={{ display: 'flex', gap: 16, marginTop: 4 }}>
                  <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{req.date} · {req.time}</span>
                  <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Age {req.age}</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                <span className={`badge ${statusStyle[req.status]}`} style={{ textTransform: 'capitalize' }}>{req.status}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {req.status === 'pending' && (
                    <>
                      <button onClick={() => acceptRequest(req.id)} style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 7, padding: '0.3rem 0.7rem', cursor: 'pointer', color: '#34d399', fontSize: '0.75rem' }}>✓ Accept</button>
                      <button onClick={() => declineRequest(req.id)} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 7, padding: '0.3rem 0.7rem', cursor: 'pointer', color: '#f87171', fontSize: '0.75rem' }}>✗ Decline</button>
                    </>
                  )}
                  {req.status === 'confirmed' && (
                    <button className="btn-primary" style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem' }} onClick={() => navigate('/consult')}>
                      <Video size={13} /> Start Call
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
      case 'schedule': return <ScheduleView />
      case 'analytics': return <AnalyticsView />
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
    </div>
  )
}
