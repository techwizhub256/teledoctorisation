import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import { Bell, Search, Menu, X, Check } from 'lucide-react'

export default function Topbar({ title, setMobileOpen, mobileOpen }) {
  const { user } = useAuth()
  const { notifications, markAllRead } = useApp()
  const [showNotifs, setShowNotifs] = useState(false)
  const unread = notifications.filter(n => !n.read).length

  const notifIcon = { appointment: '📅', tip: '💡', system: '🔔' }

  return (
    <header style={{ height: 64, background: 'rgba(1,5,15,0.9)', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', paddingInline: '1.5rem', gap: '1rem', position: 'sticky', top: 0, zIndex: 40, backdropFilter: 'blur(12px)' }}>
      {/* Mobile menu toggle */}
      <button className="lg:hidden btn-ghost" style={{ padding: '0.4rem' }} onClick={() => setMobileOpen(v => !v)}>
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <div style={{ flex: 1 }}>
        <h1 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '1.1rem' }}>{title}</h1>
      </div>

      {/* Search bar (desktop) */}
      <div className="hidden md:flex" style={{ position: 'relative', alignItems: 'center' }}>
        <Search size={15} style={{ position: 'absolute', left: 10, color: '#475569' }} />
        <input style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 9, padding: '0.4rem 0.9rem 0.4rem 2rem', color: '#94a3b8', fontSize: '0.82rem', width: 200, outline: 'none', fontFamily: 'DM Sans, sans-serif' }} placeholder="Search..." />
      </div>

      {/* Notifications */}
      <div style={{ position: 'relative' }}>
        <button className="btn-ghost" style={{ padding: '0.45rem', position: 'relative' }} onClick={() => setShowNotifs(v => !v)}>
          <Bell size={19} />
          {unread > 0 && (
            <span style={{ position: 'absolute', top: 4, right: 4, width: 16, height: 16, background: '#1a6fe8', borderRadius: '50%', fontSize: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, border: '2px solid #010812' }}>{unread}</span>
          )}
        </button>

        {showNotifs && (
          <>
            <div style={{ position: 'fixed', inset: 0, zIndex: 49 }} onClick={() => setShowNotifs(false)} />
            <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 320, background: '#01050f', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, zIndex: 50, boxShadow: '0 20px 60px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
              <div style={{ padding: '0.9rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '0.9rem' }}>Notifications</span>
                <button onClick={markAllRead} style={{ color: '#60a5fa', fontSize: '0.75rem', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Check size={13} /> Mark all read
                </button>
              </div>
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {notifications.map(n => (
                  <div key={n.id} style={{ padding: '0.85rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.04)', background: n.read ? 'transparent' : 'rgba(26,111,232,0.05)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1.2rem', flexShrink: 0, marginTop: 1 }}>{notifIcon[n.type]}</span>
                    <div>
                      <p style={{ color: n.read ? '#64748b' : '#e2e8f0', fontSize: '0.82rem', lineHeight: 1.4 }}>{n.msg}</p>
                      <p style={{ color: '#475569', fontSize: '0.72rem', marginTop: 4 }}>{n.time}</p>
                    </div>
                    {!n.read && <span style={{ flexShrink: 0, width: 7, height: 7, background: '#1a6fe8', borderRadius: '50%', marginTop: 5 }} />}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Avatar */}
      <img src={user?.avatar} alt={user?.name} style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(26,111,232,0.4)', cursor: 'pointer' }} />
    </header>
  )
}
