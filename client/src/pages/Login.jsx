import React, { useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../AuthContext'

export default function Login(){
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState(null)
  const { login } = useContext(AuthContext)
  const nav = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    try{
      await login(identifier, password)
      nav('/')
    } catch (e){
      setErr(e.response?.data?.error || 'Login failed')
    }
  }

  return (
    <div className="auth-page">
      <form className="card" onSubmit={submit}>
        <h2>Login</h2>
        {err && <div className="error">{err}</div>}
        <input placeholder="username or email" value={identifier} onChange={e=>setIdentifier(e.target.value)} />
        <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button type="submit">Login</button>
        <div className="muted">No account? <Link to="/register">Register</Link></div>
      </form>
    </div>
  )
}
