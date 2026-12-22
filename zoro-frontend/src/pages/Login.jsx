import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Brand from '../components/Brand'
import PasswordInput from '../components/PasswordInput'
import { loginUser, loginAdmin } from '../services/authService'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [asAdmin, setAsAdmin] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const data = asAdmin ? await loginAdmin({ email, password }) : await loginUser({ email, password })
      login(data) // stores token + user, updates AuthContext
      navigate('/home')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log in. Is the backend running?')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-wordmark" aria-hidden="true">ZORO</div>
      <div className="auth-card">
        <Brand />
        <h2>Welcome back</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: 16 }}>
          Log in and get back to the music.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-field">
            <label>Password</label>
            <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 14, color: 'var(--text-muted)' }}>
            <input type="checkbox" checked={asAdmin} onChange={(e) => setAsAdmin(e.target.checked)} style={{ width: 'auto' }} />
            Log in as admin
          </label>
          {error && <p style={{ color: 'var(--danger)', fontSize: 14, marginBottom: 14 }}>{error}</p>}
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>
        <div className="auth-switch" style={{ marginBottom: 6 }}>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <div className="auth-switch">
          New to the seas? <Link to="/register">Let's find One Piece together</Link>
        </div>
      </div>
    </div>
  )
}
