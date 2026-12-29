/* ==========================================================================
   FlipPlay — Katalog konten dari API untuk halaman utama (index.html)
   Endpoint: GET /api/media (publik, tanpa token)
   Respons backend: { data: [ { id, title, type, genre, description,
                                 release_year, thumbnail_url, ... } ] }
   (tanpa pagination/meta pada implementasi Modul 4–5 saat ini)
   ========================================================================== */

(() => {
  'use strict';

  const gridEl = document.getElementById('api-media-grid');
  if (!gridEl) return; // hanya jalan di index.html

  const loadingEl = document.getElementById('api-media-loading');
  const errorEl = document.getElementById('api-media-error');
  const errorTextEl = document.getElementById('api-media-error-text');
  const emptyEl = document.getElementById('api-media-empty');
  const retryBtn = document.getElementById('api-media-retry');

  function setHidden(el, hidden) {
    if (el) el.classList.toggle('hidden', hidden);
  }

  function renderMediaCard(media) {
    const cover = media.thumbnail_url
      ? `<img src="${escapeHtml(media.thumbnail_url)}" alt="${escapeHtml(media.title)}" loading="lazy" class="h-44 w-full object-cover" />`
      : `<div class="flex h-44 w-full items-center justify-center bg-gradient-to-br from-violet-600 via-fuchsia-500 to-purple-900 p-4 text-center">
           <span class="rounded-full bg-black/50 px-3 py-1 text-xs font-bold uppercase tracking-wider">${escapeHtml(media.type || 'Media')}</span>
         </div>`;

    const metaParts = [media.genre, media.release_year]
      .filter(Boolean)
      .map(escapeHtml)
      .join(' • ');

    return `
      <article class="overflow-hidden rounded-3xl border border-white/10 bg-card transition hover:border-fuchsia-400/50">
        ${cover}
        <div class="p-5">
          <span class="rounded-full bg-fuchsia-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-fuchsia-300">${escapeHtml(media.type || 'Media')}</span>
          <h3 class="mt-3 font-bold text-white">${escapeHtml(media.title)}</h3>
          ${metaParts ? `<p class="mt-1 text-sm text-slate-400">${metaParts}</p>` : ''}
          ${media.description ? `<p class="mt-2 line-clamp-3 text-sm text-slate-400">${escapeHtml(media.description)}</p>` : ''}
        </div>
      </article>`;
  }

  async function loadMedia() {
    setHidden(loadingEl, false);
    setHidden(errorEl, true);
    setHidden(emptyEl, true);
    setHidden(gridEl, true);

    try {
      const result = await apiFetch('/media');
      const items = Array.isArray(result)
        ? result
        : Array.isArray(result.data)
          ? result.data
          : [];

      if (items.length === 0) {
        setHidden(gridEl, true);
        setHidden(emptyEl, false);
        if (emptyEl) {
          emptyEl.textContent =
            'Belum ada konten FlipPlay. Creator dapat menambahkannya melalui Creator Studio.';
        }
        return;
      }

      gridEl.innerHTML = items.map(renderMediaCard).join('');
      setHidden(gridEl, false);
    } catch (error) {
      if (errorTextEl) {
        errorTextEl.textContent = `Gagal memuat konten FlipPlay: ${error.message}`;
      }
      setHidden(errorEl, false);
    } finally {
      setHidden(loadingEl, true);
    }
  }

  if (retryBtn) retryBtn.addEventListener('click', loadMedia);

  loadMedia();
})();
