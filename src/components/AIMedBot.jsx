import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { Send, Bot, RefreshCw, Sparkles, AlertCircle } from 'lucide-react'

const QUICK_QUESTIONS = [
  'What are malaria symptoms?',
  'How to manage high blood pressure?',
  'When should I see a doctor for a cough?',
  'What vaccines are recommended for adults?',
  'How to treat a mild fever at home?',
]

const LOCAL_RESPONSES = {
  malaria: 'Malaria symptoms typically include high fever, chills, headache, muscle aches, fatigue, nausea, and vomiting. Symptoms usually appear 10–15 days after a mosquito bite. If you suspect malaria, seek medical care immediately — early treatment is critical. In Uganda, *Plasmodium falciparum* is the most dangerous strain. Always sleep under a treated net and take prophylaxis if prescribed.',
  fever: 'For mild fever (below 38.5°C): rest well, drink plenty of fluids (water, ORS, broth), use a damp cloth on forehead, and take paracetamol as directed. If fever exceeds 39°C, lasts more than 3 days, or is accompanied by severe headache/rash/difficulty breathing, see a doctor immediately.',
  blood: 'To manage high blood pressure: reduce salt intake, eat more fruits and vegetables, exercise regularly (30 min/day), maintain a healthy weight, quit smoking, limit alcohol, and take prescribed medications consistently. Monitor your BP at least weekly and attend follow-up appointments.',
  cough: 'See a doctor for a cough if: it lasts more than 3 weeks, you cough up blood or yellow/green phlegm, you have chest pain or difficulty breathing, or you have fever alongside the cough. Dry coughs can often be managed with honey, warm liquids, and avoiding dusty environments.',
  vaccine: 'Recommended adult vaccines in Uganda include: Yellow Fever (required for travel), Hepatitis B, Tetanus/Diphtheria booster (every 10 years), Meningococcal vaccine, and influenza vaccine annually. Speak to your doctor about your specific vaccination history.',
}

function getLocalResponse(question) {
  const q = question.toLowerCase()
  if (q.includes('malaria')) return LOCAL_RESPONSES.malaria
  if (q.includes('fever') || q.includes('temperature')) return LOCAL_RESPONSES.fever
  if (q.includes('blood pressure') || q.includes('hypertension')) return LOCAL_RESPONSES.blood
  if (q.includes('cough')) return LOCAL_RESPONSES.cough
  if (q.includes('vaccine') || q.includes('vaccination')) return LOCAL_RESPONSES.vaccine
  return null
}

export default function AIMedBot() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm MedBot, your AI health assistant powered by Claude. I can help answer general health questions, explain symptoms, and guide you on when to seek medical care.\n\n*Please note: I provide general health information only — always consult a qualified doctor for diagnosis and treatment.*`,
      time: new Date().toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' }),
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text) => {
    const userMsg = text || input.trim()
    if (!userMsg) return
    setInput('')
    setError('')

    const time = new Date().toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' })
    setMessages(prev => [...prev, { role: 'user', content: userMsg, time }])
    setLoading(true)

    // Try local first
    const local = getLocalResponse(userMsg)
    if (local) {
      await new Promise(r => setTimeout(r, 900))
      setMessages(prev => [...prev, { role: 'assistant', content: local, time: new Date().toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' }) }])
      setLoading(false)
      return
    }

    // Try Claude API
    try {
      const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
      if (!apiKey) throw new Error('no_key')

      const history = messages.slice(-8).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }))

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
          max_tokens: 600,
          system: `You are MedBot, a compassionate AI health assistant for TeleDoctor Uganda. You help Ugandan patients with general health questions. Always:
- Give practical, Uganda-relevant health advice
- Mention local context where relevant (tropical diseases, local hospitals, etc.)
- Be warm and empathetic
- Recommend seeing a TeleDoctor doctor for serious concerns
- Keep responses concise (2-4 paragraphs max)
- Remind users you're for general info only, not diagnosis
- Never replace professional medical advice`,
          messages: [...history, { role: 'user', content: userMsg }],
        }),
      })

      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      const reply = data.content?.[0]?.text || 'I apologise, I could not generate a response. Please try again.'
      setMessages(prev => [...prev, { role: 'assistant', content: reply, time: new Date().toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' }) }])
    } catch (err) {
      if (err.message === 'no_key') {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `I'm running in demo mode without an API key. I can still answer common health questions! Try asking about malaria, fever, blood pressure, coughs, or vaccines. For full AI capability, add your Anthropic API key to the .env file.`,
          time: new Date().toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' }),
        }])
      } else {
        setError('Connection error. Please check your internet and try again.')
      }
    }
    setLoading(false)
  }

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: `Hello again, ${user?.name?.split(' ')[0] || 'there'}! How can I help you today?`,
      time: new Date().toLocaleTimeString('en-UG', { hour: '2-digit', minute: '2-digit' }),
    }])
  }

  const formatContent = (text) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('*') && line.endsWith('*')) {
        return <p key={i} style={{ color: '#fbbf24', fontSize: '0.78rem', fontStyle: 'italic', marginTop: 8 }}>{line.replace(/\*/g, '')}</p>
      }
      if (line.startsWith('- ') || line.startsWith('• ')) {
        return <div key={i} style={{ display: 'flex', gap: 8, marginTop: 4 }}><span style={{ color: '#0abfa8', flexShrink: 0 }}>•</span><span>{line.slice(2)}</span></div>
      }
      if (line === '') return <div key={i} style={{ height: 6 }} />
      return <p key={i} style={{ marginTop: i > 0 ? 4 : 0 }}>{line}</p>
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', maxHeight: 'calc(100vh - 130px)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg, #1a6fe8, #0abfa8)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Bot size={22} color="white" />
          </div>
          <div>
            <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
              AI MedBot
              <span style={{ background: 'linear-gradient(135deg, #1a6fe8, #0abfa8)', borderRadius: '999px', fontSize: '0.6rem', padding: '2px 7px', color: 'white', fontWeight: 700 }}>CLAUDE AI</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 7, height: 7, background: '#34d399', borderRadius: '50%', display: 'inline-block' }} />
              Online · General health information only
            </div>
          </div>
        </div>
        <button className="btn-ghost" style={{ padding: '0.4rem 0.7rem', fontSize: '0.75rem' }} onClick={clearChat}>
          <RefreshCw size={14} /> Clear
        </button>
      </div>

      {/* Quick questions */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: '0.75rem' }}>
        {QUICK_QUESTIONS.map((q, i) => (
          <button key={i} onClick={() => sendMessage(q)} style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 999,
            padding: '0.35rem 0.9rem', color: '#94a3b8', fontSize: '0.75rem', whiteSpace: 'nowrap',
            cursor: 'pointer', transition: 'all 0.18s', fontFamily: 'DM Sans, sans-serif',
          }}
            onMouseEnter={e => { e.target.style.color = 'white'; e.target.style.borderColor = 'rgba(26,111,232,0.4)' }}
            onMouseLeave={e => { e.target.style.color = '#94a3b8'; e.target.style.borderColor = 'rgba(255,255,255,0.08)' }}>
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16, paddingRight: 4, minHeight: 0 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: 4 }}>
            {msg.role === 'assistant' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <div style={{ width: 22, height: 22, background: 'linear-gradient(135deg, #1a6fe8, #0abfa8)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={12} color="white" />
                </div>
                <span style={{ color: '#64748b', fontSize: '0.72rem' }}>MedBot · {msg.time}</span>
              </div>
            )}
            <div className={msg.role === 'user' ? 'bubble-user' : 'bubble-bot'}
              style={{ fontSize: '0.875rem', lineHeight: 1.6, color: msg.role === 'user' ? 'white' : '#cbd5e1' }}>
              {msg.role === 'assistant' ? formatContent(msg.content) : msg.content}
            </div>
            {msg.role === 'user' && (
              <span style={{ color: '#475569', fontSize: '0.7rem' }}>{msg.time}</span>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <div style={{ width: 22, height: 22, background: 'linear-gradient(135deg, #1a6fe8, #0abfa8)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={12} color="white" />
            </div>
            <div className="bubble-bot" style={{ display: 'flex', gap: 5, alignItems: 'center', padding: '0.8rem 1rem' }}>
              {[0, 1, 2].map(i => (
                <span key={i} style={{ width: 7, height: 7, background: '#475569', borderRadius: '50%', animation: 'typing 1.2s ease-in-out infinite', animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
          </div>
        )}

        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '0.6rem 0.9rem', display: 'flex', gap: 8, alignItems: 'center', color: '#f87171', fontSize: '0.82rem' }}>
            <AlertCircle size={15} /> {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Disclaimer */}
      <div style={{ background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.15)', borderRadius: 9, padding: '0.5rem 0.85rem', margin: '0.75rem 0', display: 'flex', gap: 8, alignItems: 'center' }}>
        <AlertCircle size={14} color="#fbbf24" />
        <span style={{ color: '#fbbf24', fontSize: '0.72rem' }}>For general information only. Not a substitute for professional medical advice.</span>
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 10 }}>
        <input
          className="field" style={{ flex: 1 }}
          placeholder="Ask a health question..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          disabled={loading}
        />
        <button className="btn-primary" style={{ padding: '0.65rem 1rem', flexShrink: 0 }} onClick={() => sendMessage()} disabled={loading || !input.trim()}>
          <Send size={17} />
        </button>
      </div>
    </div>
  )
}
