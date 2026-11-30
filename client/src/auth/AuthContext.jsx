import { createContext, useContext, useState } from 'react'
import auth from './auth-helper.js'
import { signout as apiSignout } from '../api/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(auth.isAuthenticated())

  const login = (jwt) => {
    auth.authenticate(jwt)
    setSession(jwt)
  }

  // Keeps the navbar in sync after the user edits their profile
  const updateSessionUser = (changes) => {
    const next = { ...session, user: { ...session.user, ...changes } }
    auth.authenticate(next)
    setSession(next)
  }

  const logout = async () => {
    auth.clearJWT()
    setSession(false)
    try { await apiSignout() } catch { /* the token is already removed */ }
  }

  return (
    <AuthContext.Provider value={{ user: session ? session.user : null, token: session ? session.token : null, login, logout, updateSessionUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
