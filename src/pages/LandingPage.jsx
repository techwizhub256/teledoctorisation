import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  bgHero, smartHealth, digitize, brand,
  doctorMain, doctor1, doctor3, dr,
  consult1, consult2, consult3, consult4, consult5,
  patient, oldAge, register, myPictures, teleMobile,
  demoVideo, demoCopyVideo, consultVideo, latestVideo, bgVideo, digitizingVideo,
} from '../assets/index.js'
import {
  Eye, EyeOff, Heart, Shield, Video, Clock,
  ChevronRight, ChevronLeft, Star, Phone, MapPin, ArrowRight, Play, Pause, X, List,
} from 'lucide-react'

const HERO_SLIDES = [
  { img: consult1,  video: null,         caption: 'Consult from home — anytime, anywhere' },
  { img: consult2,  video: consultVideo, caption: 'Connect with verified Ugandan doctors' },
  { img: patient,   video: null,         caption: 'Healthcare built for every Ugandan' },
  { img: oldAge,    video: latestVideo,  caption: 'Care for all ages, all locations' },
  { img: consult3,  video: null,         caption: 'Easy consultation on any device' },
]

const FEATURES = [
  { icon: Video,   title: 'HD Video Consultations',  desc: 'Crystal-clear calls with top specialists from phone, tablet or laptop.', color: '#1a6fe8', img: consult4 },
  { icon: Shield,  title: 'Secure & Confidential',   desc: 'End-to-end encrypted. Your records stay private, always.',                color: '#0abfa8', img: register },
  { icon: Clock,   title: '24/7 AI Health Support',  desc: 'MedBot answers your health questions instantly, day or night.',           color: '#f5a623', img: teleMobile },
  { icon: Heart,   title: 'Continuous Follow-Up',    desc: 'Doctors track your progress and adjust treatment as needed.',             color: '#ec4899', img: consult5 },
]

const STATS = [
  { value: '12,400+', label: 'Patients Treated' },
  { value: '180+',    label: 'Verified Doctors' },
  { value: '98.2%',   label: 'Satisfaction Rate' },
  { value: '4.2 min', label: 'Avg. Wait Time' },
]

const TESTIMONIALS = [
  { name: 'Nakayima Rose',   location: 'Kampala', text: 'I connected with a cardiologist within minutes. No travel, no waiting room. TeleDoctor changed how my family handles healthcare.', rating: 5, img: consult2 },
  { name: 'Ssemakula Brian', location: 'Jinja',   text: 'As someone in Jinja with limited access to specialists, this platform has been a lifeline for me and my children.', rating: 5, img: consult1 },
  { name: 'Akello Grace',    location: 'Gulu',    text: 'The MedBot gave me the right information at 2 AM when I was worried about my daughter\'s fever. Truly lifesaving.', rating: 5, img: oldAge },
]

const DOCTORS_PREVIEW = [
  { name: 'Dr. Sarah Nakato',  spec: 'General Medicine',  rating: 4.9, img: doctorMain, available: true  },
  { name: 'Dr. Peter Okafor',  spec: 'Cardiology',        rating: 4.8, img: dr,         available: true  },
  { name: 'Dr. James Tumwine', spec: 'Internal Medicine', rating: 4.9, img: doctor1,    available: true  },
]

// 4-video demo playlist — all your uploaded telemedicine videos
const DEMO_PLAYLIST = [
  {
    key: 'demo',
    title: 'TeleDoctor Platform Overview',
    desc: 'See how TeleDoctor connects patients with verified Ugandan doctors via secure HD video.',
    duration: '2:14',
    thumb: consult1,
    tag: 'Platform Demo',
  },
  {
    key: 'consult',
    title: 'Consultation Made Easy',
    desc: 'Watch how a real consultation flows — from booking to diagnosis in minutes.',
    duration: '1:48',
    thumb: consult2,
    tag: 'How It Works',
  },
  {
    key: 'digitizing',
    title: 'Digitizing Health in Uganda',
    desc: 'How TeleDoctor is transforming healthcare access for millions of Ugandans through technology.',
    duration: '3:05',
    thumb: doctorMain,
    tag: 'Our Mission',
  },
  {
    key: 'latest',
    title: 'Latest Features — 2026 Update',
    desc: 'AI MedBot, speech-to-text, file sharing, and more — see what\'s new on TeleDoctor.',
    duration: '1:32',
    thumb: oldAge,
    tag: 'New Features',
  },
]

export default function LandingPage() {
  const { login, register: registerUser, user } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState(null)
  const [role, setRole] = useState('patient')
  const [heroIdx, setHeroIdx] = useState(0)
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', specialty: '' })
  const [showVideo, setShowVideo] = useState(false)
  const [activeVideo, setActiveVideo] = useState(0)
  const [videoPaused, setVideoPaused] = useState(false)
  const [showPlaylist, setShowPlaylist] = useState(true)
  const modalVideoRef = useRef(null)

  useEffect(() => {
    if (user) navigate(user.role === 'doctor' ? '/doctor' : '/patient')
  }, [user])

  useEffect(() => {
    const t = setInterval(() => setHeroIdx(i => (i + 1) % HERO_SLIDES.length), 4500)
    return () => clearInterval(t)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 550))
    if (mode === 'login') {
      const res = login(form.email, form.password)
      if (res.error) { setError(res.error); setLoading(false); return }
      navigate(res.user.role === 'doctor' ? '/doctor' : '/patient')
    } else {
      if (!form.name || !form.email || !form.password) { setError('Please fill all required fields.'); setLoading(false); return }
      if (form.password.length < 8) { setError('Password must be at least 8 characters.'); setLoading(false); return }
      const res = registerUser({ ...form, role })
      if (res.error) { setError(res.error); setLoading(false); return }
      navigate(res.user.role === 'doctor' ? '/doctor' : '/patient')
    }
    setLoading(false)
  }

  const getVideoSrc = (idx) => {
    const map = {
      demo:       demoVideo,
      consult:    consultVideo,
      digitizing: digitizingVideo,
      latest:     latestVideo,
    }
    return map[DEMO_PLAYLIST[idx]?.key] || demoVideo
  }

  const toggleVideoPlay = () => {
    const v = modalVideoRef.current
    if (!v) return
    if (v.paused) { v.play(); setVideoPaused(false) } else { v.pause(); setVideoPaused(true) }
  }

  const switchVideo = (idx) => {
    setActiveVideo(idx)
    setVideoPaused(false)
    setTimeout(() => {
      if (modalVideoRef.current) { modalVideoRef.current.load(); modalVideoRef.current.play() }
    }, 50)
  }

  return (
    <div className="grain" style={{ minHeight: '100vh', background: '#010812', fontFamily: 'DM Sans, sans-serif', overflowX: 'hidden' }}>

      {/* NAV */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, backdropFilter: 'blur(20px)', background: 'rgba(1,8,18,0.88)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg, #1a6fe8, #0abfa8)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Heart size={20} color="white" />
            </div>
            <div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '1.15rem', color: 'white' }}>TeleDoctor</div>
              <div style={{ fontSize: '0.6rem', color: '#475569', letterSpacing: '0.15em', fontWeight: 600 }}>UGANDA</div>
            </div>
          </div>
          <div className="hidden md:flex" style={{ gap: '2rem' }}>
            {[
              { label: 'Services', id: 'services' },
              { label: 'Doctors', id: 'doctors' },
              { label: 'About',   id: 'about'   },
              { label: 'Contact', id: 'contact'  },
            ].map(({ label, id }) => (
              <a key={id} href={`#${id}`}
                onClick={e => {
                  e.preventDefault()
                  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                style={{ color: '#64748b', fontSize: '0.875rem', textDecoration: 'none', fontWeight: 500, transition: 'color 0.18s', cursor: 'pointer' }}
                onMouseEnter={e => e.target.style.color = 'white'}
                onMouseLeave={e => e.target.style.color = '#64748b'}>
                {label}
              </a>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-ghost" onClick={() => setMode('login')}>Sign In</button>
            <button className="btn-primary" onClick={() => setMode('register')}>Get Started <ArrowRight size={15} /></button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ minHeight: '100vh', paddingTop: '4.5rem', position: 'relative', overflow: 'hidden' }}>
        {/* Animated BG — looping ambient video + image fallback */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          <video
            autoPlay muted loop playsInline
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.18 }}
          >
            <source src={bgVideo} type="video/mp4" />
            {/* image fallback if video fails */}
            {HERO_SLIDES.map((s, i) => (
              <img key={i} src={s.img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: heroIdx === i ? 0.18 : 0, transition: 'opacity 1.4s ease' }} />
            ))}
          </video>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(1,8,18,0.95) 40%, rgba(1,8,18,0.65) 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(at 25% 50%, rgba(26,111,232,0.13) 0, transparent 65%)' }} />
        </div>

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1280, margin: '0 auto', padding: '5rem 1.5rem 3rem', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: '4rem', alignItems: 'center' }}>
          {/* Left */}
          <div className="anim-fade-up">
            <div className="badge badge-teal" style={{ width: 'fit-content', marginBottom: '1.25rem' }}>
              <span style={{ width: 7, height: 7, background: '#2dd4bf', borderRadius: '50%', display: 'inline-block' }} />
              Uganda's #1 Telehealth Platform
            </div>
            <h1 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: 'clamp(2.3rem,4vw,3.7rem)', lineHeight: 1.08, color: 'white', marginBottom: '1.5rem', letterSpacing: '-0.025em' }}>
              Healthcare That<br />
              Comes <span className="grad-text">To You,</span><br />
              Anywhere in Uganda
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '1.05rem', lineHeight: 1.75, maxWidth: 490, marginBottom: '2.25rem' }}>
              Connect with verified Ugandan doctors in minutes via secure HD video. No queues, no travel — quality care at your fingertips.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: '2.5rem' }}>
              <button className="btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem' }} onClick={() => setMode('register')}>
                Book Consultation <ArrowRight size={17} />
              </button>
              <button onClick={() => setShowVideo(true)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.85rem 1.5rem', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, cursor: 'pointer', color: 'white', fontSize: '0.95rem', fontWeight: 500, transition: 'all 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}>
                <span style={{ width: 34, height: 34, background: 'linear-gradient(135deg,#1a6fe8,#0abfa8)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Play size={14} color="white" style={{ marginLeft: 2 }} />
                </span>
                Watch Demo
              </button>
            </div>
            {/* Social proof */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ display: 'flex' }}>
                {[consult1, consult2, patient].map((img, i) => (
                  <img key={i} src={img} alt="" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', border: '2px solid #010812', marginLeft: i > 0 ? -10 : 0 }} />
                ))}
              </div>
              <div>
                <div style={{ display: 'flex', gap: 2 }}>
                  {[...Array(5)].map((_, i) => <Star key={i} size={13} fill="#f5a623" color="#f5a623" />)}
                </div>
                <div style={{ color: '#64748b', fontSize: '0.78rem', marginTop: 2 }}>Trusted by 12,000+ Ugandans</div>
              </div>
            </div>
          </div>

          {/* Right collage */}
          <div className="hidden lg:block anim-slide-left" style={{ position: 'relative', height: 560 }}>
            {/* Main image/video — switches with slide */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 60, height: 390, borderRadius: 22, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
              {HERO_SLIDES.map((s, i) => (
                s.video ? (
                  <video key={i} autoPlay muted loop playsInline
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: heroIdx === i ? 1 : 0, transition: 'opacity 1.2s ease' }}>
                    <source src={s.video} type="video/mp4" />
                  </video>
                ) : (
                  <img key={i} src={s.img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: heroIdx === i ? 1 : 0, transition: 'opacity 1.2s ease' }} />
                )
              ))}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(1,8,18,0.8) 0%, transparent 55%)' }} />
              <div style={{ position: 'absolute', bottom: 16, left: 16, right: 16 }}>
                <div className="glass" style={{ borderRadius: 11, padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="online-dot" />
                  <span style={{ color: '#e2e8f0', fontSize: '0.8rem' }}>{HERO_SLIDES[heroIdx].caption}</span>
                </div>
              </div>
            </div>
            {/* Small secondary — LATEST.mp4 looping */}
            <div style={{ position: 'absolute', bottom: 0, right: 0, width: 210, height: 190, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 24px 60px rgba(0,0,0,0.7)' }}>
              <video autoPlay muted loop playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }}>
                <source src={latestVideo} type="video/mp4" />
                <img src={teleMobile} alt="Mobile app" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </video>
            </div>
            {/* Floating rating */}
            <div className="glass glow-blue" style={{ position: 'absolute', top: 16, right: 8, borderRadius: 13, padding: '0.8rem 1.1rem', textAlign: 'center' }}>
              <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>4.9★</div>
              <div style={{ color: '#64748b', fontSize: '0.65rem' }}>Doctor Rating</div>
            </div>
            {/* Doctors-available badge */}
            <div style={{ position: 'absolute', bottom: 205, left: -14, background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.28)', borderRadius: 999, padding: '0.42rem 1rem', display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ width: 8, height: 8, background: '#34d399', borderRadius: '50%', animation: 'pulse-anim 1.4s ease-in-out infinite' }} />
              <span style={{ color: '#34d399', fontSize: '0.73rem', fontWeight: 700 }}>Doctors Available Now</span>
            </div>
            {/* Slide dots */}
            <div style={{ position: 'absolute', bottom: -22, left: 0, display: 'flex', gap: 6 }}>
              {HERO_SLIDES.map((_, i) => (
                <button key={i} onClick={() => setHeroIdx(i)} style={{ width: heroIdx === i ? 22 : 7, height: 7, borderRadius: 999, background: heroIdx === i ? '#1a6fe8' : 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', transition: 'all 0.3s', padding: 0 }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{ borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)', padding: '3rem 0' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1.5rem' }}>
          {STATS.map((s, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '2.2rem', fontWeight: 800, color: 'white' }}>{s.value}</div>
              <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* VIDEO SHOWCASE */}
      <section style={{ padding: '6rem 0' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5rem', alignItems: 'center' }}>
          {/* Thumbnail — plays consultVideo preview, click opens full DEMO modal */}
          <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', cursor: 'pointer', boxShadow: '0 30px 80px rgba(0,0,0,0.5)' }} onClick={() => setShowVideo(true)}>
            <video autoPlay muted loop playsInline style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }}>
              <source src={consultVideo} type="video/mp4" />
              <img src={smartHealth} alt="Demo preview" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }} />
            </video>
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(1,8,18,0.38)' }} />
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }}>
              <div style={{ width: 72, height: 72, background: 'rgba(26,111,232,0.88)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 18px rgba(26,111,232,0.18)' }}>
                <Play size={28} color="white" style={{ marginLeft: 4 }} />
              </div>
            </div>
            <div style={{ position: 'absolute', bottom: 14, left: 14, background: 'rgba(0,0,0,0.65)', borderRadius: 7, padding: '0.38rem 0.8rem', color: 'white', fontSize: '0.76rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 7, height: 7, background: '#ef4444', borderRadius: '50%' }} />
              Watch TeleDoctor in Action
            </div>
          </div>
          {/* Copy */}
          <div>
            <div className="badge badge-blue" style={{ width: 'fit-content', marginBottom: '1rem' }}>How It Works</div>
            <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '2.1rem', fontWeight: 800, color: 'white', lineHeight: 1.15, marginBottom: '1.25rem' }}>
              See TeleDoctor Transform Healthcare
            </h2>
            <p style={{ color: '#94a3b8', lineHeight: 1.75, marginBottom: '1.75rem' }}>
              Watch how thousands of Ugandans are accessing world-class healthcare without leaving their homes — from Kampala to Gulu, Mbarara to Jinja.
            </p>
            {[
              { n: '01', t: 'Create Your Account', d: 'Register in under 60 seconds — free, with no commitments.' },
              { n: '02', t: 'Choose Your Doctor',  d: 'Browse verified specialists, read reviews, check availability.' },
              { n: '03', t: 'Start Your Session',  d: 'Join the HD video call and receive expert care instantly.' },
            ].map(s => (
              <div key={s.n} style={{ display: 'flex', gap: 14, marginBottom: '1.1rem', alignItems: 'flex-start' }}>
                <div style={{ width: 36, height: 36, background: 'rgba(26,111,232,0.1)', border: '1px solid rgba(26,111,232,0.22)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.68rem', fontWeight: 700, color: '#60a5fa' }}>{s.n}</span>
                </div>
                <div>
                  <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '0.9rem' }}>{s.t}</div>
                  <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: 3 }}>{s.d}</div>
                </div>
              </div>
            ))}
            <button className="btn-primary" style={{ marginTop: '0.5rem' }} onClick={() => setMode('register')}>
              Get Started Free <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="services" style={{ padding: '4rem 0 6rem', background: 'rgba(255,255,255,0.01)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <div className="badge badge-teal" style={{ width: 'fit-content', margin: '0 auto 1rem' }}>Why TeleDoctor</div>
            <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '2.3rem', fontWeight: 800, color: 'white' }}>Healthcare Reimagined for Uganda</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: '1.5rem' }}>
            {FEATURES.map((f, i) => (
              <div key={i} className="doctor-card" style={{ overflow: 'hidden' }}>
                <div style={{ height: 180, overflow: 'hidden', position: 'relative' }}>
                  <img src={f.img} alt={f.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.45s ease' }}
                    onMouseEnter={e => e.target.style.transform = 'scale(1.06)'}
                    onMouseLeave={e => e.target.style.transform = 'scale(1)'} />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(1,8,18,0.88) 0%, transparent 55%)' }} />
                  <div style={{ position: 'absolute', bottom: 12, left: 14, width: 38, height: 38, background: `${f.color}20`, border: `1px solid ${f.color}40`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <f.icon size={19} color={f.color} />
                  </div>
                </div>
                <div style={{ padding: '1.1rem' }}>
                  <h3 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '0.95rem', marginBottom: '0.4rem' }}>{f.title}</h3>
                  <p style={{ color: '#64748b', fontSize: '0.82rem', lineHeight: 1.65 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DOCTORS */}
      <section id="doctors" style={{ padding: '4rem 0 6rem' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '2rem', fontWeight: 800, color: 'white' }}>Meet Our Doctors</h2>
              <p style={{ color: '#64748b', marginTop: '0.4rem' }}>All verified by the Uganda Medical Council</p>
            </div>
            <button className="btn-ghost" onClick={() => setMode('register')}>View All 180+ Doctors <ChevronRight size={15} /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1.5rem' }}>
            {DOCTORS_PREVIEW.map((doc, i) => (
              <div key={i} className="doctor-card">
                <div style={{ height: 268, overflow: 'hidden', position: 'relative' }}>
                  <img src={doc.img} alt={doc.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(1,8,18,0.92) 0%, transparent 52%)' }} />
                  <div style={{ position: 'absolute', top: 12, right: 12 }}>
                    <span className="badge badge-green">● Available</span>
                  </div>
                  <div style={{ position: 'absolute', bottom: 14, left: 14, right: 14 }}>
                    <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', fontSize: '1.05rem' }}>{doc.name}</div>
                    <div style={{ color: '#0abfa8', fontSize: '0.78rem', marginTop: 2 }}>{doc.spec}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 6 }}>
                      {[...Array(5)].map((_, j) => <Star key={j} size={12} fill="#f5a623" color="#f5a623" />)}
                      <span style={{ color: '#fbbf24', fontSize: '0.78rem', fontWeight: 700, marginLeft: 3 }}>{doc.rating}</span>
                    </div>
                  </div>
                </div>
                <div style={{ padding: '0.9rem 1rem' }}>
                  <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setMode('register')}>
                    Book Consultation
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FULL-WIDTH IMAGE BREAK */}
      <section id="about" style={{ height: 420, position: 'relative', overflow: 'hidden' }}>
        <img src={digitize} alt="TeleDoctor platform" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(1,8,18,0.94) 38%, rgba(1,8,18,0.5) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', paddingLeft: '8vw' }}>
          <div style={{ maxWidth: 540 }}>
            <div className="badge badge-amber" style={{ marginBottom: '1.25rem', width: 'fit-content' }}>Uganda's Digital Health Future</div>
            <h2 style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: 'clamp(1.7rem,3vw,2.6rem)', color: 'white', lineHeight: 1.15, marginBottom: '1rem' }}>
              Connecting Every Ugandan to Quality Healthcare
            </h2>
            <p style={{ color: '#94a3b8', lineHeight: 1.75, marginBottom: '1.5rem' }}>
              Whether you're in Kampala or Kabale, Arua or Mbale — a verified doctor is just a click away.
            </p>
            <button className="btn-primary" style={{ padding: '0.85rem 2rem' }} onClick={() => setMode('register')}>
              Join Today — It's Free <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding: '6rem 0' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '2rem', fontWeight: 800, color: 'white' }}>Loved by Ugandans</h2>
            <p style={{ color: '#64748b', marginTop: '0.5rem' }}>Real stories from real patients across the country</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '1.5rem' }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden', paddingTop: 0 }}>
                <div style={{ height: 140, borderRadius: '12px 12px 0 0', overflow: 'hidden', margin: '-1.5rem -1.5rem 0' }}>
                  <img src={t.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ height: 140, marginTop: -140, background: 'linear-gradient(to top, rgba(1,8,18,1) 0%, transparent 70%)', position: 'relative', zIndex: 1 }} />
                </div>
                <div style={{ display: 'flex', gap: 3, marginTop: 6 }}>
                  {[...Array(t.rating)].map((_, j) => <Star key={j} size={14} fill="#f5a623" color="#f5a623" />)}
                </div>
                <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.75, flex: 1 }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 38, height: 38, background: 'linear-gradient(135deg,#1a6fe8,#0abfa8)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '0.88rem', flexShrink: 0 }}>
                    {t.name[0]}
                  </div>
                  <div>
                    <div style={{ color: 'white', fontWeight: 700, fontSize: '0.85rem', fontFamily: 'Sora, sans-serif' }}>{t.name}</div>
                    <div style={{ color: '#64748b', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <MapPin size={11} /> {t.location}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA WITH BACKGROUND IMAGE */}
      <section id="contact" style={{ padding: '5rem 0', position: 'relative', overflow: 'hidden' }}>
        <video autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.12 }}>
          <source src={latestVideo} type="video/mp4" />
          <img src={myPictures} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.14 }} />
        </video>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(1,8,18,0.97) 0%, rgba(1,8,18,0.92) 100%)' }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 800, margin: '0 auto', textAlign: 'center', padding: '0 1.5rem' }}>
          <div style={{ background: 'linear-gradient(135deg,rgba(26,111,232,0.12),rgba(10,191,168,0.08))', border: '1px solid rgba(26,111,232,0.2)', borderRadius: 24, padding: '4rem 2rem' }}>
            <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: 'clamp(1.8rem,3vw,2.5rem)', fontWeight: 800, color: 'white', marginBottom: '1rem' }}>
              Ready to Transform Your Healthcare?
            </h2>
            <p style={{ color: '#94a3b8', marginBottom: '2rem', fontSize: '1.05rem', lineHeight: 1.7 }}>
              Join thousands of Ugandans accessing quality healthcare from home.
            </p>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn-primary" style={{ padding: '0.9rem 2.5rem', fontSize: '1rem' }} onClick={() => setMode('register')}>
                Create Free Account <ArrowRight size={17} />
              </button>
              <button className="btn-ghost" style={{ padding: '0.9rem 2.5rem', fontSize: '1rem' }}>
                <Phone size={15} /> Call: +256 800 123 456
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '3rem 1.5rem' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg,#1a6fe8,#0abfa8)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Heart size={17} color="white" />
            </div>
            <div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white' }}>TeleDoctor Uganda</div>
              <div style={{ color: '#475569', fontSize: '0.7rem' }}>© 2026 · Licensed by the Uganda Medical Council</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            {['Privacy', 'Terms', 'Contact', 'Help'].map(l => (
              <a key={l} href="#" style={{ color: '#475569', fontSize: '0.8rem', textDecoration: 'none' }}>{l}</a>
            ))}
          </div>
        </div>
      </footer>

      {/* ═══ VIDEO MODAL — 4-video playlist ═══ */}
      {showVideo && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.97)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={e => e.target === e.currentTarget && setShowVideo(false)}>
          <div className="anim-fade-up" style={{ width: '100%', maxWidth: 1100, position: 'relative', display: 'flex', gap: 0, borderRadius: 18, overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,0.9)', background: '#010812', border: '1px solid rgba(255,255,255,0.07)' }}>

            {/* Close */}
            <button onClick={() => setShowVideo(false)} style={{ position: 'absolute', top: 12, right: 12, zIndex: 10, background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
              <X size={17} />
            </button>

            {/* Left — video player */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              {/* Video */}
              <div style={{ position: 'relative', aspectRatio: '16/9', background: '#000', overflow: 'hidden' }}>
                <video
                  ref={modalVideoRef}
                  key={activeVideo}
                  autoPlay playsInline
                  onEnded={() => switchVideo((activeVideo + 1) % DEMO_PLAYLIST.length)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}>
                  <source src={getVideoSrc(activeVideo)} type="video/mp4" />
                </video>
                {/* play/pause overlay */}
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} onClick={toggleVideoPlay}>
                  {videoPaused && (
                    <div style={{ width: 68, height: 68, background: 'rgba(26,111,232,0.88)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 20px rgba(26,111,232,0.18)' }}>
                      <Play size={30} color="white" style={{ marginLeft: 4 }} />
                    </div>
                  )}
                </div>
                {/* bottom gradient */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, background: 'linear-gradient(to top, rgba(1,8,18,0.9), transparent)', pointerEvents: 'none' }} />
                {/* video counter */}
                <div style={{ position: 'absolute', bottom: 14, left: 14, background: 'rgba(0,0,0,0.65)', borderRadius: 7, padding: '0.3rem 0.7rem', color: 'white', fontSize: '0.72rem', fontWeight: 600 }}>
                  {activeVideo + 1} / {DEMO_PLAYLIST.length}
                </div>
                {/* Prev/Next */}
                {activeVideo > 0 && (
                  <button onClick={() => switchVideo(activeVideo - 1)} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '50%', width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
                    <ChevronLeft size={18} />
                  </button>
                )}
                {activeVideo < DEMO_PLAYLIST.length - 1 && (
                  <button onClick={() => switchVideo(activeVideo + 1)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '50%', width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}>
                    <ChevronRight size={18} />
                  </button>
                )}
              </div>

              {/* Now playing info */}
              <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                      <span style={{ background: 'rgba(26,111,232,0.2)', border: '1px solid rgba(26,111,232,0.35)', borderRadius: 999, padding: '0.18rem 0.6rem', color: '#60a5fa', fontSize: '0.65rem', fontWeight: 700 }}>
                        {DEMO_PLAYLIST[activeVideo].tag}
                      </span>
                      <span style={{ color: '#475569', fontSize: '0.68rem' }}>{DEMO_PLAYLIST[activeVideo].duration}</span>
                    </div>
                    <div style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, color: 'white', fontSize: '1rem' }}>{DEMO_PLAYLIST[activeVideo].title}</div>
                    <p style={{ color: '#64748b', fontSize: '0.78rem', marginTop: 4, lineHeight: 1.5 }}>{DEMO_PLAYLIST[activeVideo].desc}</p>
                  </div>
                  <button onClick={toggleVideoPlay} style={{ flexShrink: 0, width: 40, height: 40, background: 'rgba(26,111,232,0.15)', border: '1px solid rgba(26,111,232,0.3)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#60a5fa' }}>
                    {videoPaused ? <Play size={16} style={{ marginLeft: 2 }} /> : <Pause size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Right — playlist */}
            <div style={{ width: 280, borderLeft: '1px solid rgba(255,255,255,0.07)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
              <div style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <List size={15} color="#64748b" />
                <span style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, color: 'white', fontSize: '0.85rem' }}>Playlist</span>
                <span style={{ color: '#475569', fontSize: '0.72rem', marginLeft: 'auto' }}>{DEMO_PLAYLIST.length} videos</span>
              </div>
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {DEMO_PLAYLIST.map((v, i) => (
                  <div key={i} onClick={() => switchVideo(i)} style={{
                    padding: '0.85rem 1rem', cursor: 'pointer', display: 'flex', gap: 10, alignItems: 'flex-start',
                    background: activeVideo === i ? 'rgba(26,111,232,0.12)' : 'transparent',
                    borderLeft: activeVideo === i ? '3px solid #1a6fe8' : '3px solid transparent',
                    transition: 'all 0.18s',
                  }}
                    onMouseEnter={e => { if (activeVideo !== i) e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
                    onMouseLeave={e => { if (activeVideo !== i) e.currentTarget.style.background = 'transparent' }}>
                    {/* Thumbnail */}
                    <div style={{ width: 72, height: 48, borderRadius: 7, overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                      <img src={v.thumb} alt={v.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      {activeVideo === i && (
                        <div style={{ position: 'absolute', inset: 0, background: 'rgba(26,111,232,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <div style={{ width: 18, height: 18, background: 'rgba(255,255,255,0.9)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Play size={9} color="#1a6fe8" style={{ marginLeft: 1 }} />
                          </div>
                        </div>
                      )}
                    </div>
                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ color: activeVideo === i ? 'white' : '#94a3b8', fontSize: '0.78rem', fontWeight: 600, fontFamily: 'Sora,sans-serif', lineHeight: 1.35, marginBottom: 4 }}>{v.title}</div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span style={{ color: '#475569', fontSize: '0.65rem', background: 'rgba(255,255,255,0.05)', borderRadius: 4, padding: '1px 5px' }}>{v.tag}</span>
                        <span style={{ color: '#475569', fontSize: '0.65rem' }}>{v.duration}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ padding: '0.85rem 1rem', borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
                <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: '0.82rem' }} onClick={() => { setShowVideo(false); setMode('register') }}>
                  Get Started — It's Free <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AUTH MODAL */}
      {mode && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(12px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={e => e.target === e.currentTarget && setMode(null)}>
          <div className="glass anim-fade-up" style={{ width: '100%', maxWidth: 440, borderRadius: 22, padding: '2rem', maxHeight: '92vh', overflowY: 'auto' }}>
            {/* Header image */}
            <div style={{ height: 108, borderRadius: 14, overflow: 'hidden', margin: '-2rem -2rem 1.5rem', position: 'relative' }}>
              <img src={brand} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(1,8,18,0.2), rgba(1,8,18,0.88))' }} />
              <div style={{ position: 'absolute', bottom: 14, left: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 38, height: 38, background: 'linear-gradient(135deg,#1a6fe8,#0abfa8)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Heart size={18} color="white" />
                </div>
                <div>
                  <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, color: 'white', fontSize: '1rem' }}>TeleDoctor</div>
                  <div style={{ color: '#94a3b8', fontSize: '0.68rem' }}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</div>
                </div>
              </div>
            </div>

            {mode === 'login' && (
              <div style={{ background: 'rgba(26,111,232,0.08)', border: '1px solid rgba(26,111,232,0.18)', borderRadius: 10, padding: '0.65rem 1rem', marginBottom: '1.25rem', fontSize: '0.78rem', color: '#93c5fd', lineHeight: 1.55 }}>
                <strong>Demo:</strong> john@teledoctor.ug / Patient@123 &nbsp;|&nbsp; sarah@teledoctor.ug / Doctor@123
              </div>
            )}

            {mode === 'register' && (
              <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 4, marginBottom: '1.25rem' }}>
                {['patient', 'doctor'].map(r => (
                  <button key={r} onClick={() => setRole(r)} style={{ flex: 1, padding: '0.5rem', borderRadius: 8, border: 'none', cursor: 'pointer', fontFamily: 'Sora, sans-serif', fontSize: '0.85rem', fontWeight: 600, transition: 'all 0.18s', background: role === r ? 'linear-gradient(135deg,#1a6fe8,#1558c8)' : 'transparent', color: role === r ? 'white' : '#64748b' }}>
                    {r === 'patient' ? '👤 Patient' : '🩺 Doctor'}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {mode === 'register' && (
                <div>
                  <label style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: 5, display: 'block', fontWeight: 600, letterSpacing: '0.05em' }}>FULL NAME *</label>
                  <input className="field" placeholder="e.g. John Mukasa" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
              )}
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: 5, display: 'block', fontWeight: 600, letterSpacing: '0.05em' }}>EMAIL ADDRESS *</label>
                <input className="field" type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>
              <div>
                <label style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: 5, display: 'block', fontWeight: 600, letterSpacing: '0.05em' }}>PASSWORD *</label>
                <div style={{ position: 'relative' }}>
                  <input className="field" type={showPw ? 'text' : 'password'} placeholder={mode === 'register' ? 'Min. 8 characters' : '••••••••'} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} style={{ paddingRight: '2.75rem' }} />
                  <button type="button" onClick={() => setShowPw(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              {mode === 'register' && (
                <>
                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: 5, display: 'block', fontWeight: 600, letterSpacing: '0.05em' }}>PHONE NUMBER</label>
                    <input className="field" placeholder="+256 7XX XXX XXX" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                  </div>
                  {role === 'doctor' && (
                    <div>
                      <label style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: 5, display: 'block', fontWeight: 600, letterSpacing: '0.05em' }}>SPECIALTY</label>
                      <select className="field" value={form.specialty} onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))}>
                        <option value="">Select specialty…</option>
                        {['General Medicine','Pediatrics','Cardiology','Dermatology','Gynecology','Internal Medicine','Surgery','Psychiatry','Ophthalmology'].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              )}
              {error && (
                <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)', borderRadius: 9, padding: '0.6rem 0.9rem', color: '#f87171', fontSize: '0.8rem' }}>{error}</div>
              )}
              <button type="submit" className="btn-primary" style={{ padding: '0.82rem', fontSize: '0.95rem', justifyContent: 'center', marginTop: '0.2rem' }} disabled={loading}>
                {loading ? (
                  <span style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                    <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                    {mode === 'login' ? 'Signing in…' : 'Creating account…'}
                  </span>
                ) : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '1.25rem', color: '#64748b', fontSize: '0.83rem' }}>
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
                style={{ color: '#60a5fa', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}>
                {mode === 'login' ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse-anim { 0%,100%{opacity:1} 50%{opacity:0.3} }
        select option { background:#010812; color:white; }
        @media(max-width:1023px){
          section > div[style*="grid-template-columns: minmax(0,1fr) minmax(0,1fr)"],
          section > div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns:1fr !important; }
        }
        @media(max-width:640px){
          section > div[style*="grid-template-columns: repeat(4"] { grid-template-columns:repeat(2,1fr) !important; }
        }
      `}</style>
    </div>
  )
}
