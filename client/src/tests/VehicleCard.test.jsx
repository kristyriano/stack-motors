import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import VehicleCard from '../components/VehicleCard.jsx'

const vehicle = {
  _id: 'abc123',
  make: 'Toyota',
  model: 'Corolla LE',
  year: 2021,
  mileage: 48200,
  price: 21995,
  fuelType: 'Gas',
  transmission: 'Automatic',
  status: 'Reserved',
}

const renderCard = (v) => render(<MemoryRouter><VehicleCard vehicle={v} /></MemoryRouter>)

describe('VehicleCard', () => {
  it('shows the year, make and model as a link to the details page', () => {
    renderCard(vehicle)
    const title = screen.getByRole('link', { name: '2021 Toyota Corolla LE' })
    expect(title).toHaveAttribute('href', '/vehicles/abc123')
  })

  it('formats mileage in km and price in Canadian dollars', () => {
    renderCard(vehicle)
    expect(screen.getByText(/48,200 km/)).toBeInTheDocument()
    expect(screen.getByText('$21,995')).toBeInTheDocument()
  })

  it('shows the status badge with the right style', () => {
    renderCard(vehicle)
    expect(screen.getByText('Reserved')).toHaveClass('badge', 'badge--warn')
  })
})