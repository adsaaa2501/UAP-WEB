# Dokumentasi Endpoint API FlipPlay

Base URL lokal: `http://127.0.0.1:8000/api`

Semua endpoint yang membutuhkan login memakai header:

```text
Authorization: Bearer <token JWT>
```

Token diperoleh dari respons login/register pada properti
`authorization.token`.

## Ringkasan Endpoint

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/api/auth/register` | Tidak | Publik | Mendaftarkan akun baru dengan role `user` |
| POST | `/api/auth/login` | Tidak | Publik | Login dan mengembalikan token JWT |
| GET | `/api/auth/me` | Ya (Bearer) | Semua user yang login | Menampilkan profil pengguna aktif |
| POST | `/api/auth/logout` | Ya (Bearer) | Semua user yang login | Mengakhiri sesi login (token di-invalidate) |
| GET | `/api/media` | Tidak | Publik | Menampilkan daftar konten FlipPlay (mendukung `?search=<judul>`) |
| GET | `/api/media/{media}` | Tidak | Publik | Menampilkan detail satu konten |
| GET | `/api/creator-studio/media` | Ya (Bearer) | creator | Menampilkan daftar konten untuk Creator Studio |
| POST | `/api/creator-studio/media` | Ya (Bearer) | creator | Menambahkan konten baru sekaligus upload thumbnail |
| PATCH | `/api/creator-studio/media/{media}` | Ya (Bearer) | creator | Mengubah konten (thumbnail bersifat opsional) |
| DELETE | `/api/creator-studio/media/{media}` | Ya (Bearer) | creator | Menghapus konten beserta file thumbnail-nya |
| GET | `/api/users/{user}/collection` | Ya (Bearer) | Semua user yang login | Menampilkan koleksi media milik pengguna |
| POST | `/api/users/{user}/collection` | Ya (Bearer) | Semua user yang login | Menambahkan media ke koleksi pengguna |
| DELETE | `/api/users/{user}/collection/{media}` | Ya (Bearer) | Semua user yang login | Menghapus media dari koleksi pengguna |

## Autentikasi

### POST `/api/auth/register`

Auth: tidak perlu login. Role hasil registrasi selalu `user`.

Body (JSON):

```json
{
  "name": "Nama Pengguna",
  "email": "pengguna@email.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

Respons berhasil (201):

```json
{
  "status": true,
  "message": "Registrasi berhasil.",
  "user": { "id": 2, "name": "Nama Pengguna", "email": "pengguna@email.com", "role": "user" },
  "authorization": { "token": "<jwt>", "type": "bearer", "expires_in": 3600 }
}
```

### POST `/api/auth/login`

Auth: tidak perlu login.

Body (JSON):

```json
{
  "email": "creator@flipplay.com",
  "password": "creator123"
}
```

Respons berhasil (200) memiliki bentuk yang sama dengan register. Respons
gagal (401):

```json
{ "status": false, "message": "Email atau password salah." }
```

### GET `/api/auth/me`

Auth: Bearer token. Mengembalikan `{ "status": true, "user": { ... } }`.
Token tidak valid/kedaluwarsa akan dibalas 401.

### POST `/api/auth/logout`

Auth: Bearer token. Meng-invalidate token aktif sehingga token yang sama tidak
dapat dipakai lagi untuk endpoint terproteksi.

## Media (Publik)

### GET `/api/media`

Auth: tidak perlu login. Query opsional: `?search=<kata kunci judul>`.

Respons (200):

```json
{
  "data": [
    {
      "id": 1,
      "title": "Hoshizora Beyond",
      "type": "Anime",
      "genre": "Fantasy",
      "description": "...",
      "release_year": "2024",
      "thumbnail_path": "thumbnails/xxxx.jpg",
      "thumbnail_url": "http://127.0.0.1:8000/storage/thumbnails/xxxx.jpg",
      "created_at": "...",
      "updated_at": "..."
    }
  ]
}
```

Catatan: `thumbnail_url` adalah URL file hasil upload yang siap ditampilkan
frontend. Endpoint ini saat ini tidak memakai pagination (seluruh data
dikembalikan sebagai array `data`).

### GET `/api/media/{media}`

Auth: tidak perlu login. Mengembalikan satu objek media dalam `{ data: ... }`
dengan field yang sama seperti daftar media.

## Creator Studio (khusus role `creator`)

Seluruh endpoint di grup ini memerlukan Bearer token dari akun ber-role
`creator`. Token milik role lain (`user`) akan dibalas 403, dan request tanpa
token dibalas 401.

### GET `/api/creator-studio/media`

Menampilkan daftar konten dengan bentuk respons yang sama seperti
`GET /api/media`.

### POST `/api/creator-studio/media`

Body: `multipart/form-data` (`FormData` dari frontend).

| Field | Wajib | Aturan |
|---|---|---|
| `title` | Ya | String, maksimal 255 karakter, unik pada tabel `media` |
| `type` | Ya | String, maksimal 100 karakter (mis. `Anime`, `Drama`, `Manga`, `Light Novel`) |
| `genre` | Tidak | String, maksimal 100 karakter |
| `description` | Tidak | String |
| `release_year` | Tidak | String, maksimal 4 karakter |
| `thumbnail` | Ya | File gambar `jpg`, `jpeg`, `png`, atau `webp`, maksimal 2MB |

Respons berhasil (201) mengembalikan media baru dalam `{ data: ... }`,
termasuk `thumbnail_url`. Contoh kegagalan validasi (422):

```json
{
  "message": "Judul media wajib diisi. (dan pesan validasi lain)",
  "errors": {
    "title": ["Judul media wajib diisi."],
    "thumbnail": ["Thumbnail media wajib diunggah."]
  }
}
```

### PATCH `/api/creator-studio/media/{media}`

Mengubah konten yang sudah ada. Semua field bersifat opsional (`sometimes`),
tetapi bila diisi harus valid; `thumbnail` boleh dikosongkan untuk
mempertahankan file lama. Field `title` harus unik kecuali milik media itu
sendiri.

Catatan frontend: karena PHP tidak mem-parsing body `multipart/form-data`
untuk method PATCH, frontend mengirim request sebagai **POST** dengan field
tersembunyi `_method=PATCH` (method spoofing bawaan Laravel). Route backend
juga menerima `PUT` dan `POST` langsung untuk keperluan yang sama.

### DELETE `/api/creator-studio/media/{media}`

Menghapus konten beserta file thumbnail di storage. Respons berhasil (200):

```json
{
  "status": true,
  "message": "Media dan file thumbnail berhasil dihapus."
}
```

## Koleksi Pengguna

Ketiga endpoint ini memerlukan Bearer token.

### GET `/api/users/{user}/collection`

Menampilkan koleksi media milik pengguna `{user}`.

### POST `/api/users/{user}/collection`

Menambahkan media ke koleksi pengguna `{user}`.

### DELETE `/api/users/{user}/collection/{media}`

Menghapus media `{media}` dari koleksi pengguna `{user}`.

## Kode Status yang Umum

| Status | Makna pada API ini |
|---|---|
| 200 | Request berhasil |
| 201 | Konten/akun berhasil dibuat |
| 401 | Belum login, token tidak valid, atau token kedaluwarsa |
| 403 | Sudah login tetapi role bukan `creator` untuk endpoint Creator Studio |
| 404 | Media/koleksi tidak ditemukan |
| 422 | Validasi gagal; detail per field ada pada properti `errors` |
