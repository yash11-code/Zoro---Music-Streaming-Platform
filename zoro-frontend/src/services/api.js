import axios from 'axios'

// Once the backend (Express) is running, change this to your backend URL,
// e.g. "http://localhost:5000/api"
const BASE_URL = 'http://localhost:5000/api'

// The backend also serves uploaded audio/cover files directly (not under
// /api), e.g. http://localhost:5000/uploads/songs/xyz.mp3 — so anywhere a
// song's fileUrl/coverUrl needs to be played or displayed, it has to be
// turned into a full URL first using this origin.
export const API_ORIGIN = BASE_URL.replace(/\/api\/?$/, '')

export function mediaUrl(pathOrUrl) {
  if (!pathOrUrl) return ''
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl // already a full external URL
  return `${API_ORIGIN}${pathOrUrl}` // relative path like "/uploads/songs/xyz.mp3"
}

const api = axios.create({
  baseURL: BASE_URL,
})

// Attach the JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
