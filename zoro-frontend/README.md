# Zoro — Frontend (React + Vite)

```bash
npm install
npm run dev
```

Needs the backend running at `http://localhost:5000` (see `src/services/api.js`).

## What's where

- `src/pages/user/Library.jsx` — a listener's Library: **Liked Songs**, plus the **Playlists** and **Albums** that admins create. Listeners can only view these, not create them.
- `src/pages/admin/AdminPlaylists.jsx` — where admins create, edit and delete playlists and albums.
- `src/context/LikedContext.jsx` — holds the liked songs so every heart button stays in sync.
- `src/pages/ForgotPassword.jsx` — reset a password with the registered **email + phone number** (there is no email service).
