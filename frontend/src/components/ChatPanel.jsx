// components/ChatPanel.jsx — AI Chat Assistant (white/black theme)

import { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Send, Bot, User, Sparkles, RefreshCw, ChevronDown } from 'lucide-react'
import { sendChatMessage, addUserMessage, clearChat } from '../redux/chatSlice'
import { fillFormFromAI } from '../redux/interactionSlice'

export default function ChatPanel() {
  const dispatch = useDispatch()
  const { messages, loading, lastFollowUpSuggestions } = useSelector(s => s.chat)
  const [inputText, setInputText] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!inputText.trim() || loading) return
    const userMsg = inputText.trim()
    setInputText('')
    dispatch(addUserMessage(userMsg))
    const history = messages.slice(-6).map(m => ({ role: m.role, content: m.content }))
    dispatch(sendChatMessage({ message: userMsg, history }))
      .unwrap()
      .then((result) => {
        if (result.extracted_data) dispatch(fillFormFromAI(result.extracted_data))
      })
      .catch(() => {})
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: '#ffffff', borderRadius: 16,
      border: '1.5px solid #e2e8f0', overflow: 'hidden',
    }}>

      {/* ── Header ─────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 16px',
        borderBottom: '1.5px solid #f1f5f9',
        background: '#fafafa',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: '#0f172a',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Bot size={16} color="#ffffff" />
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>AI Assistant</p>
            <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>Gemma 2 · Groq</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: 11, color: '#22c55e', fontWeight: 500 }}>Active</span>
          </div>
          <button
            onClick={() => dispatch(clearChat())}
            title="Clear chat"
            style={{
              padding: 6, borderRadius: 8, border: '1.5px solid #e2e8f0',
              background: 'transparent', cursor: 'pointer', color: '#94a3b8',
              display: 'flex', alignItems: 'center',
              transition: 'all 0.15s',
            }}
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* ── Messages ───────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}

        {/* Typing indicator */}
        {loading && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%', background: '#0f172a',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <Bot size={13} color="#ffffff" />
            </div>
            <div style={{
              background: '#f8fafc', border: '1.5px solid #e2e8f0',
              borderRadius: '0 14px 14px 14px', padding: '10px 14px',
              display: 'flex', gap: 5, alignItems: 'center',
            }}>
              {[0, 150, 300].map(delay => (
                <span key={delay} style={{
                  width: 7, height: 7, borderRadius: '50%', background: '#94a3b8',
                  display: 'inline-block',
                  animation: `bounce 1.2s ${delay}ms infinite`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Follow-up suggestions ──────────── */}
      {lastFollowUpSuggestions && !loading && (
        <div style={{
          margin: '0 14px 10px',
          padding: '10px 14px',
          background: '#f8fafc',
          border: '1.5px solid #e2e8f0',
          borderRadius: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <Sparkles size={12} color="#64748b" />
            <span style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Follow-up Suggestions
            </span>
          </div>
          <p style={{ fontSize: 12, color: '#374151', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
            {lastFollowUpSuggestions}
          </p>
        </div>
      )}

      {/* ── Input ──────────────────────────── */}
      <div style={{ padding: '10px 14px 14px' }}>
        <div style={{
          display: 'flex', gap: 8, alignItems: 'flex-end',
          background: '#f8fafc', border: '1.5px solid #e2e8f0',
          borderRadius: 12, padding: '8px 8px 8px 12px',
          transition: 'border-color 0.15s',
        }}>
          <textarea
            id="chat-input"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={'Type your meeting notes...\ne.g. "Met Dr Sharma, discussed Product X"'}
            rows={3}
            disabled={loading}
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              fontSize: 13, color: '#0f172a', resize: 'none',
              fontFamily: 'Inter, sans-serif', lineHeight: 1.5,
            }}
          />
          <button
            id="chat-send-btn"
            onClick={handleSend}
            disabled={loading || !inputText.trim()}
            style={{
              width: 36, height: 36, borderRadius: 9,
              background: inputText.trim() && !loading ? '#0f172a' : '#e2e8f0',
              border: 'none', cursor: inputText.trim() && !loading ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, marginBottom: 2,
              transition: 'background 0.15s',
            }}
          >
            <Send size={15} color={inputText.trim() && !loading ? '#ffffff' : '#94a3b8'} />
          </button>
        </div>
        <p style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center', marginTop: 6 }}>
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}

// ── Message Bubble ──────────────────────────
function MessageBubble({ message }) {
  const isUser = message.role === 'user'
  const [showSummary, setShowSummary] = useState(false)

  return (
    <div style={{
      display: 'flex', gap: 8, alignItems: 'flex-start',
      flexDirection: isUser ? 'row-reverse' : 'row',
    }} className="fade-in">

      {/* Avatar */}
      <div style={{
        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        background: isUser ? '#0f172a' : '#f1f5f9',
        border: isUser ? 'none' : '1.5px solid #e2e8f0',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {isUser
          ? <User size={13} color="#ffffff" />
          : <Bot size={13} color="#64748b" />
        }
      </div>

      {/* Bubble + extras */}
      <div style={{ maxWidth: '82%', display: 'flex', flexDirection: 'column', gap: 4, alignItems: isUser ? 'flex-end' : 'flex-start' }}>
        <div style={{
          padding: '9px 13px',
          borderRadius: isUser ? '14px 0 14px 14px' : '0 14px 14px 14px',
          fontSize: 13, lineHeight: 1.55,
          background: isUser ? '#0f172a' : '#f8fafc',
          color:      isUser ? '#ffffff'  : '#1e293b',
          border:     isUser ? 'none'     : '1.5px solid #e2e8f0',
        }}>
          {message.content}
        </div>

        {/* Meeting summary toggle */}
        {message.meeting_summary && (
          <>
            <button
              onClick={() => setShowSummary(v => !v)}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                fontSize: 11, color: '#64748b', background: 'none', border: 'none',
                cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              }}
            >
              <Sparkles size={11} />
              Meeting Summary
              <ChevronDown size={11} style={{ transform: showSummary ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
            </button>
            {showSummary && (
              <div style={{
                background: '#f8fafc', border: '1.5px solid #e2e8f0',
                borderRadius: 10, padding: '10px 12px',
                fontSize: 12, color: '#374151', lineHeight: 1.6,
              }} className="fade-in">
                {message.meeting_summary}
              </div>
            )}
          </>
        )}

        {/* Action badge */}
        {message.action_taken && (
          <span style={{ fontSize: 11, color: '#94a3b8' }}>
            {message.action_taken === 'log'       && '✅ Interaction logged'}
            {message.action_taken === 'edit'      && '✏️ Interaction updated'}
            {message.action_taken === 'lookup'    && '🔍 HCP lookup'}
            {message.action_taken === 'followup'  && '📋 Follow-up generated'}
            {message.action_taken === 'sentiment' && '💬 Sentiment analyzed'}
            {message.interaction_id && ` · #${message.interaction_id}`}
          </span>
        )}
      </div>
    </div>
  )
}
