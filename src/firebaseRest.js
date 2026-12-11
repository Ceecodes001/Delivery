const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || 'delivery-4839e'
const apiKey = import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAVawkMA750S4klYALEKot5Akr-Mjyg4dA'

const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`

function encodeValue(value) {
  if (value === null || value === undefined) return { nullValue: null }
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value }
  if (typeof value === 'boolean') return { booleanValue: value }
  if (typeof value === 'object') {
    if (Array.isArray(value)) return { arrayValue: { values: value.map(encodeValue) } }
    return { mapValue: { fields: Object.fromEntries(Object.entries(value).map(([key, item]) => [key, encodeValue(item)])) } }
  }
  return { stringValue: String(value) }
}

function decodeValue(value = {}) {
  if ('stringValue' in value) return value.stringValue
  if ('integerValue' in value) return Number(value.integerValue)
  if ('doubleValue' in value) return value.doubleValue
  if ('booleanValue' in value) return value.booleanValue
  if ('nullValue' in value) return null
  if ('timestampValue' in value) return value.timestampValue
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decodeValue)
  if ('mapValue' in value) {
    return Object.fromEntries(Object.entries(value.mapValue.fields || {}).map(([key, item]) => [key, decodeValue(item)]))
  }
  return null
}

export function toFirestoreDocument(data) {
  return { fields: Object.fromEntries(Object.entries(data).map(([key, value]) => [key, encodeValue(value)])) }
}

export function fromFirestoreDocument(document) {
  if (!document?.fields) return null
  return Object.fromEntries(Object.entries(document.fields).map(([key, value]) => [key, decodeValue(value)]))
}

export async function signIn(email, password) {
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error?.message || 'Unable to sign in')
  sessionStorage.setItem('fastlink_admin_token', data.idToken)
  sessionStorage.setItem('fastlink_admin_email', data.email)
  return data
}

export function getAdminToken() {
  return sessionStorage.getItem('fastlink_admin_token')
}

export function signOutAdmin() {
  sessionStorage.removeItem('fastlink_admin_token')
  sessionStorage.removeItem('fastlink_admin_email')
}

async function firestoreRequest(path, options = {}) {
  const token = getAdminToken()
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${baseUrl}${path}`, { ...options, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const details = data.error?.message || data.error?.status || 'Firebase request failed'
    throw new Error(details)
  }
  return data
}

export async function createShipment(shipment) {
  const code = shipment.trackingCode
  return firestoreRequest(`/shipments/${encodeURIComponent(code)}`, {
    method: 'PATCH',
    body: JSON.stringify(toFirestoreDocument(shipment)),
  })
}

export async function listShipments() {
  const data = await firestoreRequest('/shipments?pageSize=100')
  return (data.documents || []).map(fromFirestoreDocument)
}

export async function getShipment(code) {
  try {
    const data = await firestoreRequest(`/shipments/${encodeURIComponent(code.toUpperCase())}`)
    return fromFirestoreDocument(data)
  } catch (error) {
    if (String(error.message).includes('NOT_FOUND')) return null
    throw error
  }
}

export async function updateShipmentLocation(code, update) {
  const existing = await getShipment(code)
  if (!existing) throw new Error('Shipment not found')

  const now = new Date().toISOString()
  const history = [
    ...(existing.history || []),
    { location: update.location, status: update.status, note: update.note, timestamp: now },
  ]

  const shipment = {
    ...existing,
    currentLocation: { location: update.location },
    status: update.status,
    note: update.note,
    updatedAt: now,
    history,
  }

  return createShipment(shipment)
}
