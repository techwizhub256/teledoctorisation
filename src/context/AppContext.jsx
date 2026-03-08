import { createContext, useContext, useState, useEffect } from 'react'
import { doctorMain, doctor1, doctor3, dr, consult1, consult2, consult3, consult4, consult5, patient, oldAge } from '../assets/index.js'

const AppContext = createContext(null)

const SAMPLE_APPOINTMENTS = [
  {
    id: 'a1', patientId: 'u1', patientName: 'John Mukasa',
    doctorId: 'd1', doctorName: 'Dr. Sarah Nakato', specialty: 'General Medicine',
    date: '2026-03-10', time: '10:00 AM', type: 'Video Consultation', status: 'confirmed',
    notes: 'Routine checkup and blood pressure review', avatar: doctorMain,
  },
  {
    id: 'a2', patientId: 'u1', patientName: 'John Mukasa',
    doctorId: 'd2', doctorName: 'Dr. Peter Okafor', specialty: 'Cardiology',
    date: '2026-03-14', time: '2:30 PM', type: 'Video Consultation', status: 'pending',
    notes: 'Heart palpitations follow-up', avatar: dr,
  },
  {
    id: 'a3', patientId: 'u1', patientName: 'John Mukasa',
    doctorId: 'd3', doctorName: 'Dr. Amina Hassan', specialty: 'Dermatology',
    date: '2026-02-20', time: '11:00 AM', type: 'Video Consultation', status: 'completed',
    notes: 'Skin rash assessment', avatar: doctor3,
  },
]

const DOCTORS = [
  {
    id: 'd1', name: 'Dr. Sarah Nakato', specialty: 'General Medicine',
    hospital: 'Mulago National Referral Hospital', location: 'Kampala',
    experience: '8 years', rating: 4.9, reviews: 312, fee: 45000, available: true,
    avatar: doctorMain,
    slots: ['9:00 AM', '10:00 AM', '2:00 PM', '4:00 PM'],
    bio: 'Dr. Nakato is a highly experienced general physician with expertise in preventive care and chronic disease management.',
    education: 'MBChB, Makerere University', languages: ['English', 'Luganda', 'Swahili'],
  },
  {
    id: 'd2', name: 'Dr. Peter Okafor', specialty: 'Cardiology',
    hospital: 'International Hospital Kampala', location: 'Kampala',
    experience: '12 years', rating: 4.8, reviews: 198, fee: 80000, available: true,
    avatar: dr,
    slots: ['8:00 AM', '11:00 AM', '3:00 PM'],
    bio: 'Consultant cardiologist specialising in interventional cardiology and heart failure management.',
    education: 'MD, University of Lagos + Fellowship, UK', languages: ['English', 'Igbo'],
  },
  {
    id: 'd3', name: 'Dr. Amina Hassan', specialty: 'Dermatology',
    hospital: 'Case Medical Centre', location: 'Kampala',
    experience: '6 years', rating: 4.7, reviews: 145, fee: 60000, available: false,
    avatar: doctor3,
    slots: ['10:00 AM', '1:00 PM', '5:00 PM'],
    bio: 'Specialist in medical and cosmetic dermatology with focus on tropical skin conditions.',
    education: 'MBChB + MMed Dermatology, Makerere University', languages: ['English', 'Swahili', 'Arabic'],
  },
  {
    id: 'd4', name: 'Dr. Robert Ssemakula', specialty: 'Pediatrics',
    hospital: 'Aga Khan Hospital', location: 'Kampala',
    experience: '10 years', rating: 4.9, reviews: 267, fee: 55000, available: true,
    avatar: consult2,
    slots: ['9:00 AM', '11:30 AM', '2:30 PM', '4:30 PM'],
    bio: 'Pediatric specialist with deep experience in childhood illnesses, immunisations, and child development.',
    education: 'MBChB, MMed Paediatrics, Makerere University', languages: ['English', 'Luganda'],
  },
  {
    id: 'd5', name: 'Dr. Grace Auma', specialty: 'Gynecology',
    hospital: "Women's Hospital International", location: 'Kampala',
    experience: '9 years', rating: 4.8, reviews: 221, fee: 70000, available: true,
    avatar: consult5,
    slots: ['8:30 AM', '10:30 AM', '1:30 PM'],
    bio: 'Obstetrician and gynaecologist focused on maternal health, family planning, and reproductive medicine.',
    education: 'MBChB, MMed Obs & Gyn, Makerere University', languages: ['English', 'Acholi', 'Luganda'],
  },
  {
    id: 'd6', name: 'Dr. James Tumwine', specialty: 'Internal Medicine',
    hospital: 'Mulago National Referral Hospital', location: 'Mbarara',
    experience: '15 years', rating: 4.9, reviews: 389, fee: 65000, available: true,
    avatar: doctor1,
    slots: ['7:30 AM', '9:30 AM', '2:00 PM', '4:00 PM'],
    bio: 'Senior internist with extensive experience in tropical diseases, diabetes management, and HIV care.',
    education: 'MBChB, MMed Internal Medicine, Mbarara University', languages: ['English', 'Runyankore', 'Luganda'],
  },
]

const HEALTH_TIPS = [
  { icon: '💧', text: 'Drink at least 8 glasses of water daily to stay properly hydrated in Uganda\'s climate.' },
  { icon: '🦟', text: 'Sleep under a treated mosquito net every night to prevent malaria.' },
  { icon: '🥦', text: 'Include matoke, beans, and leafy greens in your diet for essential nutrients.' },
  { icon: '🚶', text: '30 minutes of walking daily significantly reduces risk of hypertension.' },
  { icon: '🧴', text: 'Wash hands with soap and water before meals to prevent cholera and typhoid.' },
  { icon: '😴', text: 'Adults need 7–9 hours of quality sleep for immune system health.' },
  { icon: '🩺', text: 'Get a routine health checkup at least once a year, even if feeling well.' },
  { icon: '☀️', text: 'Protect skin from midday sun exposure between 10 AM and 3 PM.' },
]

export function AppProvider({ children }) {
  const [appointments, setAppointments] = useState(() => {
    try { return JSON.parse(localStorage.getItem('td_appointments') || 'null') || SAMPLE_APPOINTMENTS }
    catch { return SAMPLE_APPOINTMENTS }
  })
  const [files, setFiles] = useState(() => {
    try { return JSON.parse(localStorage.getItem('td_files') || '[]') }
    catch { return [] }
  })
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'appointment', msg: 'Your appointment with Dr. Nakato is confirmed for March 10.', read: false, time: '2 hours ago' },
    { id: 2, type: 'tip', msg: 'New health tip: Remember to take your malaria prophylaxis.', read: false, time: '1 day ago' },
    { id: 3, type: 'system', msg: 'Welcome to TeleDoctor Uganda! Complete your profile to get started.', read: true, time: '3 days ago' },
  ])

  useEffect(() => {
    localStorage.setItem('td_appointments', JSON.stringify(appointments))
  }, [appointments])
  useEffect(() => {
    localStorage.setItem('td_files', JSON.stringify(files))
  }, [files])

  const bookAppointment = (appt) => {
    const newAppt = { ...appt, id: 'a_' + Date.now(), status: 'pending' }
    setAppointments(prev => [newAppt, ...prev])
    addNotification({ type: 'appointment', msg: `Appointment request sent to ${appt.doctorName}.` })
    return newAppt
  }

  const cancelAppointment = (id) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'cancelled' } : a))
  }

  const addFile = (file) => {
    setFiles(prev => [file, ...prev])
  }

  const deleteFile = (id) => {
    setFiles(prev => prev.filter(f => f.id !== id))
  }

  const addNotification = (n) => {
    setNotifications(prev => [{ id: Date.now(), ...n, read: false, time: 'Just now' }, ...prev])
  }

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  return (
    <AppContext.Provider value={{
      appointments, bookAppointment, cancelAppointment,
      files, addFile, deleteFile,
      notifications, markAllRead, addNotification,
      doctors: DOCTORS,
      healthTips: HEALTH_TIPS,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
