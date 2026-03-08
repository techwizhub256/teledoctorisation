import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { X, Lightbulb } from 'lucide-react'

export default function HealthTipBanner() {
  const { healthTips } = useApp()
  const [idx, setIdx] = useState(0)
  const [visible, setVisible] = useState(true)
  const [fade, setFade] = useState(true)

  useEffect(() => {
    const t = setInterval(() => {
      setFade(false)
      setTimeout(() => {
        setIdx(i => (i + 1) % healthTips.length)
        setFade(true)
      }, 300)
    }, 6000)
    return () => clearInterval(t)
  }, [])

  if (!visible) return null

  const tip = healthTips[idx]

  return (
    <div style={{
      background: 'linear-gradient(90deg, rgba(10,191,168,0.12), rgba(26,111,232,0.08))',
      border: '1px solid rgba(10,191,168,0.2)',
      borderRadius: 12,
      padding: '0.75rem 1rem',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      opacity: fade ? 1 : 0,
      transition: 'opacity 0.3s ease',
      marginBottom: '1.5rem',
    }}>
      <div style={{ width: 32, height: 32, background: 'rgba(10,191,168,0.15)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <span style={{ fontSize: '1.1rem' }}>{tip.icon}</span>
      </div>
      <div style={{ flex: 1 }}>
        <span style={{ fontSize: '0.7rem', color: '#2dd4bf', fontWeight: 700, letterSpacing: '0.08em', fontFamily: 'Sora, sans-serif' }}>DAILY HEALTH TIP</span>
        <p style={{ color: '#94a3b8', fontSize: '0.82rem', marginTop: 2, lineHeight: 1.4 }}>{tip.text}</p>
      </div>
      <button onClick={() => setVisible(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569' }}>
        <X size={15} />
      </button>
    </div>
  )
}
