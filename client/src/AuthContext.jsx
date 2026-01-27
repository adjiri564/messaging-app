import React, { createContext, useState, useEffect } from 'react'
import api from './api'
import { useNavigate } from 'react-router-dom'

export const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null
    } catch {
      return null
    }
  })
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token && !user) {
      api.get('/api/auth/me').then(res => setUser(res.data.user)).catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      })
    }
  }, [])

  const refresh = async () => {
    try {
      const res = await api.get('/api/auth/me')
      setUser(res.data.user)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      return res.data.user
    } catch (e) {
      return null
    }
  }

  const login = async (identifier, password) => {
    const res = await api.post('/api/auth/login', { identifier, password })
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    return res.data.user
  }

  const register = async (payload) => {
    const res = await api.post('/api/auth/register', payload)
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    setUser(res.data.user)
    return res.data.user
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    navigate('/login')
  }

  const updateLocalUser = (u) => {
    setUser(u)
    if (u) localStorage.setItem('user', JSON.stringify(u))
    else {
      localStorage.removeItem('user')
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, refresh, updateLocalUser }}>
      {children}
    </AuthContext.Provider>
  )
}
