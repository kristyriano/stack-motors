import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { readUser, updateUser, deleteUser, listVehicles } from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'

const date = (d) => (d ? new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' }) : '')

// My Profile: read, update and delete the signed-in user (user CRUD on the front end)
export default function Profile() {
  const { user, token, updateSessionUser, logout } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [myVehicles, setMyVehicles] = useState([])
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    readUser(user._id, token)
      .then((p) => { setProfile(p); setValues({ name: p.name, email: p.email, password: '' }) })
      .catch((err) => setError(err.message))
    listVehicles()
      .then((list) => setMyVehicles(list.filter((v) => v.owner?._id === user._id)))
      .catch(() => {})
  }, [user._id, token])

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value })

  const handleSave = async (e) => {
    e.preventDefault()
    setError(''); setMessage('')
    if (values.password && values.password.length < 6) return setError('Password must be at least 6 characters.')
    const changes = { name: values.name, email: values.email }
    if (values.password) changes.password = values.password
    setSaving(true)
    try {
      const updated = await updateUser(user._id, changes, token)
      setProfile(updated)
      setValues({ name: updated.name, email: updated.email, password: '' })
      updateSessionUser({ name: updated.name, email: updated.email })
      setEditing(false)
      setMessage('Your profile was updated.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete your account? This cannot be undone.')) return
    try {
      await deleteUser(user._id, token)
      await logout()
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
    }
  }

  if (!profile) {
    return <section className="section page"><div className="container narrow"><p className="muted">{error || 'Loading profile…'}</p></div></section>
  }

  return (
    <section className="section page">
      <div className="container mid">
        <div className="profile card">
          <div className="profile__head">
            <span className="avatar avatar--lg" aria-hidden="true">{profile.name.trim().charAt(0).toUpperCase()}</span>
            <div>
              <p className="eyebrow">My Profile</p>
              <h1>{profile.name}</h1>
              <p className="muted">{profile.email} · Member since {date(profile.created)}</p>
            </div>
          </div>

          {message && <p className="notice" role="status">{message}</p>}
          {error && <p className="alert" role="alert">{error}</p>}

          {editing ? (
            <form className="form" onSubmit={handleSave} noValidate>
              <label>Full name<input name="name" value={values.name} onChange={handleChange} required /></label>
              <label>Email<input type="email" name="email" value={values.email} onChange={handleChange} required /></label>
              <label>New password <small>(leave empty to keep your current password)</small>
                <input type="password" name="password" value={values.password} onChange={handleChange} autoComplete="new-password" />
              </label>
              <div className="form__actions">
                <button type="button" className="btn btn--ghost" onClick={() => { setEditing(false); setValues({ name: profile.name, email: profile.email, password: '' }) }}>Cancel</button>
                <button className="btn btn--primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
              </div>
            </form>
          ) : (
            <>
              <dl className="details">
                <div><dt>Full name</dt><dd>{profile.name}</dd></div>
                <div><dt>Email</dt><dd>{profile.email}</dd></div>
                <div><dt>Role</dt><dd className="cap">{profile.role}</dd></div>
                <div><dt>Vehicles listed</dt><dd>{myVehicles.length}</dd></div>
              </dl>
              <div className="form__actions profile__actions">
                <button type="button" className="btn btn--danger" onClick={handleDelete}>Delete account</button>
                <button type="button" className="btn btn--primary" onClick={() => { setMessage(''); setEditing(true) }}>Edit profile</button>
              </div>
            </>
          )}
        </div>

        <div className="section__head mine__head">
          <h2>My vehicles</h2>
          <Link to="/vehicles/new" className="btn btn--primary btn--sm">+ Add vehicle</Link>
        </div>
        {myVehicles.length === 0 ? (
          <p className="muted">You haven't added any vehicles yet.</p>
        ) : (
          <ul className="mine">
            {myVehicles.map((v) => (
              <li key={v._id}>
                <Link to={`/vehicles/${v._id}`}>{v.year} {v.make} {v.model}</Link>
                <span className={`badge ${v.status === 'Reserved' ? 'badge--warn' : v.status === 'Sold' ? 'badge--sold' : ''}`}>{v.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
