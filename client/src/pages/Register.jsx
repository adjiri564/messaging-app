import React, { useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../AuthContext'

export default function Register(){
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState(null)
  const { register } = useContext(AuthContext)
  const nav = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    try{
      await register({ username, email, password })
      nav('/')
    } catch (e){
      setErr(e.response?.data?.error || 'Registration failed')
    }
  }

  return (
    <div className="auth-page">
      <form className="card" onSubmit={submit}>
        <h2>Register</h2>
        {err && <div className="error">{err}</div>}
        <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button type="submit">Register</button>
        <div className="muted">Have an account? <Link to="/login">Login</Link></div>
      </form>
    </div>
  )
}
