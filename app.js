/* ==========================================================================
   Expedição Serra da Capivara 2026 — Aplicação Interativa Principal
   Sem dependências de build · Vanilla JS · Leaflet 1.9.4 (com fallback SVG)
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.EXPEDICAO_DATA || { meta: {}, stats: {}, byDate: [], sites: [], photos: [], videos: [] };
  const ROUTES = window.EXPEDICAO_ROUTES || { cities: [], legs: [] };
  const NARRATIVE = window.EXPEDICAO_NARRATIVE || {};

  const sitesById = new Map((DATA.sites || []).map(s => [s.id, s]));
  const photosById = new Map((DATA.photos || []).map(p => [p.id, p]));
  const photosByFile = new Map((DATA.photos || []).map(p => [p.file, p]));
  const legsById = new Map((ROUTES.legs || []).map(l => [l.id, l]));
  const siteCaptions = NARRATIVE.siteCaptions || {};

  /* ========================================================================
     Utilitários
     ======================================================================== */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInt(num) {
    const n = Number(num);
    if (!Number.isFinite(n)) return String(num || '');
    return n.toLocaleString('pt-BR');
  }

  function formatMb(num) {
    const n = Number(num);
    if (!Number.isFinite(n)) return String(num || '');
    return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatCoord(lat, lon) {
    if (typeof lat !== 'number' || typeof lon !== 'number') return '';
    return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
  }

  function gmapsUrl(lat, lon) {
    return `https://www.google.com/maps?q=${encodeURIComponent(lat + ',' + lon)}`;
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function statusClass(statusType, statusText) {
    const key = normalizeText(`${statusType || ''} ${statusText || ''}`);
    if (key.includes('destaque') || key.includes('high') || key.includes('climax') || key.includes('especial')) return 'status-highlight';
    if (key.includes('desvio') || key.includes('deviat') || key.includes('achado')) return 'status-deviation';
    if (key.includes('antec') || key.includes('early') || key.includes('info') || key.includes('adapt')) return 'status-early';
    if (key.includes('confirm') || key.includes('execut')) return 'status-confirmed';
    if (key.includes('planej') || key.includes('planned')) return 'status-planned';
    return 'status-confirmed';
  }

  function resolvePhotoFromRef(ref) {
    if (!ref) return null;
    if (typeof ref === 'string') {
      if (photosById.has(ref)) return photosById.get(ref);
      if (photosByFile.has(ref)) return photosByFile.get(ref);
      const base = ref.split('/').pop();
      if (photosByFile.has(base)) return photosByFile.get(base);
      return null;
    }
    if (typeof ref === 'object') {
      if (ref.id && photosById.has(ref.id)) return photosById.get(ref.id);
      if (ref.file && photosByFile.has(ref.file)) return photosByFile.get(ref.file);
      if (ref.src || ref.webSrc) {
        const base = (ref.src || ref.webSrc).split('/').pop();
        if (photosByFile.has(base)) return photosByFile.get(base);
      }
    }
    return null;
  }

  /* ========================================================================
     Estado da Aplicação
     ======================================================================== */
  const state = {
    activeChapterIdx: 0,
    tourPlaying: false,
    tourTimer: null,
    map: null,
    baseLayers: {},
    activeBaseLayer: 'satellite',
    layers: {
      routes: null,
      gps: null,
      sites: null,
      cities: null
    },
    showGps: true,
    showSites: true,
    showCities: true,
    legPolylines: new Map(),
    photoMarkersById: new Map(),
    siteMarkersById: new Map(),
    gallery: {
      day: 'all',
      site: 'all',
      gpsOnly: false,
      search: '',
      limit: 48,
      filtered: []
    },
    lightbox: {
      list: [],
      index: 0,
      lastFocus: null
    }
  };

  /* ========================================================================
     1. Topbar & Navegação Mobile
     ======================================================================== */
  function initTopbar() {
    const topbar = document.getElementById('topbar');
    const toggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');

    function onScroll() {
      topbar.classList.toggle('scrolled', window.scrollY > 36);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toggle && navLinks) {
      toggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(isOpen));
      });

      navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        });
      });

      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && navLinks.classList.contains('open')) {
          navLinks.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* ========================================================================
     2. Hero & Metadados Globais
     ======================================================================== */
  function hydrateHeroAndFooter() {
    const stats = DATA.stats || {};
    const totalPhotos = stats.totalPhotos ?? (DATA.photos || []).length;
    const gpsPhotos = stats.photosWithOriginalGps ?? (DATA.photos || []).filter(p => p.hasOriginalGps).length;
    const totalSites = stats.totalSites ?? (DATA.sites || []).length;
    const totalVideos = stats.totalVideos ?? (DATA.videos || []).length;
    const totalDays = stats.totalDays ?? 10;
    const totalStates = stats.totalStates ?? 4;
    const mainKm = stats.roadDistanceKmMain ?? 3128;

    setText('kpiDistance', `${formatInt(mainKm)} km`);
    setText('kpiStates', `${totalStates} Estados`);
    setText('kpiPhotos', `${formatInt(totalPhotos)} Fotos`);
    setText('kpiPhotosSub', `${formatInt(gpsPhotos)} com GPS EXIF`);
    setText('kpiSites', `${formatInt(totalSites)} Sítios`);
    setText('kpiDays', `${totalDays} Dias`);
    setText('kpiVideosSub', `${formatInt(totalVideos)} vídeos catalogados`);

    setText('navGalleryLink', `Galeria (${formatInt(totalPhotos)})`);
    setText('toggleGpsCount', formatInt(gpsPhotos));
    setText('toggleSitesCount', formatInt(totalSites));
    setText('toggleCitiesCount', formatInt((ROUTES.cities || []).length));
    setText('tabPhotosCount', formatInt(totalPhotos));
    setText('tabVideosCount', formatInt(totalVideos));
    if (stats.totalAssetsMb != null) {
      setText('assetsTotalMb', formatMb(stats.totalAssetsMb));
    }

    if (DATA.meta && DATA.meta.source) {
      setText('footerSource', `Fonte: ${DATA.meta.source}`);
    }
    if (DATA.meta && DATA.meta.privacyNote) {
      setText('footerPrivacy', DATA.meta.privacyNote);
    }

    const startTourBtn = document.getElementById('heroStartTourBtn');
    if (startTourBtn) {
      startTourBtn.addEventListener('click', () => {
        document.getElementById('mapa-historia').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          selectChapter(0, true);
          startTour();
        }, 450);
      });
    }

    const heroCard = document.getElementById('heroFeatureCard');
    if (heroCard) {
      heroCard.addEventListener('click', () => {
        const pedra = resolvePhotoFromRef('20260507_104733.jpg');
        if (pedra) {
          const day07 = (DATA.photos || []).filter(p => p.date === '2026-05-07');
          const idx = Math.max(0, day07.findIndex(p => p.id === pedra.id));
          openLightbox(day07.length ? day07 : [pedra], idx, heroCard);
        }
      });
    }
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  /* ========================================================================
     3. Mapa Interativo (Leaflet 1.9.4 + Fallback Offline SVG)
     ======================================================================== */
  function initMap() {
    const container = document.getElementById('map');
    if (!container) return;

    if (typeof window.L === 'undefined') {
      renderMapFallback(container);
      return;
    }

    const map = L.map(container, {
      center: [-11.3, -44.2],
      zoom: 6,
      zoomControl: true,
      scrollWheelZoom: true
    });
    state.map = map;

    state.baseLayers = {
      satellite: L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Tiles © Esri — Maxar, Earthstar Geographics',
          maxZoom: 19
        }
      ),
      topo: L.tileLayer(
        'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
        {
          attribution: '© OpenStreetMap · © OpenTopoMap (CC-BY-SA)',
          maxZoom: 17
        }
      ),
      streets: L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19
        }
      )
    };
    state.baseLayers.satellite.addTo(map);

    state.layers.routes = L.layerGroup().addTo(map);
    state.layers.gps = L.layerGroup().addTo(map);
    state.layers.sites = L.layerGroup().addTo(map);
    state.layers.cities = L.layerGroup().addTo(map);

    renderRouteLegs();
    renderGpsPhotoMarkers();
    renderSiteMarkers();
    renderCityMarkers();
    fitFullRoute();

    bindMapControls();
  }

  function renderMapFallback(container) {
    container.innerHTML = `
      <div class="map-fallback">
        <svg viewBox="0 0 600 380" role="img" aria-label="Esquema simplificado da rota da expedição">
          <defs>
            <linearGradient id="routeGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#c2410c"/>
              <stop offset="45%" stop-color="#0284c7"/>
              <stop offset="75%" stop-color="#15803d"/>
              <stop offset="100%" stop-color="#6d28d9"/>
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="600" height="380" rx="16" fill="#231b18" stroke="rgba(255,236,209,0.14)"/>
          <path d="M100 320 C170 250, 210 210, 230 170 C245 140, 255 110, 270 90 C320 65, 390 110, 480 120 C445 135, 395 105, 360 95 C320 125, 255 190, 210 240 C165 280, 125 305, 100 320"
            fill="none" stroke="url(#routeGrad)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <g fill="#fff8ed" font-family="system-ui, sans-serif" font-size="12" font-weight="600">
            <circle cx="100" cy="320" r="7" fill="#c2410c" stroke="#fff" stroke-width="2"/>
            <text x="114" y="325">Brasília (DF)</text>
            <circle cx="220" cy="200" r="6" fill="#ea580c" stroke="#fff" stroke-width="2"/>
            <text x="128" y="198">Barreiras (BA)</text>
            <circle cx="268" cy="92" r="6" fill="#d97706" stroke="#fff" stroke-width="2"/>
            <text x="180" y="84">Bom Jesus (PI)</text>
            <circle cx="480" cy="120" r="7" fill="#0284c7" stroke="#fff" stroke-width="2"/>
            <text x="415" y="150">Petrolina (PE)</text>
            <circle cx="362" cy="94" r="8" fill="#15803d" stroke="#fff" stroke-width="2"/>
            <text x="320" y="70">Serra da Capivara (PI)</text>
          </g>
        </svg>
        <h3>Visualização Cartográfica Offline</h3>
        <p>O mapa interativo Leaflet (tiles de satélite, relevo e ruas) não pôde ser carregado sem conexão com a internet. Todas as histórias, capítulos, fotos em alta resolução e filtros da galeria continuam 100% funcionais.</p>
      </div>
    `;
  }

  function renderRouteLegs() {
    if (!state.map) return;
    (ROUTES.legs || []).forEach(leg => {
      if (!Array.isArray(leg.coords) || leg.coords.length < 2) return;
      const line = L.polyline(leg.coords, {
        color: leg.color || '#c2410c',
        weight: 4.5,
        opacity: 0.85,
        dashArray: leg.dash || null,
        lineJoin: 'round',
        lineCap: 'round'
      });

      const kmLabel = leg.googleMapsKm ? `${formatInt(leg.googleMapsKm)} km` : (leg.osrmKm ? `${formatInt(Math.round(leg.osrmKm))} km (OSRM)` : '');
      const popupHtml = `
        <div class="popup-card">
          <div class="popup-body">
            <div class="popup-tag">${escapeHtml(leg.dateLabel || leg.phase || 'Trecho')}</div>
            <h4 class="popup-title">${escapeHtml(leg.label || leg.id)}</h4>
            <p class="popup-meta">${escapeHtml(leg.highway || '')}</p>
            <p class="popup-desc">
              ${kmLabel ? `<strong>Distância:</strong> ${escapeHtml(kmLabel)}<br>` : ''}
              ${leg.googleMapsDuration ? `<strong>Duração est.:</strong> ${escapeHtml(leg.googleMapsDuration)}` : ''}
            </p>
          </div>
        </div>
      `;
      line.bindPopup(popupHtml);
      line.bindTooltip(`${leg.label || ''}${kmLabel ? ' · ' + kmLabel : ''}`, { sticky: true, direction: 'top' });
      line.addTo(state.layers.routes);
      state.legPolylines.set(leg.id, line);
    });
  }

  function renderGpsPhotoMarkers() {
    if (!state.map) return;
    const gpsPhotos = (DATA.photos || []).filter(p => p.hasOriginalGps && typeof p.lat === 'number' && typeof p.lon === 'number');

    gpsPhotos.forEach(photo => {
      const site = sitesById.get(photo.siteId);
      const color = (site && site.color) ? site.color : '#c2410c';

      const marker = L.circleMarker([photo.lat, photo.lon], {
        radius: 6,
        color: '#ffffff',
        weight: 1.6,
        fillColor: color,
        fillOpacity: 0.92
      });

      const popupHtml = `
        <div class="popup-card">
          <img src="${escapeHtml(photo.thumbSrc || photo.webSrc)}" alt="${escapeHtml(photo.siteName || photo.file)}" class="popup-thumb" loading="lazy" />
          <div class="popup-body">
            <div class="popup-tag">Foto GPS EXIF · ${escapeHtml(photo.dateLabel || '')}</div>
            <h4 class="popup-title">${escapeHtml(photo.siteName || 'Ponto fotográfico')}</h4>
            <p class="popup-meta">${escapeHtml(photo.time || '')}${photo.altitudeM ? ` · Alt. ${escapeHtml(photo.altitudeM)} m` : ''}</p>
            <div class="popup-actions">
              <button type="button" class="popup-btn popup-btn-primary js-popup-zoom" data-photo-id="${escapeHtml(photo.id)}">Ampliar Foto</button>
              <a href="${escapeHtml(gmapsUrl(photo.lat, photo.lon))}" target="_blank" rel="noopener noreferrer" class="popup-btn popup-btn-link">Google Maps ↗</a>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { maxWidth: 260 });
      marker.on('popupopen', e => {
        const btn = e.popup.getElement()?.querySelector('.js-popup-zoom');
        if (btn) {
          btn.addEventListener('click', () => {
            const sitePhotos = (DATA.photos || []).filter(p => p.siteId === photo.siteId);
            const list = sitePhotos.length ? sitePhotos : [photo];
            const idx = Math.max(0, list.findIndex(p => p.id === photo.id));
            openLightbox(list, idx, btn);
          });
        }
      });

      marker.addTo(state.layers.gps);
      state.photoMarkersById.set(photo.id, marker);
    });
  }

  function renderSiteMarkers() {
    if (!state.map) return;
    (DATA.sites || []).forEach(site => {
      if (typeof site.lat !== 'number' || typeof site.lon !== 'number') return;

      const icon = L.divIcon({
        className: '',
        html: `<div class="site-pin" style="background:${escapeHtml(site.color || '#9a3412')}"><span>${escapeHtml(site.photoCount || 0)}</span></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 30],
        popupAnchor: [0, -28]
      });

      const marker = L.marker([site.lat, site.lon], { icon, zIndexOffset: 300 });
      const caption = siteCaptions[site.id] || site.description || '';
      const cover = site.coverThumb || site.coverWeb || '';

      const popupHtml = `
        <div class="popup-card">
          ${cover ? `<img src="${escapeHtml(cover)}" alt="${escapeHtml(site.name)}" class="popup-thumb" loading="lazy" />` : ''}
          <div class="popup-body">
            <div class="popup-tag">${escapeHtml(site.dateLabel || '')} · ${escapeHtml(site.city || '')} (${escapeHtml(site.state || '')})</div>
            <h4 class="popup-title">${escapeHtml(site.name)}</h4>
            <p class="popup-meta">${escapeHtml(site.photoCount || 0)} foto(s) · ${escapeHtml(site.videoCount || 0)} vídeo(s)</p>
            ${caption ? `<p class="popup-desc">${escapeHtml(caption.slice(0, 150))}${caption.length > 150 ? '…' : ''}</p>` : ''}
            <div class="popup-actions">
              <button type="button" class="popup-btn popup-btn-primary js-site-filter" data-site-id="${escapeHtml(site.id)}">Ver na Galeria</button>
              <a href="${escapeHtml(gmapsUrl(site.lat, site.lon))}" target="_blank" rel="noopener noreferrer" class="popup-btn popup-btn-link">Maps ↗</a>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { maxWidth: 268 });
      marker.bindTooltip(`${site.shortName || site.name} (${site.photoCount || 0} fotos)`, { direction: 'top', offset: [0, -24] });

      marker.on('popupopen', e => {
        const btn = e.popup.getElement()?.querySelector('.js-site-filter');
        if (btn) {
          btn.addEventListener('click', () => {
            applyGalleryFilter({ day: 'all', site: site.id, gpsOnly: false, search: '' });
            switchGalleryTab('photos');
            document.getElementById('galeria').scrollIntoView({ behavior: 'smooth' });
          });
        }
      });

      marker.addTo(state.layers.sites);
      state.siteMarkersById.set(site.id, marker);
    });
  }

  function renderCityMarkers() {
    if (!state.map) return;
    (ROUTES.cities || []).forEach(city => {
      if (typeof city.lat !== 'number' || typeof city.lon !== 'number') return;

      const icon = L.divIcon({
        className: '',
        html: `<div class="city-pin"><span class="city-pin-dot"></span>${escapeHtml(city.name)}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });

      const marker = L.marker([city.lat, city.lon], { icon, zIndexOffset: 100 });
      marker.bindPopup(`
        <div class="popup-card">
          <div class="popup-body">
            <div class="popup-tag">Cidade-base · ${escapeHtml(city.state || '')}</div>
            <h4 class="popup-title">${escapeHtml(city.name)}</h4>
            <p class="popup-desc">${escapeHtml(city.role || '')}</p>
            <div class="popup-actions">
              <a href="${escapeHtml(gmapsUrl(city.lat, city.lon))}" target="_blank" rel="noopener noreferrer" class="popup-btn popup-btn-link">Abrir no Google Maps ↗</a>
            </div>
          </div>
        </div>
      `);
      marker.addTo(state.layers.cities);
    });
  }

  function bindMapControls() {
    const gpsBtn = document.getElementById('toggleGpsBtn');
    const sitesBtn = document.getElementById('toggleSitesBtn');
    const citiesBtn = document.getElementById('toggleCitiesBtn');
    const fitBtn = document.getElementById('fitRouteBtn');

    if (gpsBtn) {
      gpsBtn.addEventListener('click', () => {
        state.showGps = !state.showGps;
        gpsBtn.classList.toggle('active', state.showGps);
        gpsBtn.setAttribute('aria-pressed', String(state.showGps));
        if (state.showGps) state.layers.gps.addTo(state.map);
        else state.map.removeLayer(state.layers.gps);
      });
    }

    if (sitesBtn) {
      sitesBtn.addEventListener('click', () => {
        state.showSites = !state.showSites;
        sitesBtn.classList.toggle('active', state.showSites);
        sitesBtn.setAttribute('aria-pressed', String(state.showSites));
        if (state.showSites) state.layers.sites.addTo(state.map);
        else state.map.removeLayer(state.layers.sites);
      });
    }

    if (citiesBtn) {
      citiesBtn.addEventListener('click', () => {
        state.showCities = !state.showCities;
        citiesBtn.classList.toggle('active', state.showCities);
        citiesBtn.setAttribute('aria-pressed', String(state.showCities));
        if (state.showCities) state.layers.cities.addTo(state.map);
        else state.map.removeLayer(state.layers.cities);
      });
    }

    if (fitBtn) {
      fitBtn.addEventListener('click', () => {
        stopTour();
        highlightLeg(null);
        fitFullRoute();
      });
    }

    document.querySelectorAll('.map-chip-layer').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-layer');
        if (!key || !state.baseLayers[key] || key === state.activeBaseLayer) return;
        state.map.removeLayer(state.baseLayers[state.activeBaseLayer]);
        state.baseLayers[key].addTo(state.map);
        state.activeBaseLayer = key;
        document.querySelectorAll('.map-chip-layer').forEach(b => b.classList.toggle('active', b === btn));
      });
    });
  }

  function fitFullRoute() {
    if (!state.map) return;
    const allCoords = [];
    (ROUTES.legs || []).forEach(leg => {
      if (Array.isArray(leg.coords)) {
        leg.coords.forEach(c => allCoords.push(c));
      }
    });
    if (allCoords.length) {
      state.map.fitBounds(L.latLngBounds(allCoords), { padding: [36, 36], maxZoom: 7 });
    }
  }

  function highlightLeg(activeLegId) {
    if (!state.map) return;
    state.legPolylines.forEach((line, id) => {
      if (!activeLegId) {
        line.setStyle({ weight: 4.5, opacity: 0.85 });
      } else if (id === activeLegId) {
        line.setStyle({ weight: 6.5, opacity: 0.98 });
        line.bringToFront();
      } else {
        line.setStyle({ weight: 3.5, opacity: 0.28 });
      }
    });
  }

  function focusPhotoOnMap(photo) {
    if (!photo) return;
    stopTour();
    const mapSection = document.getElementById('mapa-historia');
    if (mapSection) mapSection.scrollIntoView({ behavior: 'smooth' });

    if (!state.map) return;

    const lat = typeof photo.lat === 'number' ? photo.lat : null;
    const lon = typeof photo.lon === 'number' ? photo.lon : null;
    if (lat === null || lon === null) return;

    // Garante camada visível
    if (photo.hasOriginalGps && !state.showGps) {
      document.getElementById('toggleGpsBtn')?.click();
    } else if (!photo.hasOriginalGps && !state.showSites) {
      document.getElementById('toggleSitesBtn')?.click();
    }

    setTimeout(() => {
      state.map.invalidateSize();
      state.map.flyTo([lat, lon], 16, { duration: 1.1 });
      setTimeout(() => {
        const photoMarker = state.photoMarkersById.get(photo.id);
        if (photoMarker) {
          photoMarker.openPopup();
        } else if (photo.siteId && state.siteMarkersById.has(photo.siteId)) {
          state.siteMarkersById.get(photo.siteId).openPopup();
        }
      }, 900);
    }, 350);
  }

  function focusCoordsOnMap(lat, lon, siteId) {
    if (typeof lat !== 'number' || typeof lon !== 'number') return;
    stopTour();
    document.getElementById('mapa-historia')?.scrollIntoView({ behavior: 'smooth' });
    if (!state.map) return;
    if (!state.showSites) document.getElementById('toggleSitesBtn')?.click();
    setTimeout(() => {
      state.map.invalidateSize();
      state.map.flyTo([lat, lon], 15, { duration: 1.0 });
      setTimeout(() => {
        if (siteId && state.siteMarkersById.has(siteId)) {
          state.siteMarkersById.get(siteId).openPopup();
        }
      }, 850);
    }, 320);
  }

  /* ========================================================================
     4. Capítulos & Tour Guiado
     ======================================================================== */
  function getChapters() {
    if (Array.isArray(NARRATIVE.chapters) && NARRATIVE.chapters.length) {
      return NARRATIVE.chapters;
    }
    // Fallback mínimo se narrative.js ainda não estiver disponível
    return (ROUTES.legs || []).map((leg, i) => ({
      id: `cap-${i + 1}`,
      number: i + 1,
      dayLabel: leg.dateLabel || `Dia ${i + 1}`,
      title: leg.label || `Trecho ${i + 1}`,
      subtitle: leg.highway || '',
      phase: leg.phase || '',
      color: leg.color || '#c2410c',
      routeLegId: leg.id,
      dateFilter: leg.date || null,
      siteIds: [],
      distanceLabel: leg.googleMapsKm ? `${leg.googleMapsKm} km` : '',
      overnight: '',
      statusBadge: 'Confirmado',
      statusType: 'confirmed',
      narrative: ['Narrativa editorial carregada a partir de data/narrative.js.'],
      highlights: []
    }));
  }

  function initChapters() {
    const chapters = getChapters();
    const listEl = document.getElementById('chaptersList');
    if (!listEl) return;

    listEl.innerHTML = chapters.map((ch, idx) => `
      <li>
        <button type="button" class="chapter-item" role="tab" aria-selected="${idx === 0}" data-chapter-idx="${idx}">
          <span class="chapter-num" style="background:${escapeHtml(ch.color || '#c2410c')}">${escapeHtml(ch.number || idx + 1)}</span>
          <span class="chapter-item-body">
            <span class="chapter-item-day">${escapeHtml(ch.dayLabel || '')}</span>
            <span class="chapter-item-title">${escapeHtml(ch.title || '')}</span>
          </span>
          <span class="chapter-item-dot" style="background:${escapeHtml(ch.color || '#c2410c')}" aria-hidden="true"></span>
        </button>
      </li>
    `).join('');

    listEl.querySelectorAll('.chapter-item').forEach(btn => {
      btn.addEventListener('click', () => {
        stopTour();
        const idx = Number(btn.getAttribute('data-chapter-idx'));
        selectChapter(idx, true);
      });
    });

    document.getElementById('tourPrevBtn')?.addEventListener('click', () => {
      stopTour();
      selectChapter(Math.max(0, state.activeChapterIdx - 1), true);
    });

    document.getElementById('tourNextBtn')?.addEventListener('click', () => {
      stopTour();
      const total = getChapters().length;
      selectChapter((state.activeChapterIdx + 1) % total, true);
    });

    document.getElementById('tourPlayBtn')?.addEventListener('click', () => {
      if (state.tourPlaying) stopTour();
      else startTour();
    });

    // Renderiza capítulo 1 sem dar flyTo imediato para mostrar a rota completa na abertura
    selectChapter(0, false);
  }

  function selectChapter(idx, shouldFly) {
    const chapters = getChapters();
    if (!chapters.length) return;
    const safeIdx = Math.max(0, Math.min(chapters.length - 1, idx));
    state.activeChapterIdx = safeIdx;
    const ch = chapters[safeIdx];

    // Atualiza contador e barra de progresso
    setText('tourCounter', `Capítulo ${safeIdx + 1}/${chapters.length}`);
    const pct = ((safeIdx + 1) / chapters.length) * 100;
    const bar = document.getElementById('tourProgressBar');
    if (bar) bar.style.width = `${pct}%`;

    const prevBtn = document.getElementById('tourPrevBtn');
    if (prevBtn) prevBtn.disabled = safeIdx === 0;

    // Atualiza destaque na lista
    const items = document.querySelectorAll('#chaptersList .chapter-item');
    items.forEach((el, i) => {
      const isActive = i === safeIdx;
      el.classList.toggle('active', isActive);
      el.setAttribute('aria-selected', String(isActive));
      if (isActive && shouldFly) {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });

    // Fotos relacionadas ao capítulo
    const chPhotos = getChapterPhotos(ch);
    const detailEl = document.getElementById('activeChapterDetail');
    if (detailEl) {
      const paragraphs = Array.isArray(ch.narrative)
        ? ch.narrative
        : (ch.narrative ? String(ch.narrative).split(/\n\s*\n/) : []);
      const highlights = Array.isArray(ch.highlights) ? ch.highlights : [];
      const badgeCls = statusClass(ch.statusType, ch.statusBadge);

      detailEl.innerHTML = `
        <div class="active-chapter-head">
          <span class="active-chapter-day">${escapeHtml(ch.dayLabel || '')}</span>
          ${ch.statusBadge ? `<span class="status-badge ${badgeCls}">${escapeHtml(ch.statusBadge)}</span>` : ''}
        </div>
        <h3 class="active-chapter-title">${escapeHtml(ch.title || '')}</h3>
        ${ch.subtitle ? `<p class="active-chapter-subtitle">${escapeHtml(ch.subtitle)}</p>` : ''}

        <div class="active-chapter-meta">
          ${ch.distanceLabel ? `<span class="meta-pill">🛣 ${escapeHtml(ch.distanceLabel)}</span>` : ''}
          ${ch.overnight ? `<span class="meta-pill">🌙 ${escapeHtml(ch.overnight)}</span>` : ''}
          ${chPhotos.length ? `<span class="meta-pill">📷 ${chPhotos.length} foto(s)</span>` : ''}
        </div>

        <div class="active-chapter-text">
          ${paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')}
        </div>

        ${highlights.length ? `
          <ul class="active-chapter-highlights">
            ${highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('')}
          </ul>
        ` : ''}

        ${chPhotos.length ? `
          <div class="chapter-strip-label">
            <span>Registros deste capítulo</span>
            <button type="button" class="gallery-clear-btn" style="padding:0;font-size:0.74rem;" id="chapterSeeAllPhotos">Ver na galeria</button>
          </div>
          <div class="chapter-photos-strip">
            ${chPhotos.slice(0, 12).map((p, i) => `
              <button type="button" class="chapter-thumb-btn" data-ch-photo-idx="${i}" aria-label="Ampliar ${escapeHtml(p.siteName || p.file)}">
                <img src="${escapeHtml(p.thumbSrc || p.webSrc)}" alt="${escapeHtml(p.siteName || p.file)}" loading="lazy" />
              </button>
            `).join('')}
          </div>
        ` : ''}
      `;

      detailEl.querySelectorAll('.chapter-thumb-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-ch-photo-idx'));
          openLightbox(chPhotos, i, btn);
        });
      });

      const seeAll = detailEl.querySelector('#chapterSeeAllPhotos');
      if (seeAll) {
        seeAll.addEventListener('click', () => {
          if (ch.dateFilter) {
            applyGalleryFilter({ day: ch.dateFilter, site: 'all', gpsOnly: false, search: '' });
          } else if (Array.isArray(ch.siteIds) && ch.siteIds.length === 1) {
            applyGalleryFilter({ day: 'all', site: ch.siteIds[0], gpsOnly: false, search: '' });
          }
          switchGalleryTab('photos');
          document.getElementById('galeria')?.scrollIntoView({ behavior: 'smooth' });
        });
      }
    }

    if (shouldFly && state.map) {
      highlightLeg(ch.routeLegId || null);
      if (Array.isArray(ch.mapCenter) && ch.mapCenter.length === 2) {
        state.map.flyTo(ch.mapCenter, ch.mapZoom || 8, { duration: 1.05 });
      } else if (ch.routeLegId && state.legPolylines.has(ch.routeLegId)) {
        const bounds = state.legPolylines.get(ch.routeLegId).getBounds();
        state.map.fitBounds(bounds, { padding: [46, 46], maxZoom: 11 });
      }
    }
  }

  function getChapterPhotos(ch) {
    const all = DATA.photos || [];
    if (Array.isArray(ch.siteIds) && ch.siteIds.length) {
      const set = new Set(ch.siteIds);
      const matches = all.filter(p => set.has(p.siteId));
      if (matches.length) return matches;
    }
    if (ch.dateFilter) {
      const matches = all.filter(p => p.date === ch.dateFilter);
      if (matches.length) return matches;
    }
    if (ch.coverPhoto) {
      const found = resolvePhotoFromRef(ch.coverPhoto);
      if (found) return [found];
    }
    return [];
  }

  function startTour() {
    if (state.tourPlaying) return;
    state.tourPlaying = true;
    updateTourPlayUI();
    state.tourTimer = setInterval(() => {
      const total = getChapters().length;
      const next = (state.activeChapterIdx + 1) % total;
      selectChapter(next, true);
    }, 7500);
  }

  function stopTour() {
    if (!state.tourPlaying) return;
    state.tourPlaying = false;
    if (state.tourTimer) {
      clearInterval(state.tourTimer);
      state.tourTimer = null;
    }
    updateTourPlayUI();
  }

  function updateTourPlayUI() {
    const btn = document.getElementById('tourPlayBtn');
    const label = document.getElementById('tourPlayLabel');
    const icon = document.getElementById('tourPlayIcon');
    if (!btn) return;
    btn.classList.toggle('playing', state.tourPlaying);
    btn.setAttribute('aria-pressed', String(state.tourPlaying));
    if (label) label.textContent = state.tourPlaying ? 'Pausar Tour' : 'Iniciar Tour';
    if (icon) {
      icon.innerHTML = state.tourPlaying
        ? '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'
        : '<polygon points="6 4 20 12 6 20 6 4"/>';
    }
  }

  /* ========================================================================
     5. Reportagem Especial: Iderlan e o Museu Zabelê
     ======================================================================== */
  function hydrateIderlanSection() {
    const story = NARRATIVE.iderlanStory || {};
    if (story.eyebrow) setText('iderlanEyebrow', story.eyebrow);
    if (story.title) setText('iderlan-title', story.title);

    setText(
      'iderlanLead',
      story.lead || 'No dia 7 de maio de 2026, o encontro com o guia Iderlan transformou uma visita arqueológica em uma lição viva sobre memória, resiliência e pertencimento no sertão do Piauí.'
    );

    setText(
      'iderlanPullQuote',
      story.pullQuote || 'Fazer o bem, não importa a quem — quando a ciência encontra o afeto da comunidade, a pedra volta a falar.'
    );

    const proseEl = document.getElementById('iderlanParagraphs');
    const paragraphs = Array.isArray(story.paragraphs) ? story.paragraphs : [];
    if (proseEl) {
      proseEl.innerHTML = paragraphs.length
        ? paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')
        : '<p>O relato editorial completo será exibido a partir de <code>data/narrative.js</code>.</p>';
    }

    // Timeline
    const timelineEl = document.getElementById('iderlanTimeline');
    const timeline = Array.isArray(story.timeline) ? story.timeline : [];
    if (timelineEl) {
      timelineEl.innerHTML = timeline.map(item => `
        <article class="timeline-item">
          <span class="timeline-era">${escapeHtml(item.era || item.period || item.year || item.date || '')}</span>
          <h4 class="timeline-title">${escapeHtml(item.title || item.label || '')}</h4>
          <p class="timeline-text">${escapeHtml(item.description || item.text || item.summary || '')}</p>
        </article>
      `).join('');
    }

    // 4 Pilares do Museu Zabelê
    const pillarIcons = [
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M5 12l4-2 3 3 4-3 3 2"/><path d="M9 19l3-6 3 6"/></svg>',
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c2.5 3 6 5.5 6 10a6 6 0 1 1-12 0c0-4.5 3.5-7 6-10z"/><path d="M9 16h6"/></svg>',
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/></svg>'
    ];

    const pillarsEl = document.getElementById('iderlanPillars');
    const pillars = Array.isArray(story.museumPillars) ? story.museumPillars : [];
    if (pillarsEl) {
      pillarsEl.innerHTML = pillars.map((pil, i) => `
        <article class="pillar-card">
          <div class="pillar-icon" aria-hidden="true">${pillarIcons[i % pillarIcons.length]}</div>
          <h4 class="pillar-title">${escapeHtml(pil.title || pil.name || '')}</h4>
          <p class="pillar-desc">${escapeHtml(pil.description || pil.text || pil.detail || '')}</p>
        </article>
      `).join('');
    }

    // Call to Action
    const cta = story.callToAction;
    if (cta && typeof cta === 'object') {
      setText('iderlanCtaTitle', cta.title || 'Por que apoiar o Museu Zabelê');
      setText('iderlanCtaText', cta.text || 'Conheça, divulgue e apoie as iniciativas comunitárias da Serra da Capivara e o Museu Zabelê.');
    } else {
      setText('iderlanCtaTitle', 'Por que apoiar o Museu Zabelê');
      setText('iderlanCtaText', cta || 'Conheça, divulgue e apoie as iniciativas comunitárias da Serra da Capivara e o Museu Zabelê.');
    }

    const seeDay07Btn = document.getElementById('iderlanPhotosBtn');
    if (seeDay07Btn) {
      seeDay07Btn.addEventListener('click', e => {
        e.preventDefault();
        applyGalleryFilter({ day: '2026-05-07', site: 'all', gpsOnly: false, search: '' });
        switchGalleryTab('photos');
        document.getElementById('galeria')?.scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Portrait card do lado direito
    const featuredCard = document.getElementById('iderlanFeaturedCard');
    if (featuredCard) {
      featuredCard.addEventListener('click', () => {
        const pedra = resolvePhotoFromRef('20260507_104733.jpg');
        if (pedra) openLightbox([pedra], 0, featuredCard);
      });
    }

    // Mosaico fotográfico 07/05/2026
    const mosaicEl = document.getElementById('iderlanMosaic');
    if (mosaicEl) {
      const defaultFiles = [
        { file: '20260507_094656.jpg', label: 'Panorama das Escarpas', cls: 'featured' },
        { file: '20260507_104733.jpg', label: 'Boqueirão da Pedra Furada', cls: '' },
        { file: '20260507_095536.jpg', label: 'Paredões de Arenito', cls: '' },
        { file: '20260507_141830.jpg', label: 'Escada Metálica · Baixão dos Rodrigues', cls: '' },
        { file: '20260507_145149.jpg', label: 'Caldeirão dos Rodrigues', cls: '' },
        { file: '20260507_145547.jpg', label: 'Luz da Tarde no Cânion', cls: 'wide' },
        { file: '20260507_174359.jpg', label: 'Sítio João Pimenta ao Entardecer', cls: 'wide' }
      ];

      let mosaicItems = [];
      if (Array.isArray(story.featuredPhotos) && story.featuredPhotos.length) {
        const count = story.featuredPhotos.length;
        mosaicItems = story.featuredPhotos.map((fp, i) => {
          const photo = resolvePhotoFromRef(fp);
          if (!photo) return null;
          const label = (typeof fp === 'object' && (fp.caption || fp.title || fp.label)) || photo.siteName || photo.file;
          let cls = '';
          if (i === 0) cls = 'featured';
          else if (count === 4 && i === 3) cls = 'wide';
          else if (count > 4 && (i === 5 || i === 6)) cls = 'wide';
          return { photo, label, cls };
        }).filter(Boolean);
      }

      if (!mosaicItems.length) {
        mosaicItems = defaultFiles.map(d => {
          const photo = resolvePhotoFromRef(d.file);
          return photo ? { photo, label: d.label, cls: d.cls } : null;
        }).filter(Boolean);
      }

      const mosaicPhotosList = mosaicItems.map(m => m.photo);
      mosaicEl.innerHTML = mosaicItems.map((m, i) => `
        <button type="button" class="mosaic-tile ${escapeHtml(m.cls)}" data-mosaic-idx="${i}" aria-label="Ampliar ${escapeHtml(m.label)}">
          <img src="${escapeHtml(m.photo.webSrc || m.photo.thumbSrc)}" alt="${escapeHtml(m.label)}" loading="lazy" />
          <div class="mosaic-caption">
            <strong>${escapeHtml(m.label)}</strong>
            <span>${escapeHtml(m.photo.time || '')} · ${escapeHtml(m.photo.siteName || '')}</span>
          </div>
        </button>
      `).join('');

      mosaicEl.querySelectorAll('.mosaic-tile').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-mosaic-idx'));
          openLightbox(mosaicPhotosList, i, btn);
        });
      });
    }
  }

  /* ========================================================================
     6. Planejado × Executado
     ======================================================================== */
  function hydrateComparisonSection() {
    const cmp = NARRATIVE.plannedVsExecuted || {};
    setText(
      'methodologyNote',
      cmp.methodologyNote || 'Com a migração do Google Maps Timeline para armazenamento local no dispositivo, a auditoria do trajeto executado reconcilia o documento "Planos de viagem" com 165 registros EXIF GPS originais das fotografias e as rotas rodoviárias calculadas via Google Maps e OSRM.'
    );

    const deviationsEl = document.getElementById('deviationsGrid');
    const deviations = Array.isArray(cmp.keyDeviations) ? cmp.keyDeviations : [];
    if (deviationsEl) {
      deviationsEl.innerHTML = deviations.map(dev => {
        const bodyHtml = (dev.planned || dev.executed)
          ? `
            ${dev.planned ? `<p class="deviation-row"><strong>Planejado:</strong> ${escapeHtml(dev.planned)}</p>` : ''}
            ${dev.executed ? `<p class="deviation-row"><strong>Executado:</strong> ${escapeHtml(dev.executed)}</p>` : ''}
          `
          : `<p class="deviation-text">${escapeHtml(dev.description || dev.text || dev.impact || dev.summary || '')}</p>`;

        const evidenceText = dev.evidence || [dev.dateLabel, dev.location].filter(Boolean).join(' · ');

        return `
          <article class="deviation-card">
            <span class="deviation-badge">${escapeHtml(dev.date || dev.tag || dev.badge || dev.type || 'Achado real')}</span>
            <h3 class="deviation-title">${escapeHtml(dev.title || dev.name || '')}</h3>
            ${bodyHtml}
            ${evidenceText ? `<div class="deviation-evidence">${escapeHtml(evidenceText)}</div>` : ''}
          </article>
        `;
      }).join('');
    }

    const tbody = document.getElementById('comparisonTableBody');
    const rows = Array.isArray(cmp.comparisonRows) ? cmp.comparisonRows : [];
    if (tbody) {
      const statusLabels = {
        planejado: 'Planejado',
        confirmado: 'Confirmado',
        desvio: 'Desvio / Achado',
        antecipado: 'Antecipado',
        destaque: 'Destaque'
      };
      tbody.innerHTML = rows.map(row => {
        const rawStatus = row.status || row.statusLabel || row.statusBadge || 'Confirmado';
        const badgeText = statusLabels[normalizeText(rawStatus)] || rawStatus;
        const badgeCls = statusClass(row.statusType || rawStatus, badgeText);
        return `
          <tr>
            <td class="compare-day-cell">
              ${escapeHtml(row.day || row.dayLabel || row.date || '')}
              ${row.date && row.day && row.date !== row.day ? `<span class="compare-day-sub">${escapeHtml(row.date)}</span>` : ''}
            </td>
            <td>${escapeHtml(row.planned || '')}</td>
            <td>
              ${escapeHtml(row.executed || row.actual || '')}
              ${row.source ? `<span class="compare-source">Fonte: ${escapeHtml(row.source)}</span>` : ''}
            </td>
            <td><span class="status-badge ${badgeCls}">${escapeHtml(badgeText)}</span></td>
          </tr>
        `;
      }).join('');
    }
  }

  /* ========================================================================
     7. Galeria (171 Fotos) & Catálogo de Vídeos (17)
     ======================================================================== */
  function initGallery() {
    // Abas
    document.getElementById('tabPhotos')?.addEventListener('click', () => switchGalleryTab('photos'));
    document.getElementById('tabVideos')?.addEventListener('click', () => switchGalleryTab('videos'));

    // Day chips dinâmicos
    const dayChipsEl = document.getElementById('dayChips');
    if (dayChipsEl) {
      const chips = [{ value: 'all', label: `Todos (${(DATA.photos || []).length})` }];
      (DATA.byDate || []).forEach(d => {
        const shortDate = (d.dateLabel || d.date).slice(0, 5);
        chips.push({ value: d.date, label: `${shortDate} (${d.photoCount})` });
      });

      dayChipsEl.innerHTML = chips.map((c, i) => `
        <button type="button" class="day-chip ${i === 0 ? 'active' : ''}" data-day="${escapeHtml(c.value)}">${escapeHtml(c.label)}</button>
      `).join('');

      dayChipsEl.querySelectorAll('.day-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          state.gallery.day = btn.getAttribute('data-day') || 'all';
          state.gallery.limit = 48;
          syncFilterUI();
          renderGallery();
        });
      });
    }

    // Dropdown de sítios
    const siteSelect = document.getElementById('siteFilterSelect');
    if (siteSelect) {
      const sites = DATA.sites || [];
      siteSelect.innerHTML = `<option value="all">Todos os sítios (${sites.length})</option>` +
        sites.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.shortName || s.name)} (${s.photoCount || 0})</option>`).join('');

      siteSelect.addEventListener('change', () => {
        state.gallery.site = siteSelect.value;
        state.gallery.limit = 48;
        renderGallery();
      });
    }

    // Busca
    const searchInput = document.getElementById('gallerySearch');
    if (searchInput) {
      let timer = null;
      searchInput.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          state.gallery.search = searchInput.value.trim();
          state.gallery.limit = 48;
          renderGallery();
        }, 140);
      });
    }

    // Checkbox GPS
    const gpsCheck = document.getElementById('gpsOnlyCheck');
    if (gpsCheck) {
      gpsCheck.addEventListener('change', () => {
        state.gallery.gpsOnly = gpsCheck.checked;
        state.gallery.limit = 48;
        renderGallery();
      });
    }

    // Limpar filtros
    document.getElementById('clearFiltersBtn')?.addEventListener('click', () => {
      applyGalleryFilter({ day: 'all', site: 'all', gpsOnly: false, search: '' });
    });

    renderGallery();
    renderVideosTable();
  }

  function switchGalleryTab(tab) {
    const isPhotos = tab === 'photos';
    const tabP = document.getElementById('tabPhotos');
    const tabV = document.getElementById('tabVideos');
    const panelP = document.getElementById('panelPhotos');
    const panelV = document.getElementById('panelVideos');

    if (tabP) { tabP.classList.toggle('active', isPhotos); tabP.setAttribute('aria-selected', String(isPhotos)); }
    if (tabV) { tabV.classList.toggle('active', !isPhotos); tabV.setAttribute('aria-selected', String(!isPhotos)); }
    if (panelP) panelP.hidden = !isPhotos;
    if (panelV) panelV.hidden = isPhotos;
  }

  function applyGalleryFilter(opts) {
    if (opts.day !== undefined) state.gallery.day = opts.day;
    if (opts.site !== undefined) state.gallery.site = opts.site;
    if (opts.gpsOnly !== undefined) state.gallery.gpsOnly = opts.gpsOnly;
    if (opts.search !== undefined) state.gallery.search = opts.search;
    state.gallery.limit = 48;
    syncFilterUI();
    renderGallery();
  }

  function syncFilterUI() {
    document.querySelectorAll('#dayChips .day-chip').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-day') === state.gallery.day);
    });
    const siteSelect = document.getElementById('siteFilterSelect');
    if (siteSelect) siteSelect.value = state.gallery.site;
    const searchInput = document.getElementById('gallerySearch');
    if (searchInput) searchInput.value = state.gallery.search;
    const gpsCheck = document.getElementById('gpsOnlyCheck');
    if (gpsCheck) gpsCheck.checked = state.gallery.gpsOnly;
  }

  function renderGallery() {
    const all = DATA.photos || [];
    const q = normalizeText(state.gallery.search);

    const filtered = all.filter(p => {
      if (state.gallery.day !== 'all' && p.date !== state.gallery.day) return false;
      if (state.gallery.site !== 'all' && p.siteId !== state.gallery.site) return false;
      if (state.gallery.gpsOnly && !p.hasOriginalGps) return false;
      if (q) {
        const site = sitesById.get(p.siteId);
        const hay = normalizeText([p.file, p.siteName, site?.city, site?.state, p.dateLabel, p.time].join(' '));
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    state.gallery.filtered = filtered;

    const hasFilters = state.gallery.day !== 'all' || state.gallery.site !== 'all' || state.gallery.gpsOnly || Boolean(state.gallery.search);
    setText('galleryCountText', `Exibindo ${formatInt(Math.min(state.gallery.limit, filtered.length))} de ${formatInt(filtered.length)} foto(s) filtrada(s) · Acervo total: ${formatInt(all.length)}`);
    const clearBtn = document.getElementById('clearFiltersBtn');
    if (clearBtn) clearBtn.hidden = !hasFilters;

    const grid = document.getElementById('photoGrid');
    const emptyEl = document.getElementById('galleryEmpty');
    const pagEl = document.getElementById('galleryPagination');

    if (!grid) return;

    if (!filtered.length) {
      grid.innerHTML = '';
      if (emptyEl) emptyEl.hidden = false;
      if (pagEl) pagEl.innerHTML = '';
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    const visible = filtered.slice(0, state.gallery.limit);

    grid.innerHTML = visible.map((p, idx) => {
      const gpsBadge = p.hasOriginalGps
        ? '<span class="gps-badge gps-badge-exif">GPS EXIF</span>'
        : '<span class="gps-badge gps-badge-inferred">Sítio inferido</span>';
      const hasCoords = typeof p.lat === 'number' && typeof p.lon === 'number';

      return `
        <article class="photo-card">
          <button type="button" class="photo-card-media js-open-lightbox" data-idx="${idx}" aria-label="Ampliar ${escapeHtml(p.siteName || p.file)}">
            <img src="${escapeHtml(p.thumbSrc || p.webSrc)}" alt="${escapeHtml(p.siteName || p.file)} — ${escapeHtml(p.dateLabel || '')}" loading="lazy" />
            ${gpsBadge}
          </button>
          <div class="photo-card-body">
            <div class="photo-card-site">${escapeHtml(p.siteName || 'Serra da Capivara')}</div>
            <div class="photo-card-meta">
              <span>${escapeHtml((p.dateLabel || '').slice(0, 5))} · ${escapeHtml((p.time || '').slice(0, 5))}</span>
              <span>${escapeHtml(p.orientation === 'portrait' ? 'Vertical' : 'Horizontal')}</span>
            </div>
            <div class="photo-card-actions">
              ${hasCoords
                ? `<button type="button" class="photo-map-btn js-goto-map" data-photo-id="${escapeHtml(p.id)}">📍 No mapa</button>`
                : '<span style="font-size:0.74rem;color:#8f7e73;">Sem coords</span>'
              }
              <button type="button" class="photo-zoom-btn js-open-lightbox" data-idx="${idx}">Ampliar</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('.js-open-lightbox').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-idx'));
        openLightbox(state.gallery.filtered, idx, btn);
      });
    });

    grid.querySelectorAll('.js-goto-map').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-photo-id');
        const photo = photosById.get(pid);
        if (photo) focusPhotoOnMap(photo);
      });
    });

    if (pagEl) {
      if (filtered.length > state.gallery.limit) {
        const remaining = filtered.length - state.gallery.limit;
        pagEl.innerHTML = `
          <button type="button" class="btn btn-primary" id="loadMorePhotosBtn">Carregar mais (+${Math.min(48, remaining)})</button>
          <button type="button" class="btn btn-outline-dark" id="showAllPhotosBtn">Mostrar todas (${formatInt(filtered.length)})</button>
        `;
        document.getElementById('loadMorePhotosBtn')?.addEventListener('click', () => {
          state.gallery.limit += 48;
          renderGallery();
        });
        document.getElementById('showAllPhotosBtn')?.addEventListener('click', () => {
          state.gallery.limit = filtered.length;
          renderGallery();
        });
      } else {
        pagEl.innerHTML = '';
      }
    }
  }

  function renderVideosTable() {
    const videos = DATA.videos || [];
    const totalMb = videos.reduce((acc, v) => acc + (Number(v.sizeMb) || 0), 0);
    const daysSet = new Set(videos.map(v => v.dateLabel || v.date));

    const summaryEl = document.getElementById('videosSummary');
    if (summaryEl) {
      summaryEl.innerHTML = `
        <span class="video-stat-pill">🎬 <strong>${videos.length}</strong> vídeos MP4</span>
        <span class="video-stat-pill">💾 <strong>${formatMb(totalMb)} MB</strong> no acervo bruto</span>
        <span class="video-stat-pill">📅 <strong>${daysSet.size}</strong> dias registrados</span>
      `;
    }

    const tbody = document.getElementById('videosTableBody');
    if (!tbody) return;

    tbody.innerHTML = videos.map((v, i) => {
      const hasCoords = typeof v.lat === 'number' && typeof v.lon === 'number';
      return `
        <tr>
          <td><strong>${i + 1}</strong></td>
          <td><code>${escapeHtml(v.file)}</code></td>
          <td>${escapeHtml(v.dateLabel || '')} <span class="compare-day-sub">${escapeHtml(v.time || '')}</span></td>
          <td>${escapeHtml(v.siteName || 'Não identificado')}</td>
          <td style="white-space:nowrap;">${formatMb(v.sizeMb)} MB</td>
          <td>
            ${hasCoords
              ? `<button type="button" class="photo-map-btn js-video-map" data-lat="${v.lat}" data-lon="${v.lon}" data-site-id="${escapeHtml(v.siteId || '')}">📍 Ver sítio</button>`
              : '<span style="color:#8f7e73;font-size:0.8rem;">—</span>'
            }
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('.js-video-map').forEach(btn => {
      btn.addEventListener('click', () => {
        const lat = Number(btn.getAttribute('data-lat'));
        const lon = Number(btn.getAttribute('data-lon'));
        const siteId = btn.getAttribute('data-site-id');
        focusCoordsOnMap(lat, lon, siteId);
      });
    });
  }

  /* ========================================================================
     8. Lightbox Modal Profissional
     ======================================================================== */
  function initLightbox() {
    const lb = document.getElementById('lightbox');
    if (!lb) return;

    document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
    document.getElementById('lightboxPrev')?.addEventListener('click', () => stepLightbox(-1));
    document.getElementById('lightboxNext')?.addEventListener('click', () => stepLightbox(1));

    lb.addEventListener('click', e => {
      if (e.target === lb || e.target.classList.contains('lightbox-stage')) {
        closeLightbox();
      }
    });

    document.getElementById('lightboxMapBtn')?.addEventListener('click', () => {
      const current = state.lightbox.list[state.lightbox.index];
      closeLightbox();
      if (current) focusPhotoOnMap(current);
    });

    document.addEventListener('keydown', e => {
      if (lb.hidden || !lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
    });
  }

  function openLightbox(list, index, triggerEl) {
    if (!Array.isArray(list) || !list.length) return;
    state.lightbox.list = list;
    state.lightbox.index = Math.max(0, Math.min(list.length - 1, index || 0));
    state.lightbox.lastFocus = triggerEl || document.activeElement;

    const lb = document.getElementById('lightbox');
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('open'));
    document.body.classList.add('modal-open');
    renderLightboxContent();
    document.getElementById('lightboxClose')?.focus();
  }

  function closeLightbox() {
    const lb = document.getElementById('lightbox');
    if (!lb || lb.hidden) return;
    lb.classList.remove('open');
    document.body.classList.remove('modal-open');
    setTimeout(() => { lb.hidden = true; }, 220);
    if (state.lightbox.lastFocus && typeof state.lightbox.lastFocus.focus === 'function') {
      state.lightbox.lastFocus.focus();
    }
  }

  function stepLightbox(delta) {
    const len = state.lightbox.list.length;
    if (len <= 1) return;
    state.lightbox.index = (state.lightbox.index + delta + len) % len;
    renderLightboxContent();
  }

  function renderLightboxContent() {
    const list = state.lightbox.list;
    const idx = state.lightbox.index;
    const photo = list[idx];
    if (!photo) return;

    const img = document.getElementById('lightboxImg');
    if (img) {
      img.src = photo.webSrc || photo.thumbSrc;
      img.alt = `${photo.siteName || photo.file} — ${photo.dateLabel || ''}`;
    }

    setText('lightboxCounter', `${idx + 1} / ${list.length}`);
    setText('lightboxTitle', photo.siteName || photo.file);

    const site = sitesById.get(photo.siteId);
    const caption = siteCaptions[photo.siteId] || (site && site.description) || '';
    setText('lightboxCaption', caption);

    const chips = [];
    if (photo.dateLabel || photo.time) chips.push(`${photo.dateLabel || ''} ${photo.time || ''}`.trim());
    if (typeof photo.lat === 'number' && typeof photo.lon === 'number') {
      chips.push(`${photo.hasOriginalGps ? 'GPS EXIF' : 'Sítio inferido'}: ${formatCoord(photo.lat, photo.lon)}`);
    }
    if (photo.altitudeM) chips.push(`Alt. ${photo.altitudeM} m`);
    if (photo.device) chips.push(photo.device);
    if (photo.file) chips.push(photo.file);

    const metaEl = document.getElementById('lightboxMeta');
    if (metaEl) {
      metaEl.innerHTML = chips.map(c => `<span class="lightbox-meta-chip">${escapeHtml(c)}</span>`).join('');
    }

    const gmapsBtn = document.getElementById('lightboxGmapsBtn');
    const mapBtn = document.getElementById('lightboxMapBtn');
    const hasCoords = typeof photo.lat === 'number' && typeof photo.lon === 'number';
    if (gmapsBtn) {
      gmapsBtn.hidden = !hasCoords;
      if (hasCoords) gmapsBtn.href = gmapsUrl(photo.lat, photo.lon);
    }
    if (mapBtn) mapBtn.hidden = !hasCoords;

    const showNav = list.length > 1;
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');
    if (prevBtn) prevBtn.style.display = showNav ? 'grid' : 'none';
    if (nextBtn) nextBtn.style.display = showNav ? 'grid' : 'none';
  }

  /* ========================================================================
     Inicialização
     ======================================================================== */
  function init() {
    initTopbar();
    hydrateHeroAndFooter();
    initMap();
    initChapters();
    hydrateIderlanSection();
    hydrateComparisonSection();
    initGallery();
    initLightbox();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
