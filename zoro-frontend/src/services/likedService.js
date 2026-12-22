import api from './api'

export const fetchLiked = () => api.get('/liked').then((res) => res.data)
export const likeSong = (songId) => api.post(`/liked/${songId}`).then((res) => res.data)
export const unlikeSong = (songId) => api.delete(`/liked/${songId}`).then((res) => res.data)
