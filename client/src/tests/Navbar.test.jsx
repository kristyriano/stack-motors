import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../auth/AuthContext.jsx'

vi.mock('../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }))

const renderNavbar = () => render(<MemoryRouter><Navbar /></MemoryRouter>)

describe('Navbar', () => {
  it('shows Sign in and Get started to visitors', () => {
    useAuth.mockReturnValue({ user: null, logout: vi.fn() })
    renderNavbar()
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Get started' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Add vehicle' })).not.toBeInTheDocument()
  })

  it('shows My Profile, Add vehicle and Sign out to a signed-in user', () => {
    useAuth.mockReturnValue({ user: { name: 'Shuai Ju' }, logout: vi.fn() })
    renderNavbar()
    expect(screen.getByRole('link', { name: 'My Profile' })).toHaveAttribute('href', '/profile')
    expect(screen.getByRole('link', { name: 'Add vehicle' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })
})