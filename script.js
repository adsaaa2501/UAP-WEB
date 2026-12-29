/* ==========================================================================
   FlipPlay — Script utama
   Berisi dua bagian:
   1. Menu mobile, tahun footer, dan form kontak.
   2. The Vibe Grid (data dari AniList & TVMaze).
   ========================================================================== */

/* ==========================================================================
   BAGIAN 1 — Menu mobile, tahun footer, dan form kontak
   ========================================================================== */

(() => {
  'use strict';

  /* ===== Menu mobile ===== */
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuBtn && mobileMenu) {
    const setMenuOpen = (isOpen) => {
      mobileMenu.classList.toggle('hidden', !isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.setAttribute('aria-label', isOpen ? 'Tutup menu' : 'Buka menu');
    };

    menuBtn.addEventListener('click', () => {
      // Jika menu masih tersembunyi, buka; jika sudah terbuka, tutup.
      setMenuOpen(mobileMenu.classList.contains('hidden'));
    });

    
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });
  }

  /* ===== Tahun berjalan di footer ===== */
  const yearEl = document.getElementById('year');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ===== Form kontak (demo, tanpa backend) ===== */
  const contactForm = document.getElementById('contactForm');
  const formMsg = document.getElementById('formMsg');

  if (contactForm && formMsg) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      formMsg.classList.remove('hidden');
      contactForm.reset();
    });
  }
})();

/* ==========================================================================
   BAGIAN 2 — The Vibe Grid
   Mengambil data anime & manga dari AniList dan drama Korea dari TVMaze,
   lalu menampilkannya dalam grid yang bisa dicari dan difilter.
   ========================================================================== */

(() => {
  'use strict';

  /* ===== Konfigurasi ===== */
  const ANILIST_API = 'https://graphql.anilist.co';
  const TVMAZE_API = 'https://api.tvmaze.com';

  const KDRAMA_TITLES = [
    'Squid Game',
    'Crash Landing on You',
    'The Glory',
    'Extraordinary Attorney Woo',
    'Reply 1988',
    'My Mister',
    'Itaewon Class',
    'Vincenzo',
  ];

  const MARATON_EPISODE_THRESHOLD = 12;
  const MARATON_VOLUME_THRESHOLD = 12;
  const MARATON_CHAPTER_THRESHOLD = 50;
  const MAX_AUTO_RETRIES = 2;

  const VIBE_QUERY = `
    query VibeGrid {
      anime: Page(page: 1, perPage: 10) {
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
          id
          title { romaji english }
          coverImage { large }
          genres
          episodes
        }
      }
      manga: Page(page: 1, perPage: 24) {
        media(type: MANGA, sort: POPULARITY_DESC, isAdult: false) {
          id
          title { romaji english }
          coverImage { large }
          genres
          volumes
          chapters
        }
      }
    }
  `;

  /* ===== State ===== */
  let vibeItems = [];
  let currentAura = '';
  let searchQuery = '';
  let loadFailed = false;
  let isLoading = false;
  let isHydrating = false;

  /* ===== Elemen DOM ===== */
  const vibeGrid = document.getElementById('vibeGrid');
  const vibeLoading = document.getElementById('vibeLoading');
  const vibeError = document.getElementById('vibeError');
  const vibeErrorText = document.getElementById('vibeErrorText');
  const vibeRetry = document.getElementById('vibeRetry');
  const vibeEmpty = document.getElementById('vibeEmpty');
  const vibeSearch = document.getElementById('vibeSearch');
  const auraButtons = document.getElementById('auraButtons');

  // Script ini hanya dipakai di halaman yang memiliki Vibe Grid.
  if (!vibeGrid) return;

  /* ===== Utilitas ===== */
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function setHidden(element, isHidden) {
    element.classList.toggle('hidden', isHidden);
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function mapMediaItem(data, type) {
    return {
      id: data.id,
      title: (data.title && (data.title.english || data.title.romaji)) || 'Judul tidak diketahui',
      image: (data.coverImage && data.coverImage.large) || '',
      type,
      genres: data.genres || [],
      episodes: data.episodes || null,
      volumes: data.volumes || null,
      chapters: data.chapters || null,
    };
  }

  /* ===== Filter ===== */
  function matchesVibe(item, aura) {
    if (!aura) return true;

    const genres = (item.genres || []).map((genre) => String(genre).toLowerCase());

    if (aura === 'Adrenalin') {
      return genres.includes('action') || (item.type === 'Drama' && genres.includes('thriller'));
    }

    if (aura === 'Romansa') {
      return genres.includes('romance');
    }

    if (aura === 'Santai') {
      return genres.includes('slice of life') || genres.includes('comedy');
    }

    if (aura === 'Maraton') {
      if (item.type === 'Anime' || item.type === 'Drama') {
        return item.episodes != null && item.episodes >= MARATON_EPISODE_THRESHOLD;
      }

      if (item.volumes != null) {
        return item.volumes >= MARATON_VOLUME_THRESHOLD;
      }

      return item.chapters != null && item.chapters >= MARATON_CHAPTER_THRESHOLD;
    }

    return true;
  }

  /* ===== Render ===== */
  function renderVibeCard(item) {
    const art = item.image
      ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" class="h-full w-full object-cover" />`
      : '<div class="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-600 via-fuchsia-500 to-purple-900 text-5xl">🎬</div>';

    const badgeClass =
      item.type === 'Drama'
        ? 'bg-amber-400 text-black'
        : item.type === 'Manga'
          ? 'bg-cyan-400 text-black'
          : 'bg-fuchsia-500 text-white';

    return `
      <article class="overflow-hidden rounded-3xl border border-white/10 bg-card transition hover:border-fuchsia-400/50">
        <div class="relative h-56 bg-gradient-to-br from-violet-600 via-fuchsia-500 to-purple-900 p-4">
          ${art}
          <span class="absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${badgeClass}">${escapeHtml(item.type)}</span>
        </div>
        <div class="p-4">
          <h3 class="text-sm font-bold text-white">${escapeHtml(item.title)}</h3>
        </div>
      </article>
    `;
  }

  function renderVibeGrid() {
    if (isLoading || loadFailed) return;

    const base = vibeItems.filter((item) => matchesVibe(item, currentAura));
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? base.filter((item) => item.title.toLowerCase().includes(query))
      : base;

    if (filtered.length === 0) {
      setHidden(vibeGrid, true);
      vibeEmpty.textContent = query
        ? `Tidak ada anime, manga, atau drama yang cocok dengan "${searchQuery}".`
        : 'Belum ada konten yang cocok dengan vibe ini.';
      setHidden(vibeEmpty, false);
      return;
    }

    setHidden(vibeGrid, false);
    setHidden(vibeEmpty, true);
    vibeGrid.innerHTML = filtered.map(renderVibeCard).join('');
  }

  /* ===== Pengambilan data ===== */
  async function fetchAniListItems() {
    const response = await fetch(ANILIST_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ query: VIBE_QUERY }),
    });

    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }

    const json = await response.json();

    if (json.errors && json.errors.length) {
      throw new Error(json.errors[0].message || 'GraphQL error');
    }

    const animeList = (json.data && json.data.anime && json.data.anime.media) || [];
    const mangaList = (json.data && json.data.manga && json.data.manga.media) || [];

    return animeList
      .map((data) => mapMediaItem(data, 'Anime'))
      .concat(mangaList.map((data) => mapMediaItem(data, 'Manga')));
  }

  async function fetchDramas() {
    const requests = KDRAMA_TITLES.map((title) =>
      fetch(TVMAZE_API + '/search/shows?q=' + encodeURIComponent(title))
        .then((response) => (response.ok ? response.json() : []))
        .catch(() => [])
    );

    const results = await Promise.all(requests);
    const seen = new Set();

    return results
      .map((list) => list.find((entry) => entry.show && entry.show.language === 'Korean') || list[0])
      .filter((entry) => entry && entry.show)
      .map((entry) => entry.show)
      .filter((show) => {
        if (seen.has(show.id)) return false;
        seen.add(show.id);
        return true;
      })
      .map((show) => ({
        id: 'tv-' + show.id,
        tvmazeId: show.id,
        title: show.name,
        image: (show.image && (show.image.original || show.image.medium)) || '',
        type: 'Drama',
        genres: show.genres || [],
        episodes: null,
        volumes: null,
        chapters: null,
      }));
  }

  async function fetchVibeData() {
    const results = await Promise.allSettled([fetchAniListItems(), fetchDramas()]);
    const items = [];

    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        items.push(...result.value);
      }
    });

    if (items.length === 0) {
      throw new Error('Semua sumber data gagal');
    }

    return items;
  }

  async function fetchVibeDataWithRetry() {
    let lastError;

    for (let attempt = 0; attempt <= MAX_AUTO_RETRIES; attempt += 1) {
      try {
        return await fetchVibeData();
      } catch (error) {
        lastError = error;

        if (attempt < MAX_AUTO_RETRIES) {
          await delay(1000 * (attempt + 1));
        }
      }
    }

    throw lastError;
  }

  /* ===== Pelengkap data episode drama ===== */
  async function hydrateDramaEpisodes() {
    if (isHydrating) return;

    const missing = vibeItems.filter(
      (item) => item.type === 'Drama' && item.episodes == null && item.tvmazeId
    );

    if (missing.length === 0) return;

    isHydrating = true;

    try {
      for (const item of missing) {
        try {
          const response = await fetch(TVMAZE_API + '/shows/' + item.tvmazeId + '/episodes');

          if (response.ok) {
            const episodes = await response.json();

            if (Array.isArray(episodes)) {
              item.episodes = episodes.length;
            }
          }
        } catch (error) {
          // Lewati drama ini jika gagal mengambil daftar episode.
        }

        await delay(400);
      }
    } finally {
      isHydrating = false;

      if (currentAura === 'Maraton') {
        renderVibeGrid();
      }
    }
  }

  /* ===== Siklus muat ===== */
  async function loadVibeGrid() {
    isLoading = true;
    loadFailed = false;

    setHidden(vibeLoading, false);
    setHidden(vibeError, true);
    setHidden(vibeEmpty, true);
    setHidden(vibeGrid, true);

    try {
      const items = await fetchVibeDataWithRetry();

      vibeItems = items;
      isLoading = false;
      renderVibeGrid();
      hydrateDramaEpisodes();
    } catch (error) {
      loadFailed = true;
      vibeErrorText.textContent =
        'Gagal memuat data dari AniList & TVMaze. Coba lagi sebentar lagi.';
      setHidden(vibeError, false);
    } finally {
      isLoading = false;
      setHidden(vibeLoading, true);
    }
  }

  /* ===== Event handler ===== */
  function handleVibeSearch(event) {
    searchQuery = event.target.value;
    renderVibeGrid();
  }

  function handleAuraClick(event) {
    if (!(event.target instanceof Element)) return;

    const button = event.target.closest('[data-aura]');
    if (!button) return;

    currentAura = button.dataset.aura === currentAura ? '' : button.dataset.aura;

    auraButtons.querySelectorAll('[data-aura]').forEach((item) => {
      const isActive = item.dataset.aura === currentAura;
      item.classList.toggle('border-fuchsia-400', isActive);
      item.classList.toggle('bg-fuchsia-500', isActive);
      item.classList.toggle('text-white', isActive);
      item.setAttribute('aria-pressed', String(isActive));
    });

    renderVibeGrid();
  }

  /* ===== Inisialisasi ===== */
  vibeSearch.addEventListener('input', handleVibeSearch);
  auraButtons.addEventListener('click', handleAuraClick);
  vibeRetry.addEventListener('click', loadVibeGrid);

  loadVibeGrid();
})();
