import { createContext, useContext, useState, useEffect } from 'react'
import { consult1, doctorMain } from '../assets/index.js'

const AuthContext = createContext(null)

const DEMO_USERS = [
  {
    id: 'u1',
    name: 'John Mukasa',
    email: 'john@teledoctor.ug',
    password: 'Patient@123',
    role: 'patient',
    phone: '+256 701 234 567',
    dob: '1990-03-15',
    bloodType: 'O+',
    allergies: 'Penicillin',
    location: 'Kampala, Uganda',
    avatar: consult1,
    joined: '2024-01-10',
  },
  {
    id: 'd1',
    name: 'Dr. Sarah Nakato',
    email: 'sarah@teledoctor.ug',
    password: 'Doctor@123',
    role: 'doctor',
    phone: '+256 752 987 654',
    specialty: 'General Medicine',
    hospital: 'Mulago National Referral Hospital',
    location: 'Kampala, Uganda',
    experience: '8 years',
    license: 'UMC-2016-04821',
    avatar: doctorMain,
    rating: 4.9,
    patients: 1247,
    joined: '2023-06-01',
  }
]

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('td_user')
      if (saved) setUser(JSON.parse(saved))
    } catch {}
    setLoading(false)
  }, [])

  const getUsers = () => {
    try {
      const stored = JSON.parse(localStorage.getItem('td_users') || '[]')
      return [...DEMO_USERS, ...stored]
    } catch { return DEMO_USERS }
  }

  const login = (email, password) => {
    const users = getUsers()
    const found = users.find(u => u.email === email && u.password === password)
    if (!found) return { error: 'Invalid email or password.' }
    const { password: _, ...safe } = found
    setUser(safe)
    localStorage.setItem('td_user', JSON.stringify(safe))
    return { user: safe }
  }

  const register = (data) => {
    const users = getUsers()
    if (users.find(u => u.email === data.email)) return { error: 'Email already registered.' }
    const newUser = {
      id: 'u_' + Date.now(),
      ...data,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=1a6fe8&color=fff&size=150`,
      joined: new Date().toISOString().split('T')[0],
    }
    const stored = JSON.parse(localStorage.getItem('td_users') || '[]')
    stored.push(newUser)
    localStorage.setItem('td_users', JSON.stringify(stored))
    const { password: _, ...safe } = newUser
    setUser(safe)
    localStorage.setItem('td_user', JSON.stringify(safe))
    return { user: safe }
  }

  const updateProfile = (updates) => {
    const updated = { ...user, ...updates }
    setUser(updated)
    localStorage.setItem('td_user', JSON.stringify(updated))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('td_user')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
