import { useState } from 'react'
import { Link } from 'react-router-dom'
import Brand from '../components/Brand'
import PasswordInput from '../components/PasswordInput'
import { forgotPassword } from '../services/authService'

// No email service is connected, so instead of an emailed link the user proves
// who they are with the email and phone number they registered with, and
// chooses a new password right here.
export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const data = await forgotPassword({ email, phone, newPassword })
      setDone(data.message)
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Is the backend running?')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-wordmark" aria-hidden="true">ZORO</div>
      <div className="auth-card">
        <Brand />
        <h2>Reset password</h2>

        {done ? (
          <div>
            <p className="form-success" style={{ marginTop: 8 }}>{done}</p>
            <Link to="/" className="btn-primary btn-link">Back to login</Link>
          </div>
        ) : (
          <>
            <p className="auth-sub">
              Enter the email and phone number you registered with, then choose a new password.
            </p>
            <form onSubmit={handleSubmit}>
              <div className="form-field">
                <label>Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="form-field">
                <label>Registered phone number</label>
                <input type="tel" inputMode="tel" placeholder="e.g. 9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <div className="form-field">
                <label>New password</label>
                <PasswordInput value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} autoComplete="new-password" />
              </div>
              <div className="form-field">
                <label>Confirm new password</label>
                <PasswordInput value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} autoComplete="new-password" />
              </div>
              {error && <p className="form-error">{error}</p>}
              <button className="btn-primary" type="submit" disabled={submitting}>
                {submitting ? 'Checking...' : 'Reset password'}
              </button>
            </form>
            <div className="auth-switch">
              <Link to="/">Back to login</Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
