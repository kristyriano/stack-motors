// Small wrapper around fetch for the Stack Motors API
// In development VITE_API_URL is empty and Vite's proxy forwards the calls.
// In production (Vercel) it is the Render URL, https://stack-motors.onrender.com
const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

const request = async (path, { method = 'GET', body, token } = {}) => {
  const headers = { Accept: 'application/json' }
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${API_URL}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  // If we get HTML instead of JSON, the API URL is wrong (e.g. VITE_API_URL missing on Vercel)
  if (!(res.headers.get('content-type') || '').includes('application/json')) {
    throw new Error('Could not reach the Stack Motors API. Please try again in a moment.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

// Users and auth
export const signup = (user) => request('/api/users', { method: 'POST', body: user })
export const signin = (credentials) => request('/auth/signin', { method: 'POST', body: credentials })
export const signout = () => request('/auth/signout')
export const readUser = (id, token) => request(`/api/users/${id}`, { token })
export const updateUser = (id, user, token) => request(`/api/users/${id}`, { method: 'PUT', body: user, token })
export const deleteUser = (id, token) => request(`/api/users/${id}`, { method: 'DELETE', token })

// Vehicles
export const listVehicles = (query = '') =>
  request(`/api/vehicles${query}`).then((data) => (Array.isArray(data) ? data : []))
export const readVehicle = (id) => request(`/api/vehicles/${id}`)
export const createVehicle = (vehicle, token) => request('/api/vehicles', { method: 'POST', body: vehicle, token })
export const updateVehicle = (id, vehicle, token) => request(`/api/vehicles/${id}`, { method: 'PUT', body: vehicle, token })
export const deleteVehicle = (id, token) => request(`/api/vehicles/${id}`, { method: 'DELETE', token })
