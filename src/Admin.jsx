import { useEffect, useState } from 'react'
import './admin.css'
import { createShipment, getAdminToken, listShipments, signIn, signOutAdmin, updateShipmentLocation } from './firebaseRest'

function makeTrackingCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'FL'
  for (let i = 0; i < 8; i += 1) code += alphabet[Math.floor(Math.random() * alphabet.length)]
  return code
}

export default function Admin() {
  const [authenticated, setAuthenticated] = useState(Boolean(getAdminToken()))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [shipments, setShipments] = useState([])
  const [selectedCode, setSelectedCode] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ trackingCode: '', recipient: '', origin: '', destination: '', status: 'Processing', location: '', note: '' })

  const refresh = async () => {
    setLoading(true)
    try { setShipments(await listShipments()) } catch (error) { setMessage(error.message) }
    setLoading(false)
  }

  useEffect(() => { if (authenticated) refresh() }, [authenticated])

  const handleLogin = async (event) => {
    event.preventEvent?.(event)
    event.preventDefault()
    setLoginError('')
    try {
      await signIn(email, password)
      setAuthenticated(true)
    } catch (error) {
      setLoginError(error.message)
    }
  }

  const handleCreate = async (event) => {
    event.preventDefault()
    setMessage('')
    const code = form.trackingCode.trim().toUpperCase() || makeTrackingCode()
    const now = new Date().toISOString()
    const shipment = {
      trackingCode: code,
      recipient: form.recipient,
      origin: form.origin,
      destination: form.destination,
      status: form.status,
      note: form.note,
      currentLocation: { location: form.location || form.origin },
      history: [{ location: form.location || form.origin, status: form.status, note: form.note, timestamp: now }],
      createdAt: now,
      updatedAt: now,
    }
    try {
      await createShipment(shipment)
      setForm({ trackingCode: '', recipient: '', origin: '', destination: '', status: 'Processing', location: '', note: '' })
      setSelectedCode(code)
      setMessage(`Shipment ${code} created successfully`)
      refresh()
    } catch (error) { setMessage(error.message) }
  }

  const handleLocationUpdate = async (event) => {
    event.preventDefault()
    if (!selectedCode) return setMessage('Select a shipment first')
    const data = new FormData(event.currentTarget)
    try {
      await updateShipmentLocation(selectedCode, {
        location: data.get('location'),
        status: data.get('status'),
        note: data.get('note'),
      })
      setMessage(`${selectedCode} location updated`)
      event.currentTarget.reset()
      refresh()
    } catch (error) { setMessage(error.message) }
  }

  const logout = () => { signOutAdmin(); setAuthenticated(false) }

  if (!authenticated) {
    return (
      <main className="admin-login-page">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <a className="admin-back" href="#top">← Back to website</a>
          <p className="admin-kicker">FASTLINK CONTROL</p>
          <h1>Admin login</h1>
          <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {loginError && <p className="admin-error">{loginError}</p>}
          <button type="submit">Sign in</button>
        </form>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="#top"><span>FL</span><strong>FASTLINK<br />ADMIN</strong></a>
        <nav><a className="active" href="#admin">Shipments</a><a href="#tracking">Public tracking</a></nav>
        <button type="button" onClick={logout}>Sign out</button>
      </aside>

      <section className="admin-content">
        <header className="admin-header"><div><p>CONTROL CENTER</p><h1>Shipments</h1></div><button type="button" onClick={() => setForm((current) => ({ ...current, trackingCode: makeTrackingCode() }))}>Generate code</button></header>
        {message && <div className="admin-message">{message}</div>}

        <div className="admin-overview">
          <article><span>Total shipments</span><strong>{shipments.length}</strong></article>
          <article><span>In progress</span><strong>{shipments.filter((shipment) => shipment.status !== 'Delivered').length}</strong></article>
          <article><span>Delivered</span><strong>{shipments.filter((shipment) => shipment.status === 'Delivered').length}</strong></article>
        </div>

        <div className="admin-grid">
          <form className="admin-panel" onSubmit={handleCreate}>
            <h2>Create shipment</h2>
            <label>Tracking code<div className="code-row"><input value={form.trackingCode} onChange={(event) => setForm({ ...form, trackingCode: event.target.value.toUpperCase() })} placeholder="Generated automatically" /><button type="button" onClick={() => setForm({ ...form, trackingCode: makeTrackingCode() })}>Generate</button></div></label>
            <label>Recipient<input value={form.recipient} onChange={(event) => setForm({ ...form, recipient: event.target.value })} placeholder="Customer or company" required /></label>
            <div className="form-row"><label>Origin<input value={form.origin} onChange={(event) => setForm({ ...form, origin: event.target.value })} placeholder="City or country of origin" required /></label><label>Destination<input value={form.destination} onChange={(event) => setForm({ ...form, destination: event.target.value })} placeholder="City or country of destination" required /></label></div>
            <label>Initial location<input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="Current city or facility" /></label>
            <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>Processing</option><option>Picked up</option><option>In transit</option><option>At sorting facility</option><option>Out for delivery</option><option>Delivered</option></select></label>
            <label>Update note<textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Shipment received and processed" /></label>
            <button className="admin-primary" type="submit">Create shipment</button>
          </form>

          <div className="admin-right">
            <form className="admin-panel" onSubmit={handleLocationUpdate}>
              <h2>Update location</h2>
              <label>Shipment<select value={selectedCode} onChange={(event) => setSelectedCode(event.target.value)}><option value="">Select tracking code</option>{shipments.map((shipment) => <option key={shipment.trackingCode} value={shipment.trackingCode}>{shipment.trackingCode} — {shipment.recipient}</option>)}</select></label>
              <label>Location name<input name="location" placeholder="Heathrow International Hub" required /></label>
              <label>Status<select name="status"><option>In transit</option><option>At sorting facility</option><option>Out for delivery</option><option>Delivered</option><option>Delayed</option></select></label>
              <label>Update note<textarea name="note" placeholder="Package arrived at the sorting facility" /></label>
              <button className="admin-primary dark" type="submit">Update shipment</button>
            </form>

            <section className="admin-panel shipment-list">
              <h2>Active shipments <span>{shipments.length}</span></h2>
              {loading ? <p>Loading…</p> : shipments.length === 0 ? <p>No shipments yet.</p> : shipments.map((shipment) => (
                <button type="button" className={selectedCode === shipment.trackingCode ? 'shipment-row selected' : 'shipment-row'} key={shipment.trackingCode} onClick={() => setSelectedCode(shipment.trackingCode)}>
                  <strong>{shipment.trackingCode}</strong><span>{shipment.status}</span><small>{shipment.currentLocation?.location || 'Location pending'}</small>
                </button>
              ))}
            </section>
          </div>
        </div>
      </section>
    </main>
  )
}
