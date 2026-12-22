import api from './api'

// Admin-only calls: managing users and other admins, and an admin's own profile.
export const fetchAllUsers = () => api.get('/admin/users').then((res) => res.data)
export const deleteUserAdmin = (id) => api.delete(`/admin/users/${id}`).then((res) => res.data)

export const fetchAllAdmins = () => api.get('/admin/admins').then((res) => res.data)
export const createAdmin = (data) => api.post('/admin/admins', data).then((res) => res.data)
export const deleteAdmin = (id) => api.delete(`/admin/admins/${id}`).then((res) => res.data)

export const fetchAdminProfile = () => api.get('/admin/me').then((res) => res.data)
export const updateAdminProfile = (data) => api.put('/admin/me', data).then((res) => res.data)
