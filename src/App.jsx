import { useState, useEffect } from 'react'
import { supabase } from './supabase'

const GOLD = '#c9a96e'
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'ournextreservation'

function extractReelId(url) {
  const match = url.match(/reel\/([A-Za-z0-9_-]+)/)
  return match ? match[1] : ''
}

function ReviewCard({ review, type, adminMode, onEdit, onDelete, deleting, isLast }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, alignItems: 'start',
      marginBottom: isLast ? 0 : 72, paddingBottom: isLast ? 0 : 72,
      borderBottom: isLast ? 'none' : '1px solid #1e1c18'
    }}>
      {/* LEFT */}
      <div>
        <p style={{ fontSize: '0.52rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: GOLD, marginBottom: 10 }}>
          No. {String(review.number).padStart(2, '0')} — {type === 'restaurant' ? 'Restaurant' : 'Hotel'} Review
        </p>
        <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 'clamp(2.8rem, 4.5vw, 4.2rem)', fontWeight: 300, lineHeight: 1, color: '#f0e8d8', marginBottom: 8 }}>
          {review.name}
        </h2>
        <p style={{ fontSize: '0.58rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#6b6459', marginBottom: 32 }}>
          {review.subtitle}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
          {(review.tags || []).map(tag => (
            <span key={tag} style={{ border: '1px solid #2a2620', padding: '4px 12px', fontSize: '0.52rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6459' }}>
              {tag}
            </span>
          ))}
        </div>
        {review.verdict && (
          <p style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '1.25rem', fontStyle: 'italic', fontWeight: 300, color: '#f0e8d8', lineHeight: 1.65, borderLeft: `1px solid ${GOLD}`, paddingLeft: 18, marginBottom: 22 }}>
            "{review.verdict}"
          </p>
        )}
        <p style={{ fontSize: '0.73rem', lineHeight: 2, color: 'rgba(240,232,216,0.5)', letterSpacing: '0.02em' }}>
          {review.body}
        </p>
        {adminMode && (
          <div style={{ marginTop: 24, display: 'flex', gap: 8 }}>
            <button onClick={() => onEdit(review)} style={{ fontSize: '0.52rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: GOLD, background: 'transparent', border: '1px solid #2a2620', padding: '6px 14px', cursor: 'pointer' }}>Edit</button>
            <button onClick={() => onDelete(review.id)} disabled={deleting === review.id} style={{ fontSize: '0.52rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#6b6459', background: 'transparent', border: '1px solid #2a2620', padding: '6px 14px', cursor: 'pointer' }}>
              {deleting === review.id ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        )}
      </div>

      {/* RIGHT: Reel */}
      <div style={{ background: '#131210', border: '1px solid #2a2620' }}>
        <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #2a2620' }}>
          <span style={{ fontSize: '0.52rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: '#6b6459' }}>Watch the Reel</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth="1.5" opacity="0.6">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill={GOLD} stroke="none" />
          </svg>
        </div>
        <div style={{ minHeight: 340, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a09', padding: '32px 20px', flexDirection: 'column', gap: 14, textAlign: 'center' }}>
          {review.instagram_url ? (
            <iframe
              src={`https://www.instagram.com/reel/${extractReelId(review.instagram_url)}/embed/`}
              width="100%" height="420" frameBorder="0" scrolling="no" allowTransparency="true"
              style={{ border: 'none' }}
            />
          ) : (
            <>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth="1" opacity="0.3">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <circle cx="12" cy="12" r="4" />
              </svg>
              <p style={{ fontSize: '0.58rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#6b6459', lineHeight: 2 }}>
                {adminMode ? 'Edit this review to add a Reel URL' : 'Instagram Reel coming soon'}
              </p>
            </>
          )}
        </div>
        <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.52rem', letterSpacing: '0.18em', color: '#6b6459' }}>{review.year}</span>
          {review.instagram_url && (
            <a href={review.instagram_url} target="_blank" rel="noreferrer" style={{ fontSize: '0.52rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: GOLD, textDecoration: 'none' }}>
              View on Instagram →
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function Modal({ editing, form, setForm, onSave, onClose, saving, type }) {
  const fields = [
    { key: 'name', label: type === 'restaurant' ? 'Restaurant Name' : 'Hotel Name', input: 'input' },
    { key: 'subtitle', label: type === 'restaurant' ? 'Cuisine / Category (e.g. Italian — Fine Dining)' : 'Location / Type (e.g. Boutique Hotel — Amalfi Coast)', input: 'input' },
    { key: 'year', label: 'Year', input: 'input' },
    { key: 'tags', label: 'Tags (comma separated)', input: 'input' },
    { key: 'verdict', label: 'Verdict Quote', input: 'textarea' },
    { key: 'body', label: 'Review Body', input: 'textarea' },
    { key: 'instagram_url', label: 'Instagram Reel URL', input: 'input' },
  ]
  return (
    <div onClick={e => { if (e.target === e.currentTarget) onClose() }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#131210', border: '1px solid #2a2620', maxWidth: 560, width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ padding: '22px 28px', borderBottom: '1px solid #2a2620', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '1.4rem', fontWeight: 300, color: GOLD }}>
            {editing === 'new' ? `New ${type === 'restaurant' ? 'Restaurant' : 'Hotel'}` : 'Edit Review'}
          </span>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#6b6459', fontSize: '1.1rem', cursor: 'pointer' }}>✕</button>
        </div>
        <div style={{ padding: '28px' }}>
          {fields.map(field => (
            <div key={field.key} style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: '0.52rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: '#6b6459', marginBottom: 7 }}>{field.label}</label>
              {field.input === 'input' ? (
                <input value={form[field.key] || ''} onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                  style={{ width: '100%', background: '#0c0b09', border: '1px solid #2a2620', color: '#f0e8d8', padding: '9px 12px', fontSize: '0.78rem', fontFamily: 'inherit', fontWeight: 300, outline: 'none' }} />
              ) : (
                <textarea value={form[field.key] || ''} onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                  style={{ width: '100%', background: '#0c0b09', border: '1px solid #2a2620', color: '#f0e8d8', padding: '9px 12px', fontSize: '0.78rem', fontFamily: 'inherit', fontWeight: 300, outline: 'none', minHeight: 90, resize: 'vertical' }} />
              )}
            </div>
          ))}
        </div>
        <div style={{ padding: '18px 28px', borderTop: '1px solid #2a2620', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button onClick={onClose} style={{ fontSize: '0.58rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6459', background: 'transparent', border: '1px solid #2a2620', padding: '9px 22px', cursor: 'pointer' }}>Cancel</button>
          <button onClick={onSave} disabled={saving} style={{ fontSize: '0.58rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#0c0b09', background: GOLD, border: 'none', padding: '9px 22px', cursor: 'pointer' }}>
            {saving ? 'Saving…' : 'Save Review'}
          </button>
        </div>
      </div>
    </div>
  )
}

function PasswordPrompt({ onSuccess }) {
  const [pw, setPw] = useState('')
  const [error, setError] = useState(false)
  const attempt = () => {
    if (pw === ADMIN_PASSWORD) { onSuccess() }
    else { setError(true); setPw('') }
  }
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#131210', border: '1px solid #2a2620', maxWidth: 360, width: '100%', padding: '36px 32px' }}>
        <p style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '1.5rem', fontWeight: 300, color: GOLD, marginBottom: 24, fontStyle: 'italic' }}>Enter password</p>
        <input
          type="password" value={pw} onChange={e => { setPw(e.target.value); setError(false) }}
          onKeyDown={e => e.key === 'Enter' && attempt()}
          placeholder="Password"
          style={{ width: '100%', background: '#0c0b09', border: `1px solid ${error ? '#c0392b' : '#2a2620'}`, color: '#f0e8d8', padding: '10px 14px', fontSize: '0.85rem', fontFamily: 'inherit', outline: 'none', marginBottom: 8 }}
        />
        {error && <p style={{ fontSize: '0.6rem', color: '#c0392b', letterSpacing: '0.1em', marginBottom: 16 }}>Incorrect password</p>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
          <button onClick={onSuccess.bind(null, false)} style={{ fontSize: '0.58rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6459', background: 'transparent', border: '1px solid #2a2620', padding: '9px 22px', cursor: 'pointer' }}>Cancel</button>
          <button onClick={attempt} style={{ fontSize: '0.58rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#0c0b09', background: GOLD, border: 'none', padding: '9px 22px', cursor: 'pointer' }}>Enter</button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [tab, setTab] = useState('restaurants')
  const [restaurants, setRestaurants] = useState([])
  const [hotels, setHotels] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [adminMode, setAdminMode] = useState(false)
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [error, setError] = useState(null)

  const currentList = tab === 'restaurants' ? restaurants : hotels
  const currentType = tab === 'restaurants' ? 'restaurant' : 'hotel'

  useEffect(() => {
    loadReviews()
  }, [])

  const loadReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .order('number', { ascending: true })
      if (error) throw error
      setRestaurants(data.filter(r => r.type === 'restaurant'))
      setHotels(data.filter(r => r.type === 'hotel'))
    } catch (err) {
      setError('Could not load reviews. Check your Supabase configuration.')
      console.error(err)
    }
    setLoaded(true)
  }

  const openNew = () => {
    setForm({ name: '', subtitle: '', tags: '', verdict: '', body: '', instagram_url: '', year: new Date().getFullYear().toString() })
    setEditing('new')
  }

  const openEdit = (review) => {
    setForm({ ...review, tags: (review.tags || []).join(', ') })
    setEditing(review.id)
  }

  const closeEditor = () => { setEditing(null); setForm({}) }

  const handleSave = async () => {
    setSaving(true)
    const tagsArr = (form.tags || '').split(',').map(t => t.trim()).filter(Boolean)
    const payload = {
      name: form.name,
      subtitle: form.subtitle,
      tags: tagsArr,
      verdict: form.verdict,
      body: form.body,
      instagram_url: form.instagram_url,
      year: form.year,
      type: currentType,
    }
    try {
      if (editing === 'new') {
        const number = currentList.length + 1
        const { error } = await supabase.from('reviews').insert([{ ...payload, number }])
        if (error) throw error
      } else {
        const { error } = await supabase.from('reviews').update(payload).eq('id', editing)
        if (error) throw error
      }
      await loadReviews()
    } catch (err) {
      alert('Error saving review: ' + err.message)
    }
    setSaving(false)
    closeEditor()
  }

  const handleDelete = async (id) => {
    setDeleting(id)
    try {
      const { error } = await supabase.from('reviews').delete().eq('id', id)
      if (error) throw error
      await loadReviews()
    } catch (err) {
      alert('Error deleting: ' + err.message)
    }
    setDeleting(null)
  }

  const handleAdminClick = () => {
    if (adminMode) { setAdminMode(false) }
    else { setShowPasswordPrompt(true) }
  }

  const handlePasswordSuccess = (success) => {
    setShowPasswordPrompt(false)
    if (success !== false) setAdminMode(true)
  }

  const tabBtn = (t, label) => (
    <button onClick={() => setTab(t)} style={{ fontSize: '0.6rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: tab === t ? GOLD : '#6b6459', background: 'transparent', border: 'none', borderBottom: `1px solid ${tab === t ? GOLD : 'transparent'}`, padding: '6px 0', cursor: 'pointer', marginRight: 36, transition: 'all 0.2s' }}>
      {label}
    </button>
  )

  if (!loaded) return (
    <div style={{ background: '#0c0b09', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontFamily: 'Georgia, serif', color: GOLD, fontSize: '1.1rem', fontStyle: 'italic' }}>Loading…</span>
    </div>
  )

  return (
    <div style={{ background: '#0c0b09', minHeight: '100vh', color: '#f0e8d8', fontFamily: "'Montserrat', Georgia, sans-serif", fontWeight: 300 }}>

      {/* NAV */}
      <div style={{ position: 'sticky', top: 0, zIndex: 50, padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(12,11,9,0.97)', borderBottom: '1px solid #1e1c18' }}>
        <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '0.95rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: GOLD }}>
          Our Next Reservation
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={handleAdminClick} style={{ fontSize: '0.58rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: adminMode ? '#0c0b09' : GOLD, background: adminMode ? GOLD : 'transparent', border: `1px solid ${GOLD}`, padding: '7px 18px', cursor: 'pointer' }}>
            {adminMode ? 'Exit Edit Mode' : 'Edit Mode'}
          </button>
          {adminMode && (
            <button onClick={openNew} style={{ fontSize: '0.58rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#0c0b09', background: GOLD, border: 'none', padding: '7px 18px', cursor: 'pointer' }}>
              + Add {tab === 'restaurants' ? 'Restaurant' : 'Hotel'}
            </button>
          )}
        </div>
      </div>

      {/* HERO */}
      <div style={{ padding: '80px 40px 64px', borderBottom: '1px solid #1e1c18', background: 'radial-gradient(ellipse 60% 60% at 70% 50%, rgba(201,169,110,0.06) 0%, transparent 70%)' }}>
        <p style={{ fontSize: '0.58rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: GOLD, marginBottom: 18 }}>A dining & travel journal</p>
        <h1 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 'clamp(3rem, 7vw, 6rem)', fontWeight: 300, lineHeight: 0.93, color: '#f0e8d8' }}>
          Our Next<br /><em style={{ fontStyle: 'italic', color: GOLD }}>Reservation</em>
        </h1>
        <p style={{ marginTop: 24, fontSize: '0.65rem', letterSpacing: '0.15em', color: '#6b6459', maxWidth: 400, lineHeight: 2, textTransform: 'uppercase' }}>
          Honest reviews. Candid moments.<br />The restaurants and hotels worth returning to.
        </p>
      </div>

      {/* TABS */}
      <div style={{ padding: '24px 40px 0', borderBottom: '1px solid #1e1c18' }}>
        {tabBtn('restaurants', 'Restaurants')}
        {tabBtn('hotels', 'Hotels')}
      </div>

      {/* REVIEWS */}
      <div style={{ padding: '64px 40px', maxWidth: 1080, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 56 }}>
          <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '0.85rem', color: GOLD, letterSpacing: '0.1em' }}>
            {tab === 'restaurants' ? 'Restaurants' : 'Hotels'}
          </span>
          <span style={{ fontSize: '0.55rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#6b6459' }}>
            {currentList.length} {currentList.length === 1 ? 'entry' : 'entries'}
          </span>
          <div style={{ flex: 1, height: 1, background: '#2a2620' }} />
        </div>

        {error && (
          <div style={{ border: '1px solid #c0392b', padding: '20px 24px', marginBottom: 40, fontSize: '0.72rem', color: '#e74c3c', lineHeight: 1.8 }}>
            ⚠ {error}<br />
            <span style={{ color: '#6b6459', fontSize: '0.65rem' }}>Make sure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set correctly.</span>
          </div>
        )}

        {!error && currentList.length === 0 && (
          <p style={{ textAlign: 'center', padding: '60px 0', fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '1.6rem', fontStyle: 'italic', color: '#6b6459', fontWeight: 300 }}>
            No {tab} reviewed yet — add your first one.
          </p>
        )}

        {currentList.map((review, i) => (
          <ReviewCard key={review.id} review={review} type={currentType} adminMode={adminMode} onEdit={openEdit} onDelete={handleDelete} deleting={deleting} isLast={i === currentList.length - 1} />
        ))}
      </div>

      {/* CONTACT */}
      <div style={{ borderTop: '1px solid #1e1c18', padding: '80px 40px', textAlign: 'center', background: 'radial-gradient(ellipse 50% 80% at 50% 100%, rgba(201,169,110,0.05) 0%, transparent 70%)' }}>
        <p style={{ fontSize: '0.58rem', letterSpacing: '0.4em', textTransform: 'uppercase', color: GOLD, marginBottom: 20 }}>Get in touch</p>
        <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 300, color: '#f0e8d8', marginBottom: 20, lineHeight: 1.2 }}>
          Have a restaurant or hotel<br /><em style={{ fontStyle: 'italic', color: GOLD }}>we should visit?</em>
        </h2>
        <p style={{ fontSize: '0.65rem', letterSpacing: '0.1em', color: '#6b6459', marginBottom: 36, lineHeight: 2, maxWidth: 400, margin: '0 auto 36px' }}>
          We love discovering new places. Reach out with recommendations, collaborations, or just to say hello.
        </p>
        <a href="mailto:ournextreservation@gmail.com" style={{ display: 'inline-block', fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '1.15rem', fontStyle: 'italic', color: GOLD, textDecoration: 'none', borderBottom: `1px solid rgba(201,169,110,0.4)`, paddingBottom: 4, letterSpacing: '0.04em' }}>
          ournextreservation@gmail.com
        </a>
      </div>

      {/* FOOTER */}
      <div style={{ padding: '32px 40px', borderTop: '1px solid #1e1c18', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: '0.85rem', letterSpacing: '0.2em', color: GOLD, opacity: 0.4 }}>Our Next Reservation</div>
        <p style={{ fontSize: '0.52rem', letterSpacing: '0.15em', color: '#6b6459', textTransform: 'uppercase' }}>
          {restaurants.length + hotels.length} review{(restaurants.length + hotels.length) !== 1 ? 's' : ''} and counting
        </p>
      </div>

      {showPasswordPrompt && <PasswordPrompt onSuccess={handlePasswordSuccess} />}
      {editing && <Modal editing={editing} form={form} setForm={setForm} onSave={handleSave} onClose={closeEditor} saving={saving} type={currentType} />}
    </div>
  )
}
