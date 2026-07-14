// pages/InteractionPage.jsx — Log/Edit form + AI chat (white/black theme)

import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Save, X, Activity, Calendar, Clock, Users, FileText, Package, Smile, Target, ArrowRight, Wand2 } from 'lucide-react'
import toast from 'react-hot-toast'

import ChatPanel from '../components/ChatPanel'
import {
  updateFormField, resetForm, saveInteraction,
  updateInteraction, clearMessages,
} from '../redux/interactionSlice'

const INTERACTION_TYPES = ['In-Person', 'Phone Call', 'Email', 'Video Call', 'Conference']
const SENTIMENT_OPTIONS  = ['Positive', 'Neutral', 'Negative']

const SENTIMENT_STYLE = {
  Positive: { background: '#f0fdf4', color: '#15803d', border: '1.5px solid #86efac' },
  Neutral:  { background: '#fffbeb', color: '#92400e', border: '1.5px solid #fcd34d' },
  Negative: { background: '#fef2f2', color: '#b91c1c', border: '1.5px solid #fca5a5' },
}

export default function InteractionPage() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { formData, saving, editingId, error, successMessage } = useSelector(s => s.interactions)

  useEffect(() => {
    if (successMessage) { toast.success(successMessage); dispatch(clearMessages()) }
    if (error)          { toast.error(error);             dispatch(clearMessages()) }
  }, [successMessage, error])

  const handleChange = (field) => (e) => dispatch(updateFormField({ field, value: e.target.value }))

  const handleSave = () => {
    if (!formData.hcp_name.trim()) { toast.error('HCP Name is required'); return }
    if (editingId) {
      dispatch(updateInteraction({ id: editingId, data: formData })).unwrap().then(() => navigate('/interactions'))
    } else {
      dispatch(saveInteraction(formData))
    }
  }

  const handleCancel = () => { dispatch(resetForm()); navigate('/interactions') }

  return (
    <div style={{ display: 'flex', gap: 24, height: 'calc(100vh - 56px)' }}>

      {/* ── LEFT: Form ─────────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 24 }}>

        {/* Page header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>
              {editingId ? 'Edit Interaction' : 'Log Interaction'}
            </h1>
            <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 3 }}>
              Fill the form manually or use the AI assistant →
            </p>
          </div>
          {formData.hcp_name && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '5px 12px', borderRadius: 99,
              background: '#f8fafc', border: '1.5px solid #e2e8f0',
            }}>
              <Wand2 size={12} color="#64748b" />
              <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>AI filled</span>
            </div>
          )}
        </div>

        {/* Form card */}
        <div className="card" style={{ padding: 24 }}>

          {/* Row 1: HCP Name + Type */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <Field label="HCP Name" icon={<Activity size={12} />} required>
              <input id="hcp-name" type="text" className="input-field"
                value={formData.hcp_name} onChange={handleChange('hcp_name')}
                placeholder="e.g. Dr. Priya Sharma" />
            </Field>
            <Field label="Interaction Type" icon={<ArrowRight size={12} />}>
              <select id="interaction-type" className="input-field"
                value={formData.interaction_type} onChange={handleChange('interaction_type')}>
                {INTERACTION_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
          </div>

          {/* Row 2: Date + Time */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <Field label="Date" icon={<Calendar size={12} />}>
              <input id="interaction-date" type="date" className="input-field"
                value={formData.date} onChange={handleChange('date')} />
            </Field>
            <Field label="Time" icon={<Clock size={12} />}>
              <input id="interaction-time" type="time" className="input-field"
                value={formData.time} onChange={handleChange('time')} />
            </Field>
          </div>

          {/* Attendees */}
          <div style={{ marginBottom: 16 }}>
            <Field label="Attendees" icon={<Users size={12} />}>
              <input id="attendees" type="text" className="input-field"
                value={formData.attendees} onChange={handleChange('attendees')}
                placeholder="e.g. John (MSL), Sarah (Regional)" />
            </Field>
          </div>

          {/* Topics */}
          <div style={{ marginBottom: 16 }}>
            <Field label="Topics Discussed" icon={<FileText size={12} />}>
              <textarea id="topics-discussed" className="input-field" rows={3} style={{ resize: 'none' }}
                value={formData.topics_discussed} onChange={handleChange('topics_discussed')}
                placeholder="What was discussed during the meeting?" />
            </Field>
          </div>

          {/* Materials + Samples */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <Field label="Materials Shared" icon={<FileText size={12} />}>
              <input id="materials-shared" type="text" className="input-field"
                value={formData.materials_shared} onChange={handleChange('materials_shared')}
                placeholder="e.g. Product X brochure" />
            </Field>
            <Field label="Samples Distributed" icon={<Package size={12} />}>
              <input id="samples-distributed" type="text" className="input-field"
                value={formData.samples_distributed} onChange={handleChange('samples_distributed')}
                placeholder="e.g. Product X — 5 units" />
            </Field>
          </div>

          {/* Sentiment */}
          <div style={{ marginBottom: 16 }}>
            <div className="field-label"><Smile size={12} /> Sentiment</div>
            <div style={{ display: 'flex', gap: 10 }}>
              {SENTIMENT_OPTIONS.map(opt => {
                const active = formData.sentiment === opt
                const s = SENTIMENT_STYLE[opt]
                return (
                  <button key={opt} id={`sentiment-${opt.toLowerCase()}`}
                    onClick={() => dispatch(updateFormField({ field: 'sentiment', value: opt }))}
                    style={{
                      flex: 1, padding: '9px 0', borderRadius: 10,
                      fontSize: 13, fontWeight: 500, cursor: 'pointer',
                      fontFamily: 'Inter, sans-serif',
                      background: active ? s.background : '#f8fafc',
                      color:      active ? s.color      : '#64748b',
                      border:     active ? s.border     : '1.5px solid #e2e8f0',
                      transition: 'all 0.15s',
                    }}
                  >
                    {opt === 'Positive' ? '😊 Positive' : opt === 'Neutral' ? '😐 Neutral' : '😞 Negative'}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Outcomes */}
          <div style={{ marginBottom: 16 }}>
            <Field label="Outcomes" icon={<Target size={12} />}>
              <textarea id="outcomes" className="input-field" rows={2} style={{ resize: 'none' }}
                value={formData.outcomes} onChange={handleChange('outcomes')}
                placeholder="What was achieved or agreed upon?" />
            </Field>
          </div>

          {/* Follow-up */}
          <div style={{ marginBottom: 16 }}>
            <Field label="Follow-up Actions" icon={<ArrowRight size={12} />}>
              <textarea id="follow-up-actions" className="input-field" rows={2} style={{ resize: 'none' }}
                value={formData.follow_up_actions} onChange={handleChange('follow_up_actions')}
                placeholder="What needs to happen next?" />
            </Field>
          </div>

          {/* AI Meeting Summary */}
          {formData.meeting_summary && (
            <div style={{
              marginBottom: 16, padding: '12px 14px',
              background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 10,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <Wand2 size={12} color="#64748b" />
                <span style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  AI Meeting Summary
                </span>
              </div>
              <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6 }}>{formData.meeting_summary}</p>
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button id="save-btn" className="btn-primary" onClick={handleSave}
              disabled={saving} style={{ flex: 1, justifyContent: 'center' }}>
              <Save size={15} />
              {saving ? 'Saving…' : editingId ? 'Update Interaction' : 'Save Interaction'}
            </button>
            <button id="cancel-btn" className="btn-secondary" onClick={handleCancel}>
              <X size={15} /> Cancel
            </button>
          </div>
        </div>
      </div>

      {/* ── RIGHT: AI Chat Panel ─────────────── */}
      <div style={{ width: 360, flexShrink: 0 }}>
        <ChatPanel />
      </div>
    </div>
  )
}

// Reusable field wrapper
function Field({ label, icon, children, required }) {
  return (
    <div>
      <div className="field-label">
        <span style={{ color: '#94a3b8' }}>{icon}</span>
        {label}
        {required && <span style={{ color: '#ef4444' }}>*</span>}
      </div>
      {children}
    </div>
  )
}
