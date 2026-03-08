import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Search, Star, MapPin, Clock, Video, Filter, ChevronDown, X } from 'lucide-react'
import BookingWizard from './BookingWizard'

const SPECIALTIES = ['All', 'General Medicine', 'Cardiology', 'Dermatology', 'Pediatrics', 'Gynecology', 'Internal Medicine']

export default function FindDoctors() {
  const { doctors } = useApp()
  const [query, setQuery] = useState('')
  const [specialty, setSpecialty] = useState('All')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [bookingDoc, setBookingDoc] = useState(null)
  const [selectedDoc, setSelectedDoc] = useState(null)

  const filtered = doctors.filter(d => {
    const matchQ = !query || d.name.toLowerCase().includes(query.toLowerCase()) || d.specialty.toLowerCase().includes(query.toLowerCase()) || d.hospital.toLowerCase().includes(query.toLowerCase())
    const matchS = specialty === 'All' || d.specialty === specialty
    const matchA = !availableOnly || d.available
    return matchQ && matchS && matchA
  })

  return (
    <div>
      {/* Search & Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <div style={{ flex: 1, minWidth: 240, position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
          <input className="field" style={{ paddingLeft: '2.5rem' }} placeholder="Search doctors, specialties, hospitals..." value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <select className="field" style={{ width: 'auto', minWidth: 180 }} value={specialty} onChange={e => setSpecialty(e.target.value)}>
          {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={() => setAvailableOnly(v => !v)} style={{
          padding: '0.65rem 1rem', borderRadius: 10, border: `1px solid ${availableOnly ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.1)'}`,
          background: availableOnly ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.05)', color: availableOnly ? '#34d399' : '#94a3b8',
          cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, fontFamily: 'Sora, sans-serif', display: 'flex', alignItems: 'center', gap: 6,
        }}>
          {availableOnly ? '● Available Only' : 'Available Only'}
        </button>
      </div>

      <div style={{ marginBottom: '1rem', color: '#64748b', fontSize: '0.82rem' }}>
        {filtered.length} doctor{filtered.length !== 1 ? 's' : ''} found
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3" style={{ gap: 16 }}>
        {filtered.map(doc => (
          <div key={doc.id} className="doctor-card">
            <div style={{ height: 200, overflow: 'hidden', position: 'relative' }}>
              <img src={doc.avatar} alt={doc.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(1,8,18,0.85) 0%, transparent 55%)' }} />
              <div style={{ position: 'absolute', top: 10, right: 10 }}>
                <span className={`badge ${doc.available ? 'badge-green' : 'badge-red'}`}>
                  {doc.available ? '● Available' : '● Unavailable'}
                </span>
              </div>
              <div style={{ position: 'absolute', bottom: 12, left: 12 }}>
                <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '1rem' }}>{doc.name}</div>
                <div style={{ color: '#0abfa8', fontSize: '0.75rem' }}>{doc.specialty}</div>
              </div>
            </div>
            <div style={{ padding: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.75rem' }}>
                <MapPin size={13} color="#64748b" />
                <span style={{ color: '#64748b', fontSize: '0.78rem', flex: 1 }}>{doc.hospital}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                  <Star size={13} fill="#f5a623" color="#f5a623" />
                  <span style={{ color: '#fbbf24', fontSize: '0.82rem', fontWeight: 700 }}>{doc.rating}</span>
                  <span style={{ color: '#475569', fontSize: '0.72rem' }}>({doc.reviews})</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                {doc.languages?.slice(0, 2).map(l => <span key={l} className="badge badge-blue" style={{ fontSize: '0.65rem' }}>{l}</span>)}
                <span className="badge badge-teal" style={{ fontSize: '0.65rem' }}>{doc.experience}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <div>
                  <span style={{ color: '#64748b', fontSize: '0.72rem' }}>Consultation fee</span>
                  <div style={{ color: 'white', fontWeight: 700, fontFamily: 'Sora, sans-serif', fontSize: '0.95rem' }}>UGX {doc.fee.toLocaleString()}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-ghost" style={{ flex: 1, justifyContent: 'center', fontSize: '0.78rem', padding: '0.5rem' }} onClick={() => setSelectedDoc(doc)}>
                  View Profile
                </button>
                <button className="btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: '0.78rem', padding: '0.5rem' }} onClick={() => setBookingDoc(doc)} disabled={!doc.available}>
                  <Video size={14} /> Book
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#475569' }}>
          <Search size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
          <p>No doctors found matching your criteria.</p>
        </div>
      )}

      {/* Booking modal */}
      {bookingDoc && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={e => e.target === e.currentTarget && setBookingDoc(null)}>
          <div className="glass anim-fade-up" style={{ width: '100%', maxWidth: 560, borderRadius: 20, padding: '1.75rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '1.25rem' }}>Book Appointment</h2>
              <button className="btn-ghost" style={{ padding: '0.3rem' }} onClick={() => setBookingDoc(null)}><X size={18} /></button>
            </div>
            <BookingWizard onClose={() => setBookingDoc(null)} preSelectedDoctor={bookingDoc} />
          </div>
        </div>
      )}

      {/* Doctor profile modal */}
      {selectedDoc && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={e => e.target === e.currentTarget && setSelectedDoc(null)}>
          <div className="glass anim-fade-up" style={{ width: '100%', maxWidth: 480, borderRadius: 20, overflow: 'hidden', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ height: 220, position: 'relative', overflow: 'hidden' }}>
              <img src={selectedDoc.avatar} alt={selectedDoc.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(1,8,18,0.9) 30%, transparent)' }} />
              <button style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }} onClick={() => setSelectedDoc(null)}>
                <X size={16} />
              </button>
              <div style={{ position: 'absolute', bottom: 16, left: 20 }}>
                <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '1.3rem' }}>{selectedDoc.name}</h3>
                <p style={{ color: '#0abfa8', fontSize: '0.85rem' }}>{selectedDoc.specialty}</p>
              </div>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: '1.25rem' }}>
                {[
                  { label: 'Rating', value: `${selectedDoc.rating}★` },
                  { label: 'Patients', value: selectedDoc.patients?.toLocaleString() || '500+' },
                  { label: 'Experience', value: selectedDoc.experience },
                ].map(s => (
                  <div key={s.label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '0.75rem', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '1rem' }}>{s.value}</div>
                    <div style={{ color: '#64748b', fontSize: '0.7rem' }}>{s.label}</div>
                  </div>
                ))}
              </div>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.7, marginBottom: '1rem' }}>{selectedDoc.bio}</p>
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: 4 }}>Education</div>
                <div style={{ color: 'white', fontSize: '0.85rem' }}>{selectedDoc.education}</div>
              </div>
              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: 6 }}>Languages</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {selectedDoc.languages?.map(l => <span key={l} className="badge badge-blue">{l}</span>)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setSelectedDoc(null)}>Close</button>
                <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => { setBookingDoc(selectedDoc); setSelectedDoc(null) }} disabled={!selectedDoc.available}>
                  <Video size={15} /> Book Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`select option { background: #020816; color: white; }`}</style>
    </div>
  )
}
