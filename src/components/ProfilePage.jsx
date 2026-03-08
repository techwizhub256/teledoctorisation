import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { User, Phone, MapPin, Calendar, Droplet, AlertTriangle, Camera, Check, Edit2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    dob: user?.dob || '',
    location: user?.location || '',
    bloodType: user?.bloodType || '',
    allergies: user?.allergies || '',
    bio: user?.bio || '',
    specialty: user?.specialty || '',
    hospital: user?.hospital || '',
    license: user?.license || '',
  })

  const handleSave = () => {
    updateProfile(form)
    setEditing(false)
    toast.success('Profile updated successfully!')
  }

  const Field = ({ label, value, icon: Icon, field, type = 'text', placeholder }) => (
    <div>
      <label style={{ color: '#64748b', fontSize: '0.75rem', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5, fontWeight: 600, letterSpacing: '0.05em' }}>
        {Icon && <Icon size={13} />} {label.toUpperCase()}
      </label>
      {editing ? (
        <input type={type} className="field" value={form[field] || ''} placeholder={placeholder || label}
          onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} />
      ) : (
        <div style={{ color: value ? 'white' : '#475569', fontSize: '0.9rem', fontWeight: value ? 500 : 400 }}>
          {value || `No ${label.toLowerCase()} set`}
        </div>
      )}
    </div>
  )

  return (
    <div style={{ maxWidth: 720 }}>
      {/* Header card */}
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative' }}>
          <img src={user?.avatar} alt={user?.name} style={{ width: 88, height: 88, borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(26,111,232,0.4)' }} />
          <button style={{ position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, background: 'linear-gradient(135deg, #1a6fe8, #0abfa8)', border: 'none', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <Camera size={13} color="white" />
          </button>
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '1.3rem' }}>{user?.name}</h2>
          <p style={{ color: '#64748b', fontSize: '0.85rem', marginTop: 2 }}>{user?.email}</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <span className={`badge ${user?.role === 'doctor' ? 'badge-teal' : 'badge-blue'}`} style={{ textTransform: 'capitalize' }}>
              {user?.role === 'doctor' ? '🩺 Doctor' : '👤 Patient'}
            </span>
            <span className="badge badge-green">
              <span style={{ width: 6, height: 6, background: '#34d399', borderRadius: '50%', display: 'inline-block' }} />
              Active
            </span>
            {user?.joined && <span style={{ color: '#475569', fontSize: '0.75rem', alignSelf: 'center' }}>Joined {user.joined}</span>}
          </div>
        </div>
        <button onClick={() => editing ? handleSave() : setEditing(true)} className={editing ? 'btn-teal' : 'btn-primary'} style={{ padding: '0.6rem 1.2rem' }}>
          {editing ? <><Check size={15} /> Save Changes</> : <><Edit2 size={15} /> Edit Profile</>}
        </button>
      </div>

      {/* Personal info */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', marginBottom: '1.25rem', fontSize: '0.95rem' }}>Personal Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          <Field label="Full Name" value={user?.name} icon={User} field="name" />
          <Field label="Phone Number" value={user?.phone} icon={Phone} field="phone" placeholder="+256 7XX XXX XXX" />
          <Field label="Date of Birth" value={user?.dob} icon={Calendar} field="dob" type="date" />
          <Field label="Location" value={user?.location} icon={MapPin} field="location" placeholder="City, Uganda" />
        </div>
      </div>

      {/* Medical / Professional info */}
      {user?.role === 'patient' ? (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', marginBottom: '1.25rem', fontSize: '0.95rem' }}>Medical Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <Field label="Blood Type" value={user?.bloodType} icon={Droplet} field="bloodType" placeholder="e.g. O+" />
            <Field label="Allergies" value={user?.allergies} icon={AlertTriangle} field="allergies" placeholder="e.g. Penicillin, None" />
          </div>
        </div>
      ) : (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', marginBottom: '1.25rem', fontSize: '0.95rem' }}>Professional Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <Field label="Specialty" value={user?.specialty} icon={null} field="specialty" />
            <Field label="Hospital" value={user?.hospital} icon={null} field="hospital" />
            <Field label="License Number" value={user?.license} icon={null} field="license" />
            <Field label="Experience" value={user?.experience} icon={null} field="experience" placeholder="e.g. 8 years" />
          </div>
        </div>
      )}

      {/* Security */}
      <div className="card">
        <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', marginBottom: '1.25rem', fontSize: '0.95rem' }}>Account & Security</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {[
            { label: 'Email Address', value: user?.email, action: 'Change' },
            { label: 'Password', value: '••••••••', action: 'Update' },
            { label: 'Two-Factor Authentication', value: 'Disabled', action: 'Enable' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{item.label}</div>
                <div style={{ color: 'white', fontSize: '0.9rem', fontWeight: 500, marginTop: 2 }}>{item.value}</div>
              </div>
              <button className="btn-ghost" style={{ padding: '0.35rem 0.85rem', fontSize: '0.78rem' }}>{item.action}</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
