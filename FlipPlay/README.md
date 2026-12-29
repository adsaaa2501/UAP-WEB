# FlipPlay — Platform Hiburan Digital (REST API + Frontend Statis)

FlipPlay adalah platform hiburan digital yang mengintegrasikan layanan streaming video dan digital reading (**anime, drama, manga, dan light novel**) dalam satu aplikasi web. Project ini dibangun secara bertahap sebagai latihan Praktikum Pemrograman Web (Laboratorium Informatika UMM):

- **Modul 1** — Landing page responsif menggunakan HTML5 semantik dan Tailwind CSS.
- **Modul 2** — Interaksi DOM, Unified Search, Aura-Based Discovery (*The Vibe Grid*), dan Fetch API.
- **Modul 3** — Prototype backend engine berbasis PHP OOP (CLI di folder `src/`).
- **Modul 4** — REST API Laravel 12: CRUD media, Eloquent ORM, validasi Form Request, API Resource, dan relasi *many-to-many* (koleksi pengguna).
- **Modul 5** — Autentikasi JWT, RBAC (`user` / `creator`), Creator Studio, upload file thumbnail (`public` disk), dan konfigurasi CORS.
- **Modul 6 (Demo ini)** — Integrasi frontend JavaScript murni ke REST API: halaman register/login, penyimpanan token JWT, route guard Creator Studio berdasarkan role, upload file dengan `FormData`, loading state, penanganan error validasi per field (`422`), penanganan sesi berakhir (`401`), serta dokumentasi project.

Backend berada di folder `FlipPlay/`, sedangkan frontend statis berada di folder induknya (`Modul 6/`): `index.html`, `login.html`, `register.html`, `creator-studio.html`, `style.css`, `script.js`, dan folder `js/`.

---

## Teknologi

| Bagian | Teknologi |
| :--- | :--- |
| **Backend** | PHP 8.2+, Laravel 12, MySQL |
| **Autentikasi** | JWT (`php-open-source-saver/jwt-auth`) |
| **Frontend** | HTML5 Semantik, Tailwind CSS (CDN), JavaScript murni (`fetch`) |
| **File Upload** | `multipart/form-data` (`FormData`) ke disk `public` Laravel |
| **Pengujian API** | Postman Collection (`postman/FlipPlay.postman_collection.json`) |

---

## Akun Demo

Jalankan migrasi dan seeder terlebih dahulu (`php artisan migrate --seed`) agar akun demo berikut tersedia di database:

| Role | Email | Password |
| :--- | :--- | :--- |
| `user` | `user@flipplay.com` | `user123` |
| `creator` | `creator@flipplay.com` | `creator123` |

Pengguna baru juga dapat mendaftar sendiri melalui halaman **Register** (`register.html`). Akun yang mendaftar secara mandiri otomatis mendapatkan role `user` (role tidak dapat diubah dari request register).

---

## Cara Menjalankan Backend

**Prasyarat:** PHP 8.2+, Composer, dan MySQL sudah berjalan (misalnya melalui Laragon/XAMPP), serta database `flipplay_db` sudah dibuat.

```bash
cd FlipPlay
composer install
cp .env.example .env          # Di Windows PowerShell: Copy-Item .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Backend akan berjalan di `http://127.0.0.1:8000` dengan prefix endpoint API di `http://127.0.0.1:8000/api`.

**Catatan penting:**
- Sesuaikan koneksi database pada file `.env` (`DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`) dengan konfigurasi lokalmu.
- `JWT_SECRET` diisi otomatis oleh perintah `php artisan jwt:secret`. **Jangan commit file `.env`** ke repository (sudah terdaftar di `.gitignore`). Gunakan `.env.example` sebagai template referensi.
- `php artisan storage:link` **wajib dijalankan** agar file thumbnail yang diunggah ke `storage/app/public` dapat diakses publik melalui URL (`thumbnail_url`).
- Jika perubahan di `config/cors.php` atau `.env` belum terbaca, jalankan `php artisan config:clear`.

---

## Cara Menjalankan Frontend

Frontend bersifat statis tanpa proses build. Jalankan dari folder induk (`Modul 6/`) menggunakan **Live Server** di VS Code (port default `5500`):

1. Buka folder `Modul 6/` di VS Code.
2. Klik kanan `index.html` → **Open with Live Server**.
3. Frontend akan terbuka di `http://127.0.0.1:5500`.
4. Pastikan origin tersebut (`http://127.0.0.1:5500`) sudah diizinkan pada `config/cors.php` backend (`allowed_origins`).

### Konfigurasi Base URL API
Alamat backend diatur terpusat dalam satu variabel di `js/config.js`:

```javascript
const API_BASE_URL = '[http://127.0.0.1:8000/api](http://127.0.0.1:8000/api)';
```

Jika alamat API berubah (misalnya saat deployment), cukup ubah nilai variabel ini. Seluruh request dari frontend melewati satu fungsi pembungkus terpusat `apiFetch` di `js/api.js` (otomatis melampirkan header `Authorization: Bearer <token>`, menangani status `401`, dan mem-parsing error).

---

## Fitur & Alur Utama (Modul 6)

- **Autentikasi JWT:** Register, Login, cek profil (`/api/auth/me`), dan Logout (`/api/auth/logout` yang meng-invalidate token di server sekaligus menghapus `localStorage`).
- **Role-Based UI & Route Guard:** Menu **Creator Studio** disembunyikan untuk role `user` atau tamu. Jika `creator-studio.html` dibuka langsung tanpa login atau oleh role `user`, pengguna otomatis dialihkan ke halaman login.
- **CRUD Creator Studio & Upload File:** Tambah, ubah (menggunakan `POST` + `_method=PATCH` untuk *method spoofing*), dan hapus media beserta unggah thumbnail menggunakan `FormData`. File ditampilkan langsung melalui `thumbnail_url` dari API.
- **Loading State & Validasi Per Field:** Tombol submit dinonaktifkan selama request berjalan untuk mencegah *double-submit*. Error validasi `422` ditampilkan tepat di bawah field terkait.
- **Penanganan Sesi Berakhir (`401`):** Jika token dihapus, tidak valid, atau kedaluwarsa, `apiFetch` secara global menghapus sesi dan mengembalikan pengguna ke halaman login dengan pesan yang jelas.

---

## Struktur Folder

```text
Modul 6/
├── index.html            # Halaman utama: katalog FlipPlay dari API + Vibe Grid
├── login.html            # Halaman login
├── register.html         # Halaman registrasi (otomatis role user)
├── creator-studio.html   # Halaman khusus creator (dilengkapi route guard)
├── script.js             # Menu mobile, form kontak, Vibe Grid (Modul sebelumnya)
├── style.css             # Gaya lokal tambahan
├── js/
│   ├── config.js         # API_BASE_URL terpusat
│   ├── api.js            # apiFetch + helper error/loading
│   ├── auth.js           # Register, login, logout, UI berdasarkan role, guard
│   ├── media.js          # Katalog API untuk halaman utama
│   └── creator.js        # CRUD Creator Studio + upload FormData
├── src/                  # Program CLI PHP OOP lama (Modul 3, tidak dipakai frontend)
└── FlipPlay/             # Backend Laravel 12 (Modul 4–5)
    ├── app/Http/Controllers/Api/   # Auth, Media, Collection
    ├── app/Http/Requests/          # Validasi Store/Update Media
    ├── app/Http/Resources/         # MediaResource (thumbnail_url)
    ├── app/Http/Middleware/        # CheckRole (role:creator)
    ├── config/cors.php             # Origin frontend yang diizinkan
    ├── database/seeders/           # Akun demo creator & user
    ├── routes/api.php              # Seluruh endpoint API
    ├── .env.example                # Template environment variable
    ├── API.md                      # Dokumentasi detail endpoint
    └── postman/                    # Postman Collection
```

---

## Dokumentasi Endpoint API

Detail lengkap (contoh request/response) terdapat di file `API.md`. Ringkasan seluruh endpoint:

| Method | Endpoint | Auth | Role | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Tidak | Publik | Mendaftarkan akun baru (role `user`) |
| `POST` | `/api/auth/login` | Tidak | Publik | Login, mengembalikan token JWT |
| `GET` | `/api/auth/me` | Ya (Bearer) | Semua | Profil pengguna aktif |
| `POST` | `/api/auth/logout` | Ya (Bearer) | Semua | Mengakhiri sesi (token di-invalidate) |
| `GET` | `/api/media` | Tidak | Publik | Daftar konten FlipPlay |
| `GET` | `/api/media/{media}` | Tidak | Publik | Detail satu konten |
| `GET` | `/api/creator-studio/media` | Ya (Bearer) | `creator` | Daftar konten Creator Studio |
| `POST` | `/api/creator-studio/media` | Ya (Bearer) | `creator` | Tambah konten + upload thumbnail (`FormData`) |
| `PATCH` | `/api/creator-studio/media/{media}` | Ya (Bearer) | `creator` | Ubah konten (dari frontend dikirim sebagai `POST` + `_method=PATCH`) |
| `DELETE` | `/api/creator-studio/media/{media}` | Ya (Bearer) | `creator` | Hapus konten beserta file thumbnail |
| `GET` | `/api/users/{user}/collection` | Ya (Bearer) | Semua | Koleksi media pengguna |
| `POST` | `/api/users/{user}/collection` | Ya (Bearer) | Semua | Menambahkan media ke koleksi |
| `DELETE` | `/api/users/{user}/collection/{media}` | Ya (Bearer) | Semua | Menghapus media dari koleksi |

### Catatan Format Respons API
- **Respons Auth** tidak dibungkus `{ data: ... }`. Token berada di `authorization.token` dan profil user di `user`:
  ```json
  {
    "status": true,
    "message": "Login berhasil.",
    "user": { "id": 1, "name": "...", "email": "...", "role": "creator" },
    "authorization": { "token": "<jwt>", "type": "bearer", "expires_in": 3600 }
  }
  ```
- **Respons Media** dibungkus `{ data: ... }` melalui `MediaResource`. URL gambar yang siap dipakai frontend adalah `thumbnail_url`, misalnya `http://127.0.0.1:8000/storage/thumbnails/<file>`.
- **Error Validasi (`422`)** mengembalikan objek `errors` per field yang ditampilkan frontend di bawah input terkait.

---

## Pengujian dengan Postman

1. Impor file `FlipPlay/postman/FlipPlay.postman_collection.json` ke Postman.
2. Collection sudah dilengkapi variabel `baseUrl` (`http://127.0.0.1:8000/api`) dan `token`.
3. Jalankan request **Login** (gunakan akun demo `creator` atau `user`).
4. Salin nilai `authorization.token` dari respons JSON ke variabel `token` pada collection, lalu seluruh endpoint terproteksi dapat langsung dijalankan.

---

## Troubleshooting Cepat

- **Error `blocked by CORS policy` di console browser:** Pastikan `http://127.0.0.1:5500` ada di `allowed_origins` pada `FlipPlay/config/cors.php`, lalu jalankan `php artisan config:clear`.
- **Gambar thumbnail tidak muncul (404):** Pastikan `php artisan storage:link` sudah dijalankan di dalam folder `FlipPlay/`.
- **Error `Failed to fetch`:** Pastikan server Laravel (`php artisan serve`) sedang berjalan di port `8000`.
- **Error `401 Unauthorized` / `403 Forbidden`:** Pastikan kamu sudah login dengan akun yang sesuai (`creator` untuk endpoint Creator Studio) dan token belum kedaluwarsa.