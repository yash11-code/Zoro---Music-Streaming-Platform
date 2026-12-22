import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import PasswordInput from '../../components/PasswordInput'
import { fetchProfile, updateProfile } from '../../services/userService'
import { fetchAdminProfile, updateAdminProfile } from '../../services/adminService'

export default function UserInfo() {
  const { login, isAdmin } = useAuth()
  // Admins and regular users live in different collections with different
  // fields (admins have no phone/DOB), so this page calls a different pair
  // of endpoints depending on who's logged in - the form below adapts too.
  const fetchMine = isAdmin ? fetchAdminProfile : fetchProfile
  const updateMine = isAdmin ? updateAdminProfile : updateProfile

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [dob, setDob] = useState('')

  const [changePassword, setChangePassword] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')

  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchMine()
      .then((data) => {
        setName(data.name || '')
        setEmail(data.email || '')
        setPhone(data.phone || '')
        setDob(data.dob ? data.dob.slice(0, 10) : '')
      })
      .catch(() => setLoadError('Could not load your profile. Is the backend running?'))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaved(false)

    const wantsPasswordChange = changePassword && newPassword
    if (wantsPasswordChange && newPassword !== confirmNewPassword) {
      setError('New passwords do not match.')
      return
    }

    if (!isAdmin) {
      const digits = phone.replace(/\D/g, '')
      if (digits.length < 10 || digits.length > 15) {
        setError('Enter a valid phone number (10 to 15 digits).')
        return
      }
    }

    setSubmitting(true)
    try {
      const payload = { name, email }
      if (!isAdmin) {
        payload.phone = phone
        payload.dob = dob || undefined
      }
      if (wantsPasswordChange) payload.password = newPassword
      if (wantsPasswordChange || currentPassword) payload.currentPassword = currentPassword

      const data = await updateMine(payload)
      login(data) // refreshes the token + cached user (name/email may have changed)
      setSaved(true)
      setChangePassword(false)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmNewPassword('')
      setTimeout(() => setSaved(false), 2500)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save changes.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="empty-state">Loading your account...</div>

  return (
    <div>
      <div className="page-header">
        <h2>Account</h2>
        <p>{isAdmin ? 'Update your admin account details.' : 'Update your details, or change your password.'}</p>
      </div>

      {loadError && <p style={{ color: 'var(--danger)' }}>{loadError}</p>}

      <form onSubmit={handleSubmit} style={{ maxWidth: 400 }}>
        <div className="form-field">
          <label>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="form-field">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>

        {!isAdmin && (
          <>
            <div className="form-field">
              <label>Phone number</label>
              <input type="tel" inputMode="tel" placeholder="e.g. 9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              <p className="form-hint">Used to verify you if you forget your password.</p>
            </div>
            <div className="form-field">
              <label>Date of birth (optional)</label>
              <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
            </div>
          </>
        )}

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 14, color: 'var(--text-muted)' }}>
          <input type="checkbox" checked={changePassword} onChange={(e) => setChangePassword(e.target.checked)} style={{ width: 'auto' }} />
          Change password
        </label>

        {changePassword && (
          <>
            <div className="form-field">
              <label>New password</label>
              <PasswordInput value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} autoComplete="new-password" />
            </div>
            <div className="form-field">
              <label>Confirm new password</label>
              <PasswordInput value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} minLength={6} autoComplete="new-password" />
            </div>
          </>
        )}

        <div className="form-field">
          <label>Current password{changePassword ? '' : ' (only needed if changing email or password)'}</label>
          <PasswordInput value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" />
        </div>

        {error && <p className="form-error">{error}</p>}
        <button className="btn-primary" type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save changes'}
        </button>
        {saved && <p className="form-success" style={{ marginTop: 12 }}>Saved.</p>}
      </form>
    </div>
  )
}
