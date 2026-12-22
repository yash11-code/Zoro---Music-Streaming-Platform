import api from './api'

// Playlists and albums (created by admins, visible to everyone)
// params: { type: 'playlist' | 'album' } (omit to get both)
export const fetchPlaylists = (params = {}) => api.get('/playlists', { params }).then((res) => res.data)
export const createPlaylist = (data) => api.post('/playlists', data).then((res) => res.data)
export const updatePlaylist = (id, data) => api.put(`/playlists/${id}`, data).then((res) => res.data)
export const removePlaylist = (id) => api.delete(`/playlists/${id}`).then((res) => res.data)
