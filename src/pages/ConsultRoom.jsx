import { useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { doctorMain, consult1 } from '../assets/index.js'
import {
  Mic, MicOff, Video, VideoOff, Phone, MessageSquare,
  Heart, Clock, Send, Download, X, ChevronLeft,
  Mic2, Loader, FileText, Copy, Check, Maximize2, Minimize2,
} from 'lucide-react'

// ── AI reply system ──────────────────────────────────────────────────────────
const DOCTOR_SYSTEM = `You are Dr. Sarah Nakato, a warm professional Ugandan doctor in a live telemedicine chat.
Reply as a real doctor would during a video call — naturally, concisely, with clinical care.
Ask follow-up questions. Keep replies under 3 sentences. Be empathetic and Uganda-context aware.`

const PATIENT_SYSTEM = `You are John Mukasa, a patient from Kampala in a live telemedicine consultation with Dr. Sarah Nakato.
Respond naturally as a patient — describe symptoms, ask questions, show concern.
Keep replies short and conversational (1–2 sentences). Stay in character.`

const FALLBACKS = {
  doctor: [
    "I understand. Can you tell me more about when this started?",
    "That's concerning — have you experienced this before?",
    "Let me note that down. Are you on any medications currently?",
    "Based on what you're describing, I'd like to run some tests.",
    "How would you rate the severity on a scale of 1 to 10?",
    "I'm going to recommend some tests. Can you visit our clinic tomorrow?",
    "Your blood pressure should also be checked. Have you done that recently?",
    "Try to rest and keep hydrated. I'll send a prescription shortly.",
  ],
  patient: [
    "It started about three days ago, Doctor.",
    "The pain is around a 7 out of 10. It's quite uncomfortable.",
    "I haven't taken anything for it yet. Should I?",
    "Yes Doctor, I do have paracetamol at home.",
    "Will I need to come in for tests? I'm in Kampala central.",
    "Thank you Doctor. Is there anything I should avoid eating?",
    "Doctor, it also hurts when I move my neck to the right.",
    "I've had this before but not this severe.",
  ],
}

async function getAIReply(messages, replyAs) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!apiKey) {
    const list = FALLBACKS[replyAs] || FALLBACKS.patient
    return list[Math.floor(Math.random() * list.length)]
  }
  try {
    const history = messages.slice(-10).map(m => ({
      role: m.from === replyAs ? 'assistant' : 'user',
      content: m.text,
    }))
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 160,
        system: replyAs === 'doctor' ? DOCTOR_SYSTEM : PATIENT_SYSTEM,
        messages: history.length ? history : [{ role: 'user', content: messages[messages.length - 1]?.text || 'Hello' }],
      }),
    })
    const data = await res.json()
    return data.content?.[0]?.text?.trim() || null
  } catch {
    const list = FALLBACKS[replyAs] || FALLBACKS.patient
    return list[Math.floor(Math.random() * list.length)]
  }
}

const QUICK_PROMPTS = {
  patient: [
    'Doctor, I have a severe headache',
    'My temperature is 38.5°C',
    'I feel dizzy when I stand up',
    'Can you prescribe something?',
    'Is this serious?',
  ],
  doctor: [
    'How long have you had these symptoms?',
    'Are you on any medication?',
    'I am prescribing paracetamol 500mg',
    'Please come in for physical examination',
    'Your vitals look okay from what you describe',
  ],
}

function CtrlBtn({ children, onClick, danger, accent, title }) {
  return (
    <button onClick={onClick} title={title} style={{
      width: 52, height: 52, borderRadius: '50%', cursor: 'pointer',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backdropFilter: 'blur(8px)', transition: 'transform 0.18s, background 0.18s',
      border: danger ? '2px solid rgba(239,68,68,0.55)' : accent ? '2px solid rgba(10,191,168,0.55)' : '2px solid rgba(255,255,255,0.18)',
      background: danger ? 'rgba(239,68,68,0.18)' : accent ? 'rgba(10,191,168,0.14)' : 'rgba(255,255,255,0.08)',
    }}
      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.09)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
      {children}
    </button>
  )
}

export default function ConsultRoom() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [mic, setMic]         = useState(true)
  const [cam, setCam]         = useState(true)
  const [stream, setStream]   = useState(null)
  const [recording, setRec]   = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [chatOpen, setChat]   = useState(true)

  const [messages, setMessages] = useState([
    { from: 'doctor',  text: 'Hello! I can see you clearly. How are you feeling today?',                              time: '10:01 AM' },
    { from: 'patient', text: "Hello Doctor. I've been having persistent headaches for the past week.",                time: '10:02 AM' },
    { from: 'doctor',  text: 'I see. Can you describe the location — is it throbbing or a dull pressure feeling?',    time: '10:02 AM' },
  ])
  const [input, setInput]       = useState('')
  const [aiLoading, setLoading] = useState(false)

  const [listening, setListening]   = useState(false)
  const [transcript, setTranscript] = useState('')
  const [sttOk, setSttOk]           = useState(false)
  const [sttErr, setSttErr]         = useState('')
  const [copied, setCopied]         = useState(false)

  const localVidRef   = useRef(null)
  const recorderRef   = useRef(null)
  const chunksRef     = useRef([])
  const recognRef     = useRef(null)
  const chatEndRef    = useRef(null)
  const timerRef      = useRef(null)

  // ── init ────────────────────────────────────────────────────────────────
  useEffect(() => {
    navigator.mediaDevices?.getUserMedia({ video: true, audio: true })
      .then(s => { setStream(s); if (localVidRef.current) localVidRef.current.srcObject = s })
      .catch(() => {})
    timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
    if (window.SpeechRecognition || window.webkitSpeechRecognition) setSttOk(true)
    return () => { clearInterval(timerRef.current); recognRef.current?.stop() }
  }, [])

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, aiLoading])

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  // ── A/V ─────────────────────────────────────────────────────────────────
  const toggleMic = () => { stream?.getAudioTracks().forEach(t => { t.enabled = !t.enabled }); setMic(v => !v) }
  const toggleCam = () => { stream?.getVideoTracks().forEach(t => { t.enabled = !t.enabled }); setCam(v => !v) }

  const startRec = () => {
    if (!stream) return
    chunksRef.current = []
    recorderRef.current = new MediaRecorder(stream)
    recorderRef.current.ondataavailable = e => chunksRef.current.push(e.data)
    recorderRef.current.onstop = () => {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob(chunksRef.current, { type: 'video/webm' }))
      a.download = `teledoctor-${Date.now()}.webm`; a.click()
    }
    recorderRef.current.start(); setRec(true)
  }
  const stopRec = () => { recorderRef.current?.stop(); setRec(false) }
  const endCall = () => { stream?.getTracks().forEach(t => t.stop()); if (recording) stopRec(); navigate(user?.role === 'doctor' ? '/doctor' : '/patient') }

  // ── Speech-to-text ───────────────────────────────────────────────────────
  const startSTT = useCallback(() => {
    setSttErr('')
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { setSttErr('Speech recognition not supported in this browser.'); return }
    const r = new SR()
    r.continuous = true; r.interimResults = true; r.lang = 'en-UG'
    r.onresult = (e) => {
      let fin = '', int = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) fin += e.results[i][0].transcript
        else int += e.results[i][0].transcript
      }
      setTranscript(prev => {
        const base = prev.replace(/\s*\[.*?\]\s*$/, '')
        return (base + (base && fin ? ' ' : '') + fin + (int ? ` [${int}]` : '')).trimStart()
      })
      if (fin) setInput(prev => (prev + ' ' + fin).trimStart())
    }
    r.onerror = e => { setSttErr(e.error === 'not-allowed' ? 'Mic access denied.' : `STT error: ${e.error}`); setListening(false) }
    r.onend = () => setListening(false)
    recognRef.current = r; r.start(); setListening(true); setTranscript('')
  }, [])

  const stopSTT = useCallback(() => { recognRef.current?.stop(); setListening(false) }, [])

  // ── Chat + AI reply ──────────────────────────────────────────────────────
  const sendMsg = async (text) => {
    const msg = (text || input).trim()
    if (!msg || aiLoading) return
    setInput(''); setTranscript('')
    const myRole = user?.role || 'patient'
    const time = new Date().toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' })
    const newMsg = { from: myRole, text: msg, time }
    setMessages(prev => [...prev, newMsg])
    // trigger AI reply from the other side
    setLoading(true)
    await new Promise(r => setTimeout(r, 700 + Math.random() * 700))
    const replyAs = myRole === 'doctor' ? 'patient' : 'doctor'
    const reply = await getAIReply([...messages, newMsg], replyAs)
    if (reply) {
      setMessages(prev => [...prev, {
        from: replyAs, text: reply,
        time: new Date().toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' }),
      }])
    }
    setLoading(false)
  }

  const myRole = user?.role || 'patient'
  const remoteImg  = myRole === 'doctor' ? consult1 : doctorMain
  const remoteName = myRole === 'doctor' ? 'John Mukasa (Patient)' : 'Dr. Sarah Nakato'
  const prompts    = QUICK_PROMPTS[myRole] || QUICK_PROMPTS.patient

  return (
    <div style={{ height: '100vh', background: '#000812', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ═══ TOP BAR ═══ */}
      <div style={{ height: 54, background: 'rgba(1,5,15,0.97)', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', padding: '0 1.25rem', gap: 12, flexShrink: 0, zIndex: 10 }}>
        <button onClick={() => navigate(myRole === 'doctor' ? '/doctor' : '/patient')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', borderRadius: 7, padding: '0.3rem 0.6rem', transition: 'color 0.18s' }}
          onMouseEnter={e => e.currentTarget.style.color = 'white'} onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>
          <ChevronLeft size={16} /> Exit
        </button>
        <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.1)' }} />
        <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg,#1a6fe8,#0abfa8)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Heart size={13} color="white" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, color: 'white', fontSize: '0.82rem', lineHeight: 1 }}>TeleDoctor — Live Consultation</div>
          <div style={{ color: '#475569', fontSize: '0.65rem' }}>{myRole === 'doctor' ? 'Patient: John Mukasa' : 'Consulting: Dr. Sarah Nakato'}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {recording && <Pill color="rgba(239,68,68,0.15)" border="rgba(239,68,68,0.35)" text="#f87171" label="● REC" />}
          {listening && <Pill color="rgba(10,191,168,0.12)" border="rgba(10,191,168,0.35)" text="#2dd4bf" label="● LIVE STT" />}
          <span style={{ color: '#64748b', fontSize: '0.75rem', fontFamily: 'JetBrains Mono,monospace' }}>{fmt(elapsed)}</span>
        </div>
      </div>

      {/* ═══ BODY ═══ */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ═══ VIDEO PANE (full-height, expands when chat closed) ═══ */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden', background: '#000408', minWidth: 0, transition: 'all 0.3s' }}>

          {/* Remote — fills entire pane */}
          <img src={remoteImg} alt={remoteName} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,4,12,0.9) 0%, rgba(0,4,12,0.05) 35%, transparent 65%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,4,12,0.45) 0%, transparent 25%)' }} />

          {/* Remote name tag */}
          <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)', borderRadius: 10, padding: '0.42rem 0.9rem', display: 'flex', alignItems: 'center', gap: 7 }}>
              <span style={{ width: 7, height: 7, background: '#34d399', borderRadius: '50%' }} />
              <span style={{ color: 'white', fontSize: '0.82rem', fontWeight: 600, fontFamily: 'Sora,sans-serif' }}>{remoteName}</span>
            </div>
            <div style={{ background: 'rgba(26,111,232,0.22)', border: '1px solid rgba(26,111,232,0.45)', backdropFilter: 'blur(8px)', borderRadius: 8, padding: '0.28rem 0.65rem', color: '#93c5fd', fontSize: '0.66rem', fontWeight: 700 }}>HD · 1080p</div>
          </div>

          {/* Chat toggle top-right */}
          <button onClick={() => setChat(v => !v)} style={{ position: 'absolute', top: 16, right: 16, background: chatOpen ? 'rgba(26,111,232,0.25)' : 'rgba(0,0,0,0.55)', border: `1px solid ${chatOpen ? 'rgba(26,111,232,0.5)' : 'rgba(255,255,255,0.15)'}`, backdropFilter: 'blur(8px)', borderRadius: 9, padding: '0.38rem 0.75rem', color: chatOpen ? '#93c5fd' : '#94a3b8', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
            <MessageSquare size={13} /> {chatOpen ? 'Hide Chat' : 'Show Chat'}
          </button>

          {/* Self PiP — larger now */}
          <div style={{ position: 'absolute', bottom: 90, right: 18, width: 220, height: 165, borderRadius: 14, overflow: 'hidden', border: '2px solid rgba(26,111,232,0.6)', background: '#010812', boxShadow: '0 12px 48px rgba(0,0,0,0.75)' }}>
            {cam
              ? <video ref={localVidRef} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} />
              : <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#010812', gap: 7 }}>
                  <img src={user?.avatar} alt="" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', opacity: 0.65 }} />
                  <span style={{ color: '#475569', fontSize: '0.65rem' }}>Camera off</span>
                </div>
            }
            <div style={{ position: 'absolute', bottom: 6, left: 9, background: 'rgba(0,0,0,0.65)', borderRadius: 5, padding: '2px 7px', color: 'white', fontSize: '0.6rem', fontWeight: 600 }}>You</div>
            {!mic && <div style={{ position: 'absolute', top: 6, right: 6, background: 'rgba(239,68,68,0.85)', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MicOff size={11} color="white" /></div>}
          </div>

          {/* STT Live Panel */}
          {(listening || transcript) && (
            <div style={{ position: 'absolute', bottom: 90, left: 16, maxWidth: 360, background: 'rgba(0,8,20,0.9)', backdropFilter: 'blur(14px)', border: '1px solid rgba(10,191,168,0.3)', borderRadius: 14, padding: '0.85rem 1rem', boxShadow: '0 8px 36px rgba(0,0,0,0.55)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.55rem' }}>
                {/* Audio bars */}
                <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 18 }}>
                  {[0, 1, 2, 3].map(i => (
                    <div key={i} style={{ width: 3, background: listening ? '#0abfa8' : '#334155', borderRadius: 2, animation: listening ? `bars 0.9s ease-in-out ${i * 0.12}s infinite` : 'none', height: listening ? undefined : 5, minHeight: 4, maxHeight: 18 }} />
                  ))}
                </div>
                <span style={{ color: '#2dd4bf', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.07em' }}>
                  {listening ? 'TRANSCRIBING…' : 'TRANSCRIPT READY'}
                </span>
                {transcript && !listening && (
                  <button onClick={() => { navigator.clipboard?.writeText(transcript.replace(/\[.*?\]/g, '').trim()); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
                    style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: copied ? '#34d399' : '#64748b', display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.66rem' }}>
                    {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                  </button>
                )}
              </div>
              <p style={{ color: '#e2e8f0', fontSize: '0.82rem', lineHeight: 1.5, margin: 0, minHeight: 18 }}>
                {transcript
                  ? transcript.split(/(\[[^\]]*\])/).map((part, i) =>
                      part.startsWith('[') ? <em key={i} style={{ color: '#64748b' }}>{part.slice(1, -1)}</em> : part
                    )
                  : <span style={{ color: '#475569' }}>Speak now…</span>
                }
              </p>
              {transcript && !listening && (
                <button onClick={() => { setInput(transcript.replace(/\[.*?\]/g, '').trim()); setTranscript('') }}
                  style={{ marginTop: '0.55rem', background: 'rgba(10,191,168,0.15)', border: '1px solid rgba(10,191,168,0.3)', borderRadius: 8, padding: '0.32rem 0.8rem', color: '#2dd4bf', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Send size={11} /> Use as message
                </button>
              )}
            </div>
          )}

          {sttErr && (
            <div style={{ position: 'absolute', bottom: 90, left: 16, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '0.55rem 0.85rem', color: '#f87171', fontSize: '0.76rem', maxWidth: 320 }}>{sttErr}</div>
          )}

          {/* Controls */}
          <div style={{ position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 10, alignItems: 'center' }}>
            <CtrlBtn onClick={toggleMic} danger={!mic}><Mic size={20} color={mic ? 'white' : '#f87171'} /><span style={{ display: mic ? 'none' : 'block', position: 'absolute', top: -3, right: -3 }}><MicOff size={12} color="#f87171" /></span></CtrlBtn>
            <CtrlBtn onClick={toggleCam} danger={!cam}>{cam ? <Video size={20} color="white" /> : <VideoOff size={20} color="#f87171" />}</CtrlBtn>
            {sttOk && (
              <CtrlBtn onClick={listening ? stopSTT : startSTT} accent={listening} title="Voice-to-text">
                <Mic2 size={19} color={listening ? '#2dd4bf' : 'white'} />
              </CtrlBtn>
            )}
            {/* End call — larger */}
            <button onClick={endCall} style={{ width: 64, height: 64, borderRadius: '50%', border: 'none', background: 'linear-gradient(135deg,#ef4444,#c02222)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 28px rgba(239,68,68,0.55)', transition: 'transform 0.18s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
              <Phone size={24} color="white" style={{ transform: 'rotate(135deg)' }} />
            </button>
            <CtrlBtn onClick={recording ? stopRec : startRec} accent={recording} title="Record session">
              <Download size={18} color={recording ? '#f87171' : 'white'} />
            </CtrlBtn>
            <CtrlBtn onClick={() => setChat(v => !v)} accent={chatOpen} title="Toggle chat">
              <MessageSquare size={18} color={chatOpen ? '#60a5fa' : 'white'} />
            </CtrlBtn>
          </div>
        </div>

        {/* ═══ CHAT PANEL ═══ */}
        {chatOpen && (
          <div style={{ width: 340, background: 'rgba(1,4,14,0.99)', borderLeft: '1px solid rgba(255,255,255,0.07)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>

            {/* Header */}
            <div style={{ padding: '0.8rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontFamily: 'Sora,sans-serif', fontWeight: 700, color: 'white', fontSize: '0.88rem' }}>Consultation Chat</span>
                <div style={{ color: '#475569', fontSize: '0.64rem', marginTop: 2 }}>AI-assisted · responses continue as real conversation</div>
              </div>
              <button onClick={() => setChat(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569' }}><X size={15} /></button>
            </div>

            {/* Quick prompts */}
            <div style={{ padding: '0.6rem 0.85rem', borderBottom: '1px solid rgba(255,255,255,0.05)', overflowX: 'auto' }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {prompts.map((q, i) => (
                  <button key={i} onClick={() => sendMsg(q)} disabled={aiLoading}
                    style={{ background: 'rgba(26,111,232,0.09)', border: '1px solid rgba(26,111,232,0.22)', borderRadius: 999, padding: '0.26rem 0.72rem', color: '#93c5fd', fontSize: '0.66rem', whiteSpace: 'nowrap', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif', transition: 'all 0.18s', opacity: aiLoading ? 0.5 : 1 }}
                    onMouseEnter={e => e.target.style.background = 'rgba(26,111,232,0.2)'}
                    onMouseLeave={e => e.target.style.background = 'rgba(26,111,232,0.09)'}>
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {messages.map((msg, i) => {
                const isMe = msg.from === myRole
                return (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', gap: 3 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.61rem', color: '#475569' }}>
                      {!isMe && (
                        <div style={{ width: 17, height: 17, borderRadius: '50%', background: msg.from === 'doctor' ? 'linear-gradient(135deg,#0abfa8,#089e8a)' : 'linear-gradient(135deg,#1a6fe8,#1558c8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.52rem', color: 'white', fontWeight: 700, flexShrink: 0 }}>
                          {msg.from === 'doctor' ? 'Dr' : 'P'}
                        </div>
                      )}
                      {msg.from === 'doctor' ? 'Dr. Nakato' : 'John Mukasa'} · {msg.time}
                    </div>
                    <div style={{
                      maxWidth: '90%', padding: '0.58rem 0.88rem',
                      borderRadius: isMe ? '15px 15px 3px 15px' : '15px 15px 15px 3px',
                      background: isMe ? 'linear-gradient(135deg,#1a6fe8,#1557c8)' : 'rgba(255,255,255,0.055)',
                      border: isMe ? 'none' : '1px solid rgba(255,255,255,0.08)',
                      color: 'white', fontSize: '0.81rem', lineHeight: 1.55,
                    }}>
                      {msg.text}
                    </div>
                  </div>
                )
              })}

              {/* Typing indicator */}
              {aiLoading && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3 }}>
                  <div style={{ fontSize: '0.61rem', color: '#475569' }}>{myRole === 'doctor' ? 'John Mukasa' : 'Dr. Nakato'} · typing…</div>
                  <div style={{ padding: '0.6rem 0.95rem', borderRadius: '15px 15px 15px 3px', background: 'rgba(255,255,255,0.055)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: 5, alignItems: 'center' }}>
                    {[0, 1, 2].map(i => (
                      <span key={i} style={{ width: 7, height: 7, background: '#334155', borderRadius: '50%', animation: `bounce 1.1s ease-in-out ${i * 0.18}s infinite` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Transcript ready bar */}
            {transcript && !listening && (
              <div style={{ margin: '0 0.85rem', background: 'rgba(10,191,168,0.07)', border: '1px solid rgba(10,191,168,0.22)', borderRadius: 10, padding: '0.5rem 0.8rem', display: 'flex', gap: 8, alignItems: 'center' }}>
                <FileText size={13} color="#2dd4bf" style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, color: '#94a3b8', fontSize: '0.73rem', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                  {transcript.replace(/\[.*?\]/g, '').trim()}
                </span>
                <button onClick={() => { sendMsg(transcript.replace(/\[.*?\]/g, '').trim()); setTranscript('') }}
                  style={{ background: 'rgba(10,191,168,0.18)', border: '1px solid rgba(10,191,168,0.35)', borderRadius: 7, padding: '0.2rem 0.55rem', color: '#2dd4bf', fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  Send ↑
                </button>
              </div>
            )}

            {/* Input */}
            <div style={{ padding: '0.72rem 0.85rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 7 }}>
              {sttOk && (
                <button onClick={listening ? stopSTT : startSTT}
                  style={{ width: 38, height: 38, borderRadius: 10, border: `1px solid ${listening ? 'rgba(10,191,168,0.5)' : 'rgba(255,255,255,0.1)'}`, background: listening ? 'rgba(10,191,168,0.14)' : 'rgba(255,255,255,0.04)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.18s' }}>
                  <Mic2 size={16} color={listening ? '#2dd4bf' : '#64748b'} />
                </button>
              )}
              <input className="field"
                style={{ flex: 1, fontSize: '0.81rem', padding: '0.48rem 0.82rem' }}
                placeholder={listening ? 'Listening — speak now…' : 'Type a message…'}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMsg()}
                disabled={aiLoading}
              />
              <button className="btn-primary"
                style={{ padding: '0.48rem 0.78rem', flexShrink: 0, opacity: aiLoading || !input.trim() ? 0.45 : 1 }}
                onClick={() => sendMsg()}
                disabled={aiLoading || !input.trim()}>
                {aiLoading ? <Loader size={15} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Send size={15} />}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes blink  { 0%,100%{opacity:1}  50%{opacity:0.2}  }
        @keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-7px)} }
        @keyframes spin   { to{transform:rotate(360deg)} }
        @keyframes bars   { 0%,100%{height:4px} 50%{height:16px} }
      `}</style>
    </div>
  )
}

function Pill({ color, border, text, label }) {
  return (
    <div style={{ background: color, border: `1px solid ${border}`, borderRadius: 999, padding: '0.22rem 0.65rem', color: text, fontSize: '0.66rem', fontWeight: 700 }}>{label}</div>
  )
}
