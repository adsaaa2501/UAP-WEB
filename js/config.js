/* ==========================================================================
   FlipPlay — Konfigurasi frontend
   --------------------------------------------------------------------------
   Base URL API disimpan secara TERPUSAT di satu tempat ini. Frontend tidak
   memakai build tool (Vite), jadi environment variable tidak tersedia secara
   native; pola ini adalah alternatif "konfigurasi terpusat" yang diizinkan
   ketentuan Demo Modul 6.

   Jika backend berpindah alamat (misalnya saat deploy), cukup ubah nilai
   variabel ini — tidak perlu mengubah file JavaScript lain.
   ========================================================================== */

/* global */ const API_BASE_URL = 'http://127.0.0.1:8000/api';
window.API_BASE_URL = API_BASE_URL;
