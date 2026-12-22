import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Brand from './Brand'

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const [open, setOpen] = useState(false) // only matters on small screens

  const linkClass = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '')
  const close = () => setOpen(false)

  return (
    <>
      {/* Only visible on small screens (see @media rules in index.css) */}
      <button className="mobile-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
        <span className="material-symbols-outlined">menu</span>
      </button>

      {open && <div className="sidebar-backdrop" onClick={close} />}

      <aside className={'sidebar' + (open ? ' open' : '')}>
        <button className="sidebar-close" onClick={close} aria-label="Close menu">
          <span className="material-symbols-outlined">close</span>
        </button>

        <Brand />

        {user && (
          <div className="sidebar-user-card">
            <div className={`user-avatar-wrap ${isAdmin ? 'is-admin' : 'is-user'}`}>
              <span className="material-symbols-outlined text-[18px]">
                {isAdmin ? 'shield_person' : 'person'}
              </span>
            </div>
            <div className="user-info-wrap">
              <span className="user-name" title={user.name}>
                {user.name || 'Zoro Listener'}
              </span>
              <span className={`user-role-badge ${isAdmin ? 'badge-admin' : 'badge-user'}`}>
                {isAdmin ? 'ADMIN' : 'NORMAL USER'}
              </span>
            </div>
          </div>
        )}

        <div className="nav-section-label">LISTEN</div>
        <NavLink to="/home" className={linkClass} onClick={close}>
          <span className="material-symbols-outlined">home</span>
          <span>Home</span>
        </NavLink>
        <NavLink to="/search" className={linkClass} onClick={close}>
          <span className="material-symbols-outlined">search</span>
          <span>Search</span>
        </NavLink>
        <NavLink to="/library" className={linkClass} onClick={close}>
          <span className="material-symbols-outlined">library_music</span>
          <span>Library</span>
        </NavLink>
        <NavLink to="/account" className={linkClass} onClick={close}>
          <span className="material-symbols-outlined">manage_accounts</span>
          <span>Account</span>
        </NavLink>

        {isAdmin && (
          <>
            <div className="nav-section-label">ADMIN</div>
            <NavLink to="/admin/users" className={linkClass} onClick={close}>
              <span className="material-symbols-outlined">group</span>
              <span>Users</span>
            </NavLink>
            <NavLink to="/admin/songs" className={linkClass} onClick={close}>
              <span className="material-symbols-outlined">music_note</span>
              <span>Songs</span>
            </NavLink>
            <NavLink to="/admin/playlists" className={linkClass} onClick={close}>
              <span className="material-symbols-outlined">queue_music</span>
              <span>Playlists &amp; Albums</span>
            </NavLink>
            <NavLink to="/admin/admins" className={linkClass} onClick={close}>
              <span className="material-symbols-outlined">shield_person</span>
              <span>Admins</span>
            </NavLink>
          </>
        )}

        <div className="sidebar-bottom">
          {user && (
            <button className="nav-link logout-btn" onClick={logout}>
              <span className="material-symbols-outlined">logout</span>
              <span>Log out</span>
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
