import { useEffect, useState } from 'react'
import { fetchAllUsers, deleteUserAdmin } from '../../services/adminService'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAllUsers()
      .then(setUsers)
      .catch(() => setError('Could not load users. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  const deleteUser = async (id) => {
    if (!window.confirm('Remove this user? This cannot be undone.')) return
    try {
      await deleteUserAdmin(id)
      setUsers(users.filter((u) => u._id !== id))
    } catch {
      setError('Could not remove this user.')
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Users</h2>
        <p>Everyone with an account on Zoro.</p>
      </div>

      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}

      {loading ? (
        <div className="empty-state">Loading users...</div>
      ) : users.length === 0 ? (
        <div className="empty-state">No users have registered yet.</div>
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '-'}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="icon-btn danger" onClick={() => deleteUser(u._id)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
