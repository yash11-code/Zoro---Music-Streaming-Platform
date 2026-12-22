import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import PasswordInput from '../../components/PasswordInput'
import { fetchAllAdmins, createAdmin, deleteAdmin } from '../../services/adminService'

export default function AdminInfo() {
  const { isSuperAdmin, user } = useAuth()
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchAllAdmins()
      .then(setAdmins)
      .catch(() => setLoadError('Could not load admins. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  const removeAdmin = async (id) => {
    if (!window.confirm('Remove this admin? This cannot be undone.')) return
    try {
      await deleteAdmin(id)
      setAdmins(admins.filter((a) => a._id !== id))
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Could not remove this admin.')
    }
  }

  const addAdmin = async (e) => {
    e.preventDefault()
    setFormError('')

    if (form.password !== form.confirmPassword) {
      setFormError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      // The superadmin sets this admin's password directly - the new admin
      // logs in with whatever is typed here, there's no separate signup step.
      const newAdmin = await createAdmin({ name: form.name, email: form.email, password: form.password })
      setAdmins([newAdmin, ...admins])
      setForm({ name: '', email: '', password: '', confirmPassword: '' })
      setShowForm(false)
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not add this admin.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <div className="toolbar">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h2>Admins</h2>
          <p>People with admin access to Zoro.</p>
        </div>
        {isSuperAdmin && (
          <button className="btn-primary" style={{ width: 160 }} onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add admin'}
          </button>
        )}
      </div>

      {!isSuperAdmin && (
        <p className="form-hint" style={{ marginTop: -6 }}>Only the superadmin can add new admins.</p>
      )}

      {loadError && <p style={{ color: 'var(--danger)' }}>{loadError}</p>}

      {showForm && isSuperAdmin && (
        <form onSubmit={addAdmin} className="admin-form-card admin-form-grid">
          <div className="form-field">
            <label>Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Email</label>
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Password (set by you)</label>
            <PasswordInput value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} autoComplete="new-password" />
          </div>
          <div className="form-field">
            <label>Confirm password</label>
            <PasswordInput value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required minLength={6} autoComplete="new-password" />
          </div>
          {formError && <p className="span-2" style={{ color: 'var(--danger)', fontSize: 14, margin: 0 }}>{formError}</p>}
          <div className="span-2">
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add admin'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="empty-state">Loading admins...</div>
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                {isSuperAdmin && <th></th>}
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => (
                <tr key={a._id}>
                  <td>{a.name}</td>
                  <td>{a.email}</td>
                  <td>{a.role}</td>
                  {isSuperAdmin && (
                    <td>
                      {a.role !== 'superadmin' && a._id !== user?.id && (
                        <button className="icon-btn danger" onClick={() => removeAdmin(a._id)}>Remove</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
