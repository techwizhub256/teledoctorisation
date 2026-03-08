import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import {
  LayoutDashboard, Calendar, Users, MessageSquare, FolderOpen,
  User, Settings, LogOut, Heart, Bell, ChevronRight, Video, Activity
} from 'lucide-react'

const PATIENT_NAV = [
  { icon: LayoutDashboard, label: 'Dashboard', tab: 'dashboard' },
  { icon: Calendar, label: 'Appointments', tab: 'appointments' },
  { icon: Users, label: 'Find Doctors', tab: 'doctors' },
  { icon: MessageSquare, label: 'AI MedBot', tab: 'medbot' },
  { icon: FolderOpen, label: 'My Files', tab: 'files' },
  { icon: User, label: 'Profile', tab: 'profile' },
]

const DOCTOR_NAV = [
  { icon: LayoutDashboard, label: 'Dashboard', tab: 'dashboard' },
  { icon: Calendar, label: 'Schedule', tab: 'schedule' },
  { icon: Users, label: 'My Patients', tab: 'patients' },
  { icon: Activity, label: 'Analytics', tab: 'analytics' },
  { icon: MessageSquare, label: 'Messages', tab: 'messages' },
  { icon: User, label: 'Profile', tab: 'profile' },
]

export default function Sidebar({ activeTab, setTab, mobileOpen, setMobileOpen }) {
  const { user, logout } = useAuth()
  const { notifications } = useApp()
  const unread = notifications.filter(n => !n.read).length
  const nav = user?.role === 'doctor' ? DOCTOR_NAV : PATIENT_NAV

  const SidebarContent = () => (
    <div style={{
      width: 240, height: '100%', background: 'rgba(1,5,15,0.95)', borderRight: '1px solid rgba(255,255,255,0.07)',
      display: 'flex', flexDirection: 'column', padding: '1.5rem 0.85rem',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 0.65rem', marginBottom: '2rem' }}>
        <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #1a6fe8, #0abfa8)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Heart size={18} color="white" />
        </div>
        <div>
          <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '0.95rem' }}>TeleDoctor</div>
          <div style={{ fontSize: '0.6rem', color: '#64748b', letterSpacing: '0.1em' }}>UGANDA</div>
        </div>
      </div>

      {/* User card */}
      <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '0.85rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ position: 'relative' }}>
          <img src={user?.avatar} alt={user?.name} style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }} />
          <span style={{ position: 'absolute', bottom: 0, right: 0, width: 9, height: 9, background: '#34d399', borderRadius: '50%', border: '2px solid #010812' }} />
        </div>
        <div style={{ overflow: 'hidden' }}>
          <div style={{ fontWeight: 600, color: 'white', fontSize: '0.8rem', fontFamily: 'Sora, sans-serif', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
          <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'capitalize' }}>{user?.role}</div>
        </div>
      </div>

      {/* Nav */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div style={{ fontSize: '0.65rem', color: '#475569', fontWeight: 600, letterSpacing: '0.1em', padding: '0 0.65rem', marginBottom: '0.5rem' }}>NAVIGATION</div>
        {nav.map(({ icon: Icon, label, tab }) => (
          <button key={tab} onClick={() => { setTab(tab); setMobileOpen && setMobileOpen(false) }}
            className={`nav-item ${activeTab === tab ? 'active' : ''}`}
            style={{ width: '100%', border: activeTab !== tab ? '1px solid transparent' : undefined }}>
            <Icon size={17} />
            <span>{label}</span>
            {tab === 'medbot' && (
              <span style={{ marginLeft: 'auto', background: 'linear-gradient(135deg, #1a6fe8, #0abfa8)', borderRadius: '999px', fontSize: '0.6rem', padding: '1px 6px', color: 'white', fontWeight: 700 }}>AI</span>
            )}
            {tab === 'appointments' && unread > 0 && (
              <span style={{ marginLeft: 'auto', background: '#1a6fe8', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: 'white', fontWeight: 700 }}>{unread}</span>
            )}
          </button>
        ))}
      </div>

      {/* Bottom */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: 3 }}>
        <button className="nav-item" onClick={() => setTab('settings')}>
          <Settings size={17} /> Settings
        </button>
        <button className="nav-item" onClick={logout} style={{ color: '#f87171' }}>
          <LogOut size={17} /> Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:flex" style={{ flexShrink: 0 }}>
        <SidebarContent />
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)' }} onClick={() => setMobileOpen(false)} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <SidebarContent />
          </div>
        </div>
      )}
    </>
  )
}
