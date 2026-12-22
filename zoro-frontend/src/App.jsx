import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import PlayerBar from './components/PlayerBar'
import ProtectedRoute from './components/ProtectedRoute'

import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'

import Home from './pages/user/Home'
import Search from './pages/user/Search'
import Library from './pages/user/Library'
import UserInfo from './pages/user/UserInfo'

import AdminUsers from './pages/admin/AdminUsers'
import AdminSongs from './pages/admin/AdminSongs'
import AdminPlaylists from './pages/admin/AdminPlaylists'
import AdminInfo from './pages/admin/AdminInfo'

import { useAuth } from './context/AuthContext'

export default function App() {
  const { user, loading } = useAuth()

  // Checking localStorage for a saved session â€” avoid flashing the login page
  if (loading) {
    return <div className="auth-shell"><p style={{ color: 'var(--text-muted)' }}>Loading...</p></div>
  }

  // Not logged in: only show auth pages, no sidebar/player
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="*" element={<Login />} />
      </Routes>
    )
  }

  return (
    <div className="app-shell">
      <Navbar />
      <div className="main-content">
        <Routes>
          <Route path="/home" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/library" element={<Library />} />
          <Route path="/playlists" element={<Navigate to="/library" replace />} />
          <Route path="/account" element={<UserInfo />} />

          <Route path="/admin/users" element={<ProtectedRoute adminOnly><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/songs" element={<ProtectedRoute adminOnly><AdminSongs /></ProtectedRoute>} />
          <Route path="/admin/playlists" element={<ProtectedRoute adminOnly><AdminPlaylists /></ProtectedRoute>} />
          <Route path="/admin/admins" element={<ProtectedRoute adminOnly><AdminInfo /></ProtectedRoute>} />

          <Route path="*" element={<Home />} />
        </Routes>
      </div>
      <PlayerBar />
    </div>
  )
}
