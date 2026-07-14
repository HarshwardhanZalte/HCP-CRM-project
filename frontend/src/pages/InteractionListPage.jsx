// pages/InteractionListPage.jsx — All interactions table (white/black theme)

import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Plus, Edit2, Trash2, Calendar, RefreshCw, Activity } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  fetchInteractions, deleteInteraction,
  loadForEdit, clearMessages,
} from '../redux/interactionSlice'

const SENTIMENT_STYLE = {
  Positive: { background: '#f0fdf4', color: '#15803d', border: '1.5px solid #86efac' },
  Neutral:  { background: '#fffbeb', color: '#92400e', border: '1.5px solid #fcd34d' },
  Negative: { background: '#fef2f2', color: '#b91c1c', border: '1.5px solid #fca5a5' },
}

export default function InteractionListPage() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { list, loading, error, successMessage } = useSelector(s => s.interactions)

  useEffect(() => { dispatch(fetchInteractions()) }, [])

  useEffect(() => {
    if (successMessage) { toast.success(successMessage); dispatch(clearMessages()) }
    if (error)          { toast.error(error);             dispatch(clearMessages()) }
  }, [successMessage, error])

  const handleEdit = (interaction) => {
    dispatch(loadForEdit(interaction))
    navigate('/log')
  }

  const handleDelete = (id, name) => {
    if (window.confirm(`Delete interaction with ${name}?`))
      dispatch(deleteInteraction(id))
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Interactions</h1>
          <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 3 }}>
            {list.length} total interaction{list.length !== 1 ? 's' : ''} logged
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button id="refresh-btn" className="btn-secondary"
            onClick={() => dispatch(fetchInteractions())} disabled={loading}
            style={{ padding: '9px 12px' }}>
            <RefreshCw size={15} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          </button>
          <button id="new-interaction-btn" className="btn-primary"
            onClick={() => navigate('/log')}>
            <Plus size={15} /> New Interaction
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 0', gap: 12 }}>
          <Activity size={32} color="#94a3b8" style={{ animation: 'pulse 2s infinite' }} />
          <p style={{ color: '#94a3b8', fontSize: 13 }}>Loading interactions…</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && list.length === 0 && (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          padding: '72px 0', background: '#ffffff',
          border: '1.5px solid #e2e8f0', borderRadius: 16,
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%', background: '#f1f5f9',
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
          }}>
            <Activity size={24} color="#cbd5e1" />
          </div>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', marginBottom: 4 }}>No interactions yet</p>
          <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 24 }}>Start logging your HCP meetings</p>
          <button className="btn-primary" onClick={() => navigate('/log')}>
            <Plus size={15} /> Log First Interaction
          </button>
        </div>
      )}

      {/* Table */}
      {!loading && list.length > 0 && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1.5px solid #e2e8f0' }}>
                  {['HCP', 'Type', 'Date', 'Topics Discussed', 'Sentiment', 'Follow-up', ''].map((h, i) => (
                    <th key={i} style={{
                      padding: '11px 16px', textAlign: i === 6 ? 'right' : 'left',
                      fontSize: 11, fontWeight: 600, color: '#64748b',
                      textTransform: 'uppercase', letterSpacing: '0.05em',
                      whiteSpace: 'nowrap',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((item, idx) => (
                  <tr key={item.id}
                    style={{
                      borderBottom: idx < list.length - 1 ? '1px solid #f1f5f9' : 'none',
                      transition: 'background 0.12s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    {/* HCP */}
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: '#0f172a', color: '#ffffff',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700, flexShrink: 0,
                        }}>
                          {item.hcp_name.replace(/^Dr\.?\s*/i, '').charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap' }}>
                          {item.hcp_name}
                        </span>
                      </div>
                    </td>

                    {/* Type */}
                    <td style={{ padding: '13px 16px' }}>
                      <span style={{
                        fontSize: 12, color: '#374151', background: '#f1f5f9',
                        border: '1.5px solid #e2e8f0', borderRadius: 6, padding: '3px 9px',
                        whiteSpace: 'nowrap',
                      }}>
                        {item.interaction_type || '—'}
                      </span>
                    </td>

                    {/* Date */}
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}>
                        <Calendar size={12} color="#94a3b8" />
                        <span style={{ fontSize: 13, color: '#64748b' }}>{item.date || '—'}</span>
                      </div>
                    </td>

                    {/* Topics */}
                    <td style={{ padding: '13px 16px', maxWidth: 220 }}>
                      <p style={{ fontSize: 13, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.topics_discussed || '—'}
                      </p>
                    </td>

                    {/* Sentiment */}
                    <td style={{ padding: '13px 16px' }}>
                      {item.sentiment ? (
                        <span style={{
                          fontSize: 12, fontWeight: 500, padding: '3px 9px',
                          borderRadius: 6, whiteSpace: 'nowrap',
                          ...(SENTIMENT_STYLE[item.sentiment] || { background: '#f1f5f9', color: '#64748b', border: '1.5px solid #e2e8f0' }),
                        }}>
                          {item.sentiment}
                        </span>
                      ) : <span style={{ color: '#cbd5e1', fontSize: 13 }}>—</span>}
                    </td>

                    {/* Follow-up */}
                    <td style={{ padding: '13px 16px', maxWidth: 180 }}>
                      <p style={{ fontSize: 13, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.follow_up_actions || '—'}
                      </p>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                        <ActionBtn id={`edit-${item.id}`} onClick={() => handleEdit(item)} title="Edit" color="#374151">
                          <Edit2 size={13} />
                        </ActionBtn>
                        <ActionBtn id={`delete-${item.id}`} onClick={() => handleDelete(item.id, item.hcp_name)} title="Delete" color="#ef4444">
                          <Trash2 size={13} />
                        </ActionBtn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function ActionBtn({ id, onClick, title, color, children }) {
  return (
    <button id={id} onClick={onClick} title={title}
      style={{
        padding: 6, borderRadius: 7, border: '1.5px solid #e2e8f0',
        background: '#ffffff', cursor: 'pointer', color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.12s',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#cbd5e1' }}
      onMouseLeave={e => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.borderColor = '#e2e8f0' }}
    >
      {children}
    </button>
  )
}
