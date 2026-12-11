import React, { createContext, useContext } from 'react'
import { setToken } from '../api/axios'

const AuthContext = createContext(null)

const DEFAULT_USER = {
  id: 'usr-student-6a72',
  email: 'student@campus.edu',
  role: 'submitter',
  name: 'Campus Researcher',
}

const createDefaultToken = () => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const exp = Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60
  const payload = btoa(
    JSON.stringify({
      sub: DEFAULT_USER.id,
      email: DEFAULT_USER.email,
      role: DEFAULT_USER.role,
      type: 'user',
      exp,
    })
  )
  const signature = btoa('campusgrid_session_signature')
  return `${header}.${payload}.${signature}`
}

const DEFAULT_TOKEN = createDefaultToken()
setToken(DEFAULT_TOKEN)

export function AuthProvider({ children }) {
  return (
    <AuthContext.Provider
      value={{
        user: DEFAULT_USER,
        token: DEFAULT_TOKEN,
        loading: false,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
