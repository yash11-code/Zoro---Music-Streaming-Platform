import api from './api'

export const registerUser = (data) => api.post('/auth/register', data).then((res) => res.data)
export const loginUser = (data) => api.post('/auth/login', data).then((res) => res.data)
export const loginAdmin = (data) => api.post('/auth/admin-login', data).then((res) => res.data)

// There is no email service, so a forgotten password is reset by proving who you
// are with the email + the phone number you registered with: { email, phone, newPassword }.
export const forgotPassword = (data) => api.post('/auth/forgot-password', data).then((res) => res.data)
