// pages/HCPListPage.jsx — Healthcare Professionals (white/black theme)

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Search, UserPlus, Building2, Phone, Mail, MapPin, Stethoscope, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchHCPs, createHCP, searchHCPs, clearSearch } from '../redux/hcpSlice'

const EMPTY_HCP = { name: '', specialty: '', hospital: '', city: '', email: '', phone: '' }

export default function HCPListPage() {
  const dispatch = useDispatch()
  const { list, searchResults, loading, error } = useSelector(s => s.hcps)
  const [query,       setQuery]       = useState('')
  const [showForm,    setShowForm]    = useState(false)
  const [newHCP,      setNewHCP]      = useState({ ...EMPTY_HCP })
  const [saving,      setSaving]      = useState(false)

  useEffect(() => { dispatch(fetchHCPs()) }, [])
  useEffect(() => { if (error) toast.error(error) }, [error])

  useEffect(() => {
    if (query.trim().length > 1) {
      const t = setTimeout(() => dispatch(searchHCPs(query)), 400)
      return () => clearTimeout(t)
    } else {
      dispatch(clearSearch())
    }
  }, [query])

  const displayList = query.trim().length > 1 ? searchResults : list

  const handleAdd = () => {
    if (!newHCP.name.trim()) { toast.error('Name is required'); return }
    setSaving(true)
    dispatch(createHCP(newHCP)).unwrap()
      .then(() => { toast.success(`${newHCP.name} added`); setNewHCP({ ...EMPTY_HCP }); setShowForm(false) })
      .catch(err => toast.error(err))
      .finally(() => setSaving(false))
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Healthcare Professionals</h1>
          <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 3 }}>{list.length} HCPs in your network</p>
        </div>
        <button id="add-hcp-btn" className="btn-primary" onClick={() => setShowForm(v => !v)}>
          <UserPlus size={15} /> Add HCP
        </button>
      </div>

      {/* Add HCP form */}
      {showForm && (
        <div className="card fade-in" style={{ padding: 20, marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>New Healthcare Professional</p>
            <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex' }}>
              <X size={16} />
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
            {[
              { key: 'name',      ph: 'Full Name *' },
              { key: 'specialty', ph: 'Specialty' },
              { key: 'hospital',  ph: 'Hospital / Clinic' },
              { key: 'city',      ph: 'City' },
              { key: 'email',     ph: 'Email' },
              { key: 'phone',     ph: 'Phone' },
            ].map(({ key, ph }) => (
              <input key={key} id={`new-hcp-${key}`} type="text"
                className="input-field" style={{ fontSize: 13 }}
                placeholder={ph} value={newHCP[key]}
                onChange={e => setNewHCP({ ...newHCP, [key]: e.target.value })}
              />
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-primary" onClick={handleAdd} disabled={saving}>
              {saving ? 'Saving…' : 'Save HCP'}
            </button>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 24 }}>
        <Search size={15} color="#94a3b8"
          style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        <input id="hcp-search" type="text" value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search by doctor name…"
          className="input-field" style={{ paddingLeft: 40 }}
        />
      </div>

      {/* Loading */}
      {loading && (
        <p style={{ textAlign: 'center', color: '#94a3b8', padding: '48px 0', fontSize: 13 }}>Loading…</p>
      )}

      {/* Cards grid */}
      {!loading && displayList.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {displayList.map(hcp => <HCPCard key={hcp.id} hcp={hcp} />)}
        </div>
      )}

      {/* Empty state */}
      {!loading && displayList.length === 0 && (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          padding: '72px 0', background: '#ffffff',
          border: '1.5px solid #e2e8f0', borderRadius: 16,
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%', background: '#f1f5f9',
            display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
          }}>
            <Stethoscope size={24} color="#cbd5e1" />
          </div>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', marginBottom: 4 }}>
            {query ? `No results for "${query}"` : 'No HCPs yet'}
          </p>
          <p style={{ fontSize: 13, color: '#94a3b8' }}>
            {query ? 'Try a different name' : 'Click "Add HCP" to get started'}
          </p>
        </div>
      )}
    </div>
  )
}

function HCPCard({ hcp }) {
  const initials = hcp.name.replace(/^Dr\.?\s*/i, '').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="card fade-in" style={{ padding: 18, transition: 'box-shadow 0.15s, border-color 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.06)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none' }}
    >
      {/* Avatar + Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div style={{
          width: 42, height: 42, borderRadius: '50%',
          background: '#0f172a', color: '#ffffff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 700, flexShrink: 0,
        }}>
          {initials}
        </div>
        <div>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#0f172a', lineHeight: 1.3 }}>{hcp.name}</p>
          {hcp.specialty && (
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 1 }}>{hcp.specialty}</p>
          )}
        </div>
      </div>

      {/* Details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {hcp.hospital && <Detail icon={<Building2 size={12} />} text={hcp.hospital} />}
        {hcp.city     && <Detail icon={<MapPin    size={12} />} text={hcp.city} />}
        {hcp.phone    && <Detail icon={<Phone     size={12} />} text={hcp.phone} />}
        {hcp.email    && <Detail icon={<Mail      size={12} />} text={hcp.email} />}
      </div>
    </div>
  )
}

function Detail({ icon, text }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
      <span style={{ color: '#94a3b8', flexShrink: 0 }}>{icon}</span>
      <span style={{ fontSize: 12, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {text}
      </span>
    </div>
  )
}
