import api from './api'

// All song-related backend calls live here, so pages stay clean.
export const fetchSongs = (params = {}) => api.get('/songs', { params }).then((res) => res.data)

// createSong/updateSong take a plain object; files (if any) go in under
// `audioFile` / `coverFile` keys and get packed into FormData here, since the
// backend now accepts real file uploads via Multer (multipart/form-data).
function toFormData({ title, artist, album, fileUrl, mood, audioFile, coverFile }) {
  const form = new FormData()
  form.append('title', title)
  form.append('artist', artist)
  if (album) form.append('album', album)
  if (fileUrl) form.append('fileUrl', fileUrl) // used only if no audioFile is attached
  ;(mood || []).forEach((m) => form.append('mood', m))
  if (audioFile) form.append('audio', audioFile)
  if (coverFile) form.append('cover', coverFile)
  return form
}

export const createSong = (data) => api.post('/songs', toFormData(data)).then((res) => res.data)
export const updateSong = (id, data) => api.put(`/songs/${id}`, toFormData(data)).then((res) => res.data)
export const removeSong = (id) => api.delete(`/songs/${id}`).then((res) => res.data)
