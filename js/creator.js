/* ==========================================================================
   FlipPlay — Creator Studio (creator-studio.html)
   Endpoint (role creator + Bearer JWT):
     GET    /api/creator-studio/media
     POST   /api/creator-studio/media            (FormData + upload thumbnail)
     POST   /api/creator-studio/media/{id}       (+ _method=PATCH untuk edit)
     DELETE /api/creator-studio/media/{id}
   ========================================================================== */

(() => {
  'use strict';

  // Route guard: tanpa token / bukan creator → dialihkan ke login.html.
  if (typeof requireCreator === 'function' && !requireCreator()) {
    return;
  }

  const form = document.getElementById('creator-form');
  if (!form) return;

  const listEl = document.getElementById('creator-media-list');
  const loadingEl = document.getElementById('creator-loading');
  const errorEl = document.getElementById('creator-error');
  const errorTextEl = document.getElementById('creator-error-text');
  const emptyEl = document.getElementById('creator-empty');
  const successEl = document.getElementById('creator-success');
  const formTitleEl = document.getElementById('creator-form-title');
  const thumbnailHelpEl = document.getElementById('thumbnail-help');
  const cancelEditBtn = document.getElementById('cancel-edit-btn');
  const submitBtn = form.querySelector('button[type="submit"]');

  let creatorItems = [];
  let editingId = null;

  function setHidden(el, hidden) {
    if (el) el.classList.toggle('hidden', hidden);
  }

  function showError(message) {
    if (errorTextEl) errorTextEl.textContent = message;
    setHidden(errorEl, false);
  }

  function hideError() {
    setHidden(errorEl, true);
  }

  function showSuccess(message) {
    if (successEl) {
      successEl.textContent = message;
      setHidden(successEl, false);
    }
  }

  function hideSuccess() {
    setHidden(successEl, true);
  }

  function resetFormState() {
    form.reset();
    clearFieldErrors(form);
    editingId = null;
    if (formTitleEl) formTitleEl.textContent = 'Tambah Konten Baru';
    if (thumbnailHelpEl) {
      thumbnailHelpEl.textContent =
        'Wajib diisi saat menambah konten. Format jpg, jpeg, png, atau webp, maksimal 2MB.';
    }
    setHidden(cancelEditBtn, true);
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Tambah Konten';
      delete submitBtn.dataset.originalText;
    }
  }

  function renderCreatorList() {
    if (!listEl) return;

    if (creatorItems.length === 0) {
      setHidden(listEl, true);
      setHidden(emptyEl, false);
      return;
    }

    setHidden(emptyEl, true);
    setHidden(listEl, false);

    listEl.innerHTML = creatorItems
      .map((media) => {
        const cover = media.thumbnail_url
          ? `<img src="${escapeHtml(media.thumbnail_url)}" alt="${escapeHtml(media.title)}" loading="lazy" class="h-36 w-full object-cover" />`
          : `<div class="flex h-36 w-full items-center justify-center bg-gradient-to-br from-violet-600 via-fuchsia-500 to-purple-900 text-sm font-bold">${escapeHtml(media.type || 'Media')}</div>`;
        const metaParts = [media.genre, media.release_year]
          .filter(Boolean)
          .map(escapeHtml)
          .join(' • ');

        return `
        <article class="overflow-hidden rounded-3xl border border-white/10 bg-card">
          ${cover}
          <div class="p-4">
            <h3 class="font-bold text-white">${escapeHtml(media.title)}</h3>
            <p class="mt-1 text-sm text-slate-400">${escapeHtml(media.type || '')}${metaParts ? ` • ${metaParts}` : ''}</p>
            ${media.description ? `<p class="mt-2 line-clamp-3 text-sm text-slate-400">${escapeHtml(media.description)}</p>` : ''}
            <div class="mt-4 flex gap-2">
              <button type="button" data-action="edit" data-id="${media.id}" class="flex-1 rounded-full border border-white/20 px-4 py-2 text-sm font-bold hover:bg-white/10">Ubah</button>
              <button type="button" data-action="delete" data-id="${media.id}" class="flex-1 rounded-full bg-red-500/90 px-4 py-2 text-sm font-bold text-white hover:bg-red-400">Hapus</button>
            </div>
          </div>
        </article>`;
      })
      .join('');
  }

  async function loadCreatorMedia() {
    setHidden(loadingEl, false);
    hideError();

    try {
      const result = await apiFetch('/creator-studio/media');
      creatorItems = Array.isArray(result.data) ? result.data : [];
      renderCreatorList();
    } catch (error) {
      if (error.status === 403) {
        showError(
          'Akses ditolak (403). Creator Studio khusus untuk role creator.'
        );
      } else {
        showError(`Gagal memuat konten: ${error.message}`);
      }
      creatorItems = [];
      renderCreatorList();
    } finally {
      setHidden(loadingEl, true);
    }
  }

  function startEdit(media) {
    editingId = media.id;
    clearFieldErrors(form);
    hideSuccess();
    hideError();

    form.elements.title.value = media.title || '';
    form.elements.type.value = media.type || '';
    form.elements.genre.value = media.genre || '';
    form.elements.description.value = media.description || '';
    form.elements.release_year.value = media.release_year || '';

    if (formTitleEl) formTitleEl.textContent = `Ubah Konten: ${media.title}`;
    if (thumbnailHelpEl) {
      thumbnailHelpEl.textContent =
        'Opsional saat mengubah konten. Kosongkan jika tidak ingin mengganti thumbnail.';
    }
    setHidden(cancelEditBtn, false);
    if (submitBtn) submitBtn.textContent = 'Simpan Perubahan';

    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (form.elements.title) form.elements.title.focus();
  }

  async function handleDelete(id, button) {
    const media = creatorItems.find((item) => String(item.id) === String(id));
    const label = media ? media.title : 'konten ini';

    const confirmed = confirm(
      `Yakin ingin menghapus "${label}"? Tindakan ini tidak bisa dibatalkan.`
    );
    if (!confirmed) return; // Dibatalkan: tidak ada request yang dikirim.

    hideSuccess();
    hideError();
    if (button) {
      button.disabled = true;
      button.textContent = 'Menghapus...';
    }

    try {
      await apiFetch(`/creator-studio/media/${id}`, { method: 'DELETE' });
      if (String(editingId) === String(id)) resetFormState();
      showSuccess(`Konten "${label}" berhasil dihapus.`);
      await loadCreatorMedia();
    } catch (error) {
      if (error.status === 404) {
        showError('Konten tidak ditemukan, mungkin sudah terhapus sebelumnya.');
        await loadCreatorMedia();
      } else if (error.status === 403) {
        showError(
          'Akses ditolak (403). Kamu tidak punya akses creator untuk menghapus konten ini.'
        );
      } else {
        showError(`Gagal menghapus konten: ${error.message}`);
      }
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = 'Hapus';
      }
    }
  }

  if (listEl) {
    listEl.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action]');
      if (!button) return;

      const id = button.dataset.id;
      const media = creatorItems.find(
        (item) => String(item.id) === String(id)
      );

      if (button.dataset.action === 'edit' && media) {
        startEdit(media);
      } else if (button.dataset.action === 'delete') {
        handleDelete(id, button);
      }
    });
  }

  if (cancelEditBtn) {
    cancelEditBtn.addEventListener('click', resetFormState);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    clearFieldErrors(form);
    hideSuccess();
    hideError();
    setButtonLoading(submitBtn, true, 'Menyimpan...');

    try {
      const formData = new FormData(form);

      let endpoint = '/creator-studio/media';
      if (editingId) {
        // Method spoofing: kirim sebagai POST yang dibaca Laravel sebagai
        // PATCH, karena PHP tidak mem-parsing multipart untuk PATCH.
        endpoint = `/creator-studio/media/${editingId}`;
        formData.append('_method', 'PATCH');

        const thumbnailInput = form.elements.thumbnail;
        if (!thumbnailInput || !thumbnailInput.files || thumbnailInput.files.length === 0) {
          formData.delete('thumbnail');
        }
      }

      await apiFetch(endpoint, { method: 'POST', body: formData });

      const wasEditing = Boolean(editingId);
      resetFormState();
      showSuccess(
        wasEditing
          ? 'Konten berhasil diubah dan sudah tampil di daftar serta halaman utama.'
          : 'Konten baru berhasil ditambahkan dan sudah tampil di halaman utama.'
      );
      await loadCreatorMedia();
    } catch (error) {
      if (error.status === 422 && error.body && error.body.errors) {
        showFieldErrors(form, error.body.errors);
        showError('Periksa kembali field yang ditandai di bawah.');
      } else if (error.status === 403) {
        showError(
          'Akses ditolak (403). Kamu tidak punya akses creator untuk menyimpan konten.'
        );
      } else if (error.status !== 401) {
        showError(`Gagal menyimpan konten: ${error.message}`);
      }
      // 401 sudah ditangani apiFetch (redirect ke login).
    } finally {
      setButtonLoading(submitBtn, false);
      if (editingId && submitBtn.textContent !== 'Simpan Perubahan') {
        submitBtn.textContent = 'Simpan Perubahan';
      }
    }
  });

  resetFormState();
  loadCreatorMedia();
})();
