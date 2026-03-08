import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { ChevronRight, ChevronLeft, Check, Calendar, Clock, Video, Star, X } from 'lucide-react'
import toast from 'react-hot-toast'

const STEPS = ['Choose Doctor', 'Pick Time', 'Confirm']

export default function BookingWizard({ onClose, preSelectedDoctor }) {
  const { doctors, bookAppointment } = useApp()
  const { user } = useAuth()
  const [step, setStep] = useState(preSelectedDoctor ? 1 : 0)
  const [selected, setSelected] = useState({ doctor: preSelectedDoctor || null, date: '', time: '', notes: '' })
  const [done, setDone] = useState(false)

  const getDates = () => {
    const dates = []
    for (let i = 1; i <= 7; i++) {
      const d = new Date()
      d.setDate(d.getDate() + i)
      dates.push({
        label: d.toLocaleDateString('en-UG', { weekday: 'short', month: 'short', day: 'numeric' }),
        value: d.toISOString().split('T')[0],
      })
    }
    return dates
  }

  const handleBook = () => {
    if (!selected.doctor || !selected.date || !selected.time) return
    bookAppointment({
      patientId: user.id,
      patientName: user.name,
      doctorId: selected.doctor.id,
      doctorName: selected.doctor.name,
      specialty: selected.doctor.specialty,
      date: selected.date,
      time: selected.time,
      type: 'Video Consultation',
      notes: selected.notes,
      avatar: selected.doctor.avatar,
    })
    setDone(true)
    toast.success('Appointment booked successfully!')
  }

  if (done) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <div style={{ width: 64, height: 64, background: 'linear-gradient(135deg, #10b981, #059669)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
          <Check size={30} color="white" />
        </div>
        <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '1.4rem', marginBottom: '0.5rem' }}>Appointment Requested!</h3>
        <p style={{ color: '#94a3b8', marginBottom: '0.5rem' }}>
          Your appointment with <strong style={{ color: 'white' }}>{selected.doctor?.name}</strong>
        </p>
        <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>
          on <strong style={{ color: '#60a5fa' }}>{selected.date}</strong> at <strong style={{ color: '#60a5fa' }}>{selected.time}</strong> is pending confirmation.
        </p>
        <p style={{ color: '#64748b', fontSize: '0.82rem', marginBottom: '1.5rem' }}>You'll receive a notification once the doctor confirms.</p>
        <button className="btn-primary" style={{ padding: '0.7rem 2rem', justifyContent: 'center' }} onClick={onClose}>Done</button>
      </div>
    )
  }

  return (
    <div>
      {/* Step indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: '2rem' }}>
        {STEPS.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: step > i ? 'linear-gradient(135deg, #10b981, #059669)' : step === i ? 'linear-gradient(135deg, #1a6fe8, #1558c8)' : 'rgba(255,255,255,0.06)',
                border: step <= i ? '1px solid rgba(255,255,255,0.1)' : 'none',
                fontSize: '0.8rem', fontWeight: 700, color: step >= i ? 'white' : '#475569', fontFamily: 'Sora, sans-serif',
              }}>
                {step > i ? <Check size={15} /> : i + 1}
              </div>
              <span style={{ fontSize: '0.7rem', color: step === i ? '#60a5fa' : '#475569', whiteSpace: 'nowrap', fontWeight: step === i ? 600 : 400 }}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ flex: 1, height: 1, background: step > i ? 'rgba(16,185,129,0.5)' : 'rgba(255,255,255,0.08)', margin: '0 8px', marginBottom: 20 }} />
            )}
          </div>
        ))}
      </div>

      {/* Step 0: Choose doctor */}
      {step === 0 && (
        <div>
          <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', marginBottom: '1rem' }}>Select a Doctor</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 380, overflowY: 'auto' }}>
            {doctors.map(doc => (
              <div key={doc.id} onClick={() => setSelected(s => ({ ...s, doctor: doc }))}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '0.85rem 1rem',
                  background: selected.doctor?.id === doc.id ? 'rgba(26,111,232,0.12)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${selected.doctor?.id === doc.id ? 'rgba(26,111,232,0.4)' : 'rgba(255,255,255,0.07)'}`,
                  borderRadius: 12, cursor: 'pointer', transition: 'all 0.18s',
                }}>
                <img src={doc.avatar} alt={doc.name} style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: 'white', fontSize: '0.9rem', fontFamily: 'Sora, sans-serif' }}>{doc.name}</div>
                  <div style={{ color: '#0abfa8', fontSize: '0.75rem' }}>{doc.specialty}</div>
                  <div style={{ color: '#64748b', fontSize: '0.72rem' }}>{doc.hospital}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end' }}>
                    <Star size={12} fill="#f5a623" color="#f5a623" />
                    <span style={{ color: '#fbbf24', fontSize: '0.8rem', fontWeight: 600 }}>{doc.rating}</span>
                  </div>
                  <div style={{ color: '#64748b', fontSize: '0.72rem', marginTop: 2 }}>UGX {doc.fee.toLocaleString()}</div>
                  {!doc.available && <span className="badge badge-red" style={{ fontSize: '0.65rem', marginTop: 4 }}>Unavailable</span>}
                </div>
                {selected.doctor?.id === doc.id && <Check size={18} color="#60a5fa" />}
              </div>
            ))}
          </div>
          <button className="btn-primary" style={{ width: '100%', marginTop: '1.25rem', justifyContent: 'center', padding: '0.75rem' }}
            onClick={() => setStep(1)} disabled={!selected.doctor}>
            Continue <ChevronRight size={17} />
          </button>
        </div>
      )}

      {/* Step 1: Pick time */}
      {step === 1 && (
        <div>
          <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', marginBottom: '1rem' }}>Choose Date & Time</h3>
          {selected.doctor && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.75rem', background: 'rgba(26,111,232,0.08)', border: '1px solid rgba(26,111,232,0.2)', borderRadius: 10, marginBottom: '1.25rem' }}>
              <img src={selected.doctor.avatar} alt="" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
              <div>
                <div style={{ color: 'white', fontWeight: 600, fontSize: '0.85rem', fontFamily: 'Sora, sans-serif' }}>{selected.doctor.name}</div>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{selected.doctor.specialty}</div>
              </div>
            </div>
          )}

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Calendar size={14} /> Select Date
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
              {getDates().map(d => (
                <button key={d.value} onClick={() => setSelected(s => ({ ...s, date: d.value }))} style={{
                  padding: '0.5rem', borderRadius: 9, border: `1px solid ${selected.date === d.value ? 'rgba(26,111,232,0.5)' : 'rgba(255,255,255,0.07)'}`,
                  background: selected.date === d.value ? 'rgba(26,111,232,0.15)' : 'rgba(255,255,255,0.03)',
                  color: selected.date === d.value ? '#60a5fa' : '#94a3b8', fontSize: '0.72rem', cursor: 'pointer', fontFamily: 'Sora, sans-serif', fontWeight: 600,
                }}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Clock size={14} /> Available Slots
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {(selected.doctor?.slots || []).map(slot => (
                <button key={slot} onClick={() => setSelected(s => ({ ...s, time: slot }))} style={{
                  padding: '0.45rem 1rem', borderRadius: 9, border: `1px solid ${selected.time === slot ? 'rgba(10,191,168,0.5)' : 'rgba(255,255,255,0.07)'}`,
                  background: selected.time === slot ? 'rgba(10,191,168,0.12)' : 'rgba(255,255,255,0.03)',
                  color: selected.time === slot ? '#2dd4bf' : '#94a3b8', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600, fontFamily: 'Sora, sans-serif',
                }}>
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ color: '#94a3b8', fontSize: '0.8rem', marginBottom: 6, display: 'block' }}>Brief reason (optional)</label>
            <textarea className="field" rows={2} placeholder="e.g. Routine checkup, follow-up on headaches..."
              value={selected.notes} onChange={e => setSelected(s => ({ ...s, notes: e.target.value }))}
              style={{ resize: 'none' }} />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setStep(0)}>
              <ChevronLeft size={17} /> Back
            </button>
            <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => setStep(2)} disabled={!selected.date || !selected.time}>
              Continue <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Confirm */}
      {step === 2 && (
        <div>
          <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', marginBottom: '1rem' }}>Confirm Appointment</h3>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '1.25rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <img src={selected.doctor?.avatar} alt="" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover' }} />
              <div>
                <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white' }}>{selected.doctor?.name}</div>
                <div style={{ color: '#0abfa8', fontSize: '0.8rem' }}>{selected.doctor?.specialty}</div>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{selected.doctor?.hospital}</div>
              </div>
            </div>
            {[
              { label: 'Date', value: selected.date, icon: Calendar },
              { label: 'Time', value: selected.time, icon: Clock },
              { label: 'Type', value: 'Video Consultation', icon: Video },
              { label: 'Fee', value: `UGX ${selected.doctor?.fee?.toLocaleString()}`, icon: null },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ color: '#64748b', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {Icon && <Icon size={14} />} {label}
                </span>
                <span style={{ color: 'white', fontSize: '0.85rem', fontWeight: 600 }}>{value}</span>
              </div>
            ))}
            {selected.notes && (
              <div style={{ marginTop: '0.75rem' }}>
                <span style={{ color: '#64748b', fontSize: '0.75rem' }}>Notes: </span>
                <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{selected.notes}</span>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setStep(1)}>
              <ChevronLeft size={17} /> Back
            </button>
            <button className="btn-teal" style={{ flex: 1, justifyContent: 'center' }} onClick={handleBook}>
              Confirm Booking <Check size={17} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
