import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { readVehicle, deleteVehicle } from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import CarIllustration from '../components/CarIllustration.jsx'

const money = (n) => Number(n).toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 })
const badgeClass = { Available: '', Reserved: 'badge--warn', Sold: 'badge--sold' }

// Read one vehicle (GET /api/vehicles/:id); the owner can also edit or delete it from here
export default function VehicleDetails() {
  const { vehicleId } = useParams()
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [v, setV] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    readVehicle(vehicleId).then(setV).catch((err) => setError(err.message))
  }, [vehicleId])

  const handleDelete = async () => {
    if (!window.confirm(`Delete the ${v.year} ${v.make} ${v.model}?`)) return
    try {
      await deleteVehicle(v._id, token)
      navigate('/inventory')
    } catch (err) {
      setError(err.message)
    }
  }

  if (error) {
    return <section className="section page"><div className="container narrow"><p className="alert">{error}</p><Link to="/inventory" className="btn btn--ghost">Back to inventory</Link></div></section>
  }
  if (!v) return <section className="section page"><div className="container"><p className="muted">Loading vehicle…</p></div></section>

  const canEdit = user && (user.role === 'admin' || v.owner?._id === user._id)
  const rows = [
    ['Year', v.year], ['Make', v.make], ['Model', v.model],
    ['Mileage', `${Number(v.mileage).toLocaleString('en-CA')} km`],
    ['Fuel type', v.fuelType], ['Transmission', v.transmission],
    ['Color', v.color], ['Condition', v.condition], ['VIN', v.vin],
    ['Listed by', v.owner?.name],
  ].filter(([, val]) => val)

  return (
    <section className="section page">
      <div className="container">
        <Link to="/inventory" className="link-back">← Back to inventory</Link>
        <div className="detail">
          <div className="detail__img">
            {v.imageUrl ? <img src={v.imageUrl} alt={`${v.year} ${v.make} ${v.model}`} /> : <CarIllustration color="#C9D3DE" />}
          </div>
          <div className="detail__body">
            <span className={`badge ${badgeClass[v.status] || ''}`}>{v.status}</span>
            <h1>{v.year} {v.make} {v.model}</h1>
            <p className="detail__price">{money(v.price)}</p>
            {v.description && <p className="detail__desc">{v.description}</p>}
            <dl className="details">
              {rows.map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}
            </dl>
            {canEdit && (
              <div className="car__actions">
                <Link to={`/vehicles/${v._id}/edit`} className="btn btn--primary">Edit vehicle</Link>
                <button type="button" className="btn btn--danger" onClick={handleDelete}>Delete</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
