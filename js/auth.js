/* ==========================================================================
   FlipPlay — Autentikasi frontend (register, login, logout, role UI, guard)
   Dipakai di semua halaman: index.html, login.html, register.html,
   creator-studio.html.
   ========================================================================== */

function storeAuth(result) {
  // Perhatikan bentuk respons ASLI API FlipPlay (Modul 5):
  // token berada di result.authorization.token, BUKAN result.token.
  const token =
    (result.authorization && result.authorization.token) || result.token;
  const user = result.user || {};

  localStorage.setItem('token', token);
  localStorage.setItem('userRole', user.role || '');
  localStorage.setItem('userName', user.name || '');
  localStorage.setItem('userEmail', user.email || '');
}

function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userName');
  localStorage.removeItem('userEmail');
}

function renderNavigation() {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('userRole');
  const name = localStorage.getItem('userName');
  const email = localStorage.getItem('userEmail');
  const loggedIn = Boolean(token);
  const isCreator = loggedIn && role === 'creator';

  // Tamu (belum login): tampilkan Masuk/Register, sembunyikan area user.
  document
    .querySelectorAll('.auth-guest')
    .forEach((el) => el.classList.toggle('hidden', loggedIn));

  // User yang sudah login: tampilkan nama+role+Logout.
  document
    .querySelectorAll('.auth-user')
    .forEach((el) => el.classList.toggle('hidden', !loggedIn));

  document.querySelectorAll('.nav-user-name').forEach((el) => {
    el.textContent = name || email || '';
  });
  document.querySelectorAll('.nav-user-role').forEach((el) => {
    el.textContent = role || '';
  });

  // Creator Studio HANYA ditampilkan kepada role creator.
  // Backend tetap menjadi proteksi sesungguhnya (middleware role:creator);
  // penyembunyian di frontend ini hanya menyesuaikan tampilan.
  document
    .querySelectorAll('.creator-studio-menu')
    .forEach((el) => el.classList.toggle('hidden', !isCreator));
}

async function logout() {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
  } catch (error) {
    // Token tetap dihapus di finally meskipun request gagal,
    // misalnya karena token sudah kedaluwarsa lebih dulu.
  } finally {
    clearAuth();
    sessionStorage.setItem('flashMessage', 'Kamu telah logout. Sampai jumpa!');
    window.location.href = 'login.html';
  }
}

function requireCreator() {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('userRole');

  if (!token) {
    sessionStorage.setItem(
      'flashMessage',
      'Sesi kamu berakhir atau kamu belum login. Silakan login terlebih dahulu.'
    );
    window.location.href = 'login.html';
    return false;
  }

  if (role !== 'creator') {
    sessionStorage.setItem(
      'flashMessage',
      'Akses ditolak. Creator Studio khusus untuk pengguna dengan role creator.'
    );
    window.location.href = 'login.html';
    return false;
  }

  return true;
}

function showFlashMessage() {
  const message = sessionStorage.getItem('flashMessage');
  if (!message) return;

  sessionStorage.removeItem('flashMessage');

  const box = document.getElementById('flash-message');
  const text = document.getElementById('flash-message-text');
  if (box && text) {
    text.textContent = message;
    box.classList.remove('hidden');
  }
}

function showFormError(form, error) {
  const errorEl = form.querySelector('#error-message');
  if (errorEl) errorEl.textContent = error.message || 'Terjadi kesalahan.';
}

/* ===== Handler login (fetch manual: belum ada token) ===== */

async function handleLogin(event) {
  event.preventDefault();

  const form = event.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const baseUrl = window.API_BASE_URL || 'http://127.0.0.1:8000/api';

  clearFieldErrors(form);
  setButtonLoading(submitBtn, true, 'Memproses...');

  try {
    const formData = new FormData(form);
    const response = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        email: String(formData.get('email') || '').trim(),
        password: String(formData.get('password') || ''),
      }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 422 && result.errors) {
        showFieldErrors(form, result.errors);
      }
      const message = result.message || (response.status === 401
        ? 'Email atau password salah.'
        : 'Login gagal. Coba lagi.');
      throw new Error(message);
    }

    storeAuth(result);
    window.location.href = 'index.html';
  } catch (error) {
    showFormError(form, error);
  } finally {
    setButtonLoading(submitBtn, false);
  }
}

/* ===== Handler register (fetch manual: belum ada token) ===== */

async function handleRegister(event) {
  event.preventDefault();

  const form = event.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const baseUrl = window.API_BASE_URL || 'http://127.0.0.1:8000/api';

  clearFieldErrors(form);
  setButtonLoading(submitBtn, true, 'Memproses...');

  try {
    const formData = new FormData(form);
    const response = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: String(formData.get('name') || '').trim(),
        email: String(formData.get('email') || '').trim(),
        password: String(formData.get('password') || ''),
        password_confirmation: String(
          formData.get('password_confirmation') || ''
        ),
      }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 422 && result.errors) {
        showFieldErrors(form, result.errors);
      }
      throw new Error(result.message || 'Registrasi gagal. Coba lagi.');
    }

    sessionStorage.setItem(
      'flashMessage',
      'Registrasi berhasil. Silakan login dengan akun baru kamu.'
    );
    window.location.href = 'login.html';
  } catch (error) {
    showFormError(form, error);
  } finally {
    setButtonLoading(submitBtn, false);
  }
}

function initAuth() {
  renderNavigation();
  showFlashMessage();

  document.querySelectorAll('.logout-btn').forEach((btn) => {
    btn.addEventListener('click', logout);
  });

  const loginForm = document.getElementById('login-form');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);

  const registerForm = document.getElementById('register-form');
  if (registerForm) registerForm.addEventListener('submit', handleRegister);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAuth);
} else {
  initAuth();
}
