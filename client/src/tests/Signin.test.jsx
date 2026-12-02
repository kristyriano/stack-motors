import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import Signin from '../pages/Signin.jsx'
import { signin } from '../api/api.js'

vi.mock('../api/api.js', () => ({ signin: vi.fn() }))
vi.mock('../auth/AuthContext.jsx', () => ({ useAuth: () => ({ login: vi.fn() }) }))

const renderSignin = () => render(<MemoryRouter><Signin /></MemoryRouter>)

describe('Signin page', () => {
  it('renders the email and password fields and the Sign in button', () => {
    renderSignin()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('sends what the user typed and shows the error from the API', async () => {
    signin.mockRejectedValue(new Error("Email and password don't match."))
    const user = userEvent.setup()
    renderSignin()

    await user.type(screen.getByLabelText('Email'), 'test@stackmotors.ca')
    await user.type(screen.getByLabelText('Password'), 'wrongpass')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(signin).toHaveBeenCalledWith({ email: 'test@stackmotors.ca', password: 'wrongpass' })
    expect(await screen.findByRole('alert')).toHaveTextContent("Email and password don't match.")
  })
})