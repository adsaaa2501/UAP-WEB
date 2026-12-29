/* ==========================================================================
   FlipPlay — Fungsi fetch terpusat (apiFetch) + helper error & loading
   --------------------------------------------------------------------------
   Dipakai oleh katalog (index.html) dan Creator Studio (creator-studio.html).
   Login/register SENGAJA tidak memakai apiFetch (belum ada token), melainkan
   fetch manual di auth.js.
   ========================================================================== */

function handleExpiredSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userName');
  localStorage.removeItem('userEmail');

  sessionStorage.setItem(
    'flashMessage',
    'Sesi kamu telah berakhir, silakan login kembali.'
  );
  window.location.href = 'login.html';
}

async function apiFetch(endpoint, options = {}) {
  const baseUrl = window.API_BASE_URL || 'http://127.0.0.1:8000/api';
  const token = localStorage.getItem('token');

  const headers = {
    // Accept JSON penting: tanpa header ini Laravel FormRequest membalas
    // redirect HTML untuk validasi gagal, bukan JSON 422 yang bisa dibaca.
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  const isFormData = options.body instanceof FormData;

  // Jangan set Content-Type manual untuk FormData: browser mengisinya
  // otomatis lengkap dengan boundary multipart/form-data.
  if (!isFormData && options.body) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  // 401 di luar proses login berarti token kedaluwarsa/tidak valid.
  if (response.status === 401) {
    handleExpiredSession();
    const error = new Error('Sesi berakhir, silakan login ulang.');
    error.status = 401;
    error.body = null;
    throw error;
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    const error = new Error(
      (errorBody && errorBody.message) || 'Terjadi kesalahan pada server'
    );
    error.status = response.status;
    error.body = errorBody;
    throw error;
  }

  if (response.status === 204) return null;

  return response.json();
}

/* ===== Error validasi per field (422) ===== */

function clearFieldErrors(form) {
  if (!form) return;
  form.querySelectorAll('[id^="error-"]').forEach((el) => {
    el.textContent = '';
  });
}

function showFieldErrors(form, errors) {
  if (!form || !errors) return;
  Object.entries(errors).forEach(([field, messages]) => {
    const errorEl = form.querySelector(`#error-${field}`);
    if (errorEl) {
      errorEl.textContent = Array.isArray(messages)
        ? messages[0]
        : String(messages);
    }
  });
}

/* ===== Loading state pada tombol (cegah double-submit) ===== */

function setButtonLoading(button, isLoading, loadingText) {
  if (!button) return;
  if (isLoading) {
    if (!button.dataset.originalText) {
      button.dataset.originalText = button.textContent.trim();
    }
    button.disabled = true;
    button.textContent = loadingText || 'Memproses...';
  } else {
    button.disabled = false;
    if (button.dataset.originalText) {
      button.textContent = button.dataset.originalText;
    }
  }
}

/* ===== Escape HTML (cegah XSS dari judul konten hasil upload) ===== */

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
