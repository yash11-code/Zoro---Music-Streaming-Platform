# Zoro — Backend (Express + MongoDB)

## Setup
```bash
npm install
npm run seed   # loads sample songs + creates a superadmin account
npm run dev
```

The seed script creates a superadmin using the email/password in `.env`
(defaults: `admin@zoro.com` / `zoro12345`). Use this to log in as admin with
"Log in as admin" checked on the login page.

## API overview

| Area | Routes |
|---|---|
| Auth | `POST /api/auth/register`, `/login`, `/admin-login`, `/forgot-password` |
| Songs | `GET /api/songs`, `GET /api/songs/:id` (public); `POST/PUT/DELETE` (admin only) |
| My account (user) | `GET/PUT /api/users/me` |
| My account (admin) | `GET/PUT /api/admin/me` |
| Admin: manage users | `GET /api/admin/users`, `DELETE /api/admin/users/:id` |
| Playlists & albums | `GET /api/playlists` (add `?type=album` or `?type=playlist` to filter), `GET /api/playlists/:id` (public); `POST/PUT/DELETE` (admin only) |
| Liked songs | `GET /api/liked`, `POST /api/liked/:songId`, `DELETE /api/liked/:songId` (any logged-in account) |
| Admin: manage admins | `GET /api/admin/admins`, `POST /api/admin/admins` (superadmin only) |

## Forgot password (no email needed)

There is no email/SMTP service, so a reset link can't be sent. Instead,
`POST /api/auth/forgot-password` takes `{ email, phone, newPassword }`. If the
email and the phone number saved on that account match (compared by their
last 10 digits, so `+91 98765 43210` equals `9876543210`), the password is
changed immediately.

- Phone number is **required** at registration and can't be blanked later.
- The server gives the same error for "unknown email" and "wrong phone", so it
  can't be used to find out which emails are registered.
- Guessing is limited to 5 attempts per email per 15 minutes.
- Trade-off: this is weaker than an emailed link, since anyone who knows both
  the email and phone can reset the password. Fine for a mini project; the
  upgrade path is sending a one-time link by email (e.g. with nodemailer).
- Accounts created before phone numbers were required have none saved, so they
  must log in and add one on the Account page before this can work for them.
- Admin passwords are not reset this way; use `node resetAdminPassword.js`.

## Playlists, albums and liked songs

- Only **admins** create playlists and albums. Both live in one collection and are told apart by a `type` field (`playlist` or `album`); an album also stores its `artist`.
- Listeners can't create either. Each listener (and admin) has a personal **Liked Songs** list, stored as `likedSongs` on their account.
- Deleting a song also removes it from every playlist, album and liked list.

## Roles

- **User** — registers at `/register`, logs in at `/login`. Can view/search
  songs and edit their own profile.
- **Admin** — created only by a superadmin, via `POST /api/admin/admins`.
  Logs in at `/admin-login`. Can manage songs and view users/admins.
- **Superadmin** — created once by `npm run seed`. The only role allowed to
  create new admins.

## File uploads

Songs now support real audio files (MP3/WAV/OGG/M4A, up to 15 MB) and an
optional cover image (JPG/PNG/WEBP), handled by Multer. Files are saved to
`uploads/songs/` and `uploads/covers/` and served at
`http://localhost:5000/uploads/...`. Deleting a song (or replacing its audio
on update) also deletes the old file from disk.

An admin can still paste an external audio URL instead of uploading a file —
useful for quickly testing without real MP3s on hand.

## Admin management

- A superadmin can remove a plain admin from the Admins page.
- A superadmin cannot be removed this way, and nobody can remove their own
  account (both are blocked server-side, not just hidden in the UI).

## Playlists and Liked Songs

- **Default playlists** are created and edited by admins only
  (Admin Console > Default Playlists). Every user sees them, read-only, on
  their Playlists page.
- **Liked Songs** is each account's personal list, filled with the heart button
  in the player bar. Users and admins both have one (`likedSongs` on each model).
- Deleting a song also removes it from every playlist and every Liked Songs list.
- `npm run seed` resets playlists and liked songs (song ids change on re-seed)
  and creates a sample default playlist called "Starter Mix".
