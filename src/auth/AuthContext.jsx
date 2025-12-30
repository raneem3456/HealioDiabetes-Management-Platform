import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)

  useEffect(() => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    if (savedToken && savedUser) {
      setToken(savedToken)
      try { 
        const parsedUser = JSON.parse(savedUser)
        // Ensure user has role property
        if (parsedUser && parsedUser.email) {
          setUser(parsedUser)
        }
      } catch (err) {
        console.error('Error parsing saved user:', err)
      }
    }
  }, [])

  const value = useMemo(() => ({
    user,
    token,
    login: (nextUser, nextToken) => {
      // Ensure user object has all required properties
      if (!nextUser || !nextUser.email) {
        console.error('Invalid user object provided to login:', nextUser)
        return
      }
      // Ensure role is preserved
      if (!nextUser.role) {
        console.warn('User object missing role property:', nextUser)
      }
      setUser(nextUser)
      setToken(nextToken)
      localStorage.setItem('user', JSON.stringify(nextUser))
      if (nextToken) localStorage.setItem('token', nextToken)
    },
    logout: () => {
      setUser(null)
      setToken(null)
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    }
  }), [user, token])

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}


