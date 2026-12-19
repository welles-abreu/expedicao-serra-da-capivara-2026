/* ==========================================================================
   Expedição Serra da Capivara 2026 — Aplicação Interativa Principal (PT / EN)
   Sem dependências de build · Vanilla JS · Leaflet 1.9.4 (com fallback SVG)
   Zero cookies · Zero armazenamento no navegador · Idioma via query ?lang=en
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.EXPEDICAO_DATA || { meta: {}, stats: {}, byDate: [], sites: [], photos: [] };
  const ROUTES = window.EXPEDICAO_ROUTES || { cities: [], legs: [] };
  const NARRATIVE = window.EXPEDICAO_NARRATIVE || {};
  const ATTRACTIONS = window.EXPEDICAO_ATTRACTIONS || { pt: [], en: [] };
  const I18N = window.EXPEDICAO_I18N || { ui: {}, visualTips: {}, enContent: {} };

  const baseSitesById = new Map((DATA.sites || []).map(s => [s.id, s]));
  const photosById = new Map((DATA.photos || []).map(p => [p.id, p]));
  const photosByFile = new Map((DATA.photos || []).map(p => [p.file, p]));
  const baseSiteCaptions = NARRATIVE.siteCaptions || {};

  /* ========================================================================
     Strings de Interface Padrão (PT / EN) + Merge com window.EXPEDICAO_I18N
     ======================================================================== */
  const DEFAULT_UI = {
    pt: {
      pageTitle: 'Expedição Serra da Capivara 2026 — Mapa Georreferenciado & Relato Editorial',
      skipLink: 'Pular para o mapa interativo',
      brandSub: '· 2026',
      navMap: 'Mapa & História',
      navAttractions: 'Atrações',
      navIderlan: 'Iderlan & Zabelê',
      navCompare: 'Planejado × Executado',
      navGallery: 'Galeria ({n})',
      navContact: 'Dúvidas & Dicas',
      heroEyebrow: 'Expedição Fotográfica Georreferenciada · Maio de 2026',
      heroTitle: 'Expedição Serra da Capivara 2026',
      heroSubtitle: 'O “S” do Sertão — Brasília · Bahia · Piauí · Pernambuco · Piauí · Brasília',
      heroCtaTour: 'Iniciar Tour Guiado',
      heroCtaIderlan: 'Ler História do Iderlan',
      heroCardEyebrow: 'Ícone do Sertão · 07/05/2026',
      heroCardTitle: 'Boqueirão da Pedra Furada',
      heroCardSub: 'Parque Nacional Serra da Capivara · PI',
      kpiDistLabel: 'Rotas principais',
      kpiDistSub: 'Google Maps (trechos-chave)',
      kpiStatesLabel: 'DF · BA · PI · PE',
      kpiStatesSub: 'O “S” pelo Cerrado e Caatinga',
      kpiPhotosLabel: 'Acervo curado',
      kpiSitesLabel: 'Geocodificados',
      kpiSitesSub: 'Cânions, museus e parques',
      kpiDaysLabel: '01 a 10 de maio de 2026',
      kpiDaysSub: '3.607,1 km com loops OSRM',
      kpiDaysVal: '10 Dias',
      kpiPhotosGpsSub: '{gps} com GPS EXIF · {inf} inferidas',
      mapEyebrow: 'Cartografia Interativa · 9 Capítulos',
      mapTitle: 'Mapa Georreferenciado & Tour Guiado',
      mapSubtitle: 'Percorra os 10 dias da expedição sobre as rotas rodoviárias reais entre Brasília, Barreiras, Bom Jesus, Petrolina e a Serra da Capivara. Clique em qualquer capítulo, sítio ou ponto fotográfico para abrir os detalhes e ampliar a imagem.',
      tourStart: 'Iniciar Tour',
      tourPause: 'Pausar Tour',
      tourPrev: '‹ Anterior',
      tourNext: 'Próximo ›',
      tourChapterLabel: 'Capítulo',
      tourHint: 'Selecione qualquer capítulo para voar até o trecho correspondente no mapa.',
      layerPhotos: 'Fotos GPS',
      layerSites: 'Sítios',
      layerCities: 'Cidades',
      fitRoute: 'Ver Rota Completa',
      baseSat: 'Satélite',
      baseTopo: 'Relevo',
      baseOsm: 'Ruas',
      legendTitle: 'Fases da rota:',
      legendIda: 'Ida DF→PI',
      legendCanions: 'Cânions (4×4)',
      legendTravessia: 'Travessia PI→PE',
      legendCapivara: 'Capivara',
      legendParque: 'Circuito Iderlan',
      legendRetorno: 'Retorno PI→DF',
      attractionsEyebrow: 'Patrimônio Geológico, Cultural & Arqueológico · 10 Destaques',
      attractionsTitle: 'História das Atrações Visitadas',
      attractionsSubtitle: 'Conheça a origem, a importância histórica e o contexto cultural de cada cânion, oásis, cidade ribeirinha, museu e sítio arqueológico percorrido durante a expedição.',
      attrFilterAll: 'Todas',
      attrFilterSul: 'Sul do Piauí',
      attrFilterSaoFrancisco: 'Vale do São Francisco',
      attrFilterCapivara: 'Serra da Capivara & Museus',
      attrSeeMap: 'Ver no mapa',
      attrSeePhotos: 'Ver fotos',
      attrHighlightLabel: 'Destaque histórico',
      attrNoPhotoBadge: 'Parada sem foto GPS',
      attrNoPhotoSub: 'Registro de percurso no Vale do São Francisco (PE).',
      iderlanTimelineTitle: 'Linha do Tempo: Da Pré-História ao Museu Zabelê',
      iderlanPillarsTitle: 'Os 4 Pilares do Museu Zabelê',
      iderlanPhotosBtn: 'Ver fotos de 07/05/2026',
      iderlanMosaicTitle: 'Mosaico Fotográfico · 07/05/2026',
      compareEyebrow: 'Auditoria de Campo · 10 Dias',
      compareTitle: 'Roteiro Planejado × Expedição Executada',
      compareSubtitle: 'O mapa real da viagem revelou desvios memoráveis, antecipações logísticas e descobertas que nenhum roteiro prévio teria previsto.',
      compareDeviationsTitle: 'Principais Desvios & Achados',
      compareTableTitle: 'Comparativo Dia a Dia',
      colDay: 'Dia / Data',
      colPlanned: 'Roteiro Planejado',
      colExecuted: 'Expedição Executada',
      colStatus: 'Status',
      colSource: 'Fonte',
      lblPlanned: 'Planejado',
      lblExecuted: 'Executado',
      lblEvidence: 'Evidência',
      galleryEyebrow: 'Acervo Digital Georreferenciado · 25,72 MiB',
      galleryTitle: 'Galeria de Fotos',
      gallerySubtitle: 'Explore as 145 fotografias otimizadas para a web (138 com GPS original e 7 com sítio inferido/referência), com coordenadas e atalho direto para o mapa interativo. Acervo revisado para privacidade e livre para todas as idades — registros arqueológicos e funerários de museu aparecem em contexto estritamente científico e educativo.',
      filterAllDays: 'Todos',
      filterSiteLabel: 'Filtrar por sítio',
      filterSiteAll: 'Todos os sítios',
      filterGpsOnly: 'Somente GPS original',
      filterSearchPlaceholder: 'Buscar por arquivo, sítio, cidade ou horário...',
      filterClear: 'Limpar filtros',
      galleryCount: 'Exibindo {shown} de {filtered} foto(s) filtrada(s) · Acervo total: {total}',
      galleryLoadMore: 'Carregar mais (+{n})',
      galleryShowAll: 'Mostrar todas ({n})',
      galleryEmpty: 'Nenhuma foto encontrada com os filtros atuais. Tente limpar a busca ou escolher outro dia.',
      btnOnMap: '📍 No mapa',
      btnEnlarge: 'Ampliar',
      badgeGps: 'GPS EXIF',
      badgeInferred: 'Sítio inferido',
      openGmaps: 'Abrir no Google Maps ↗',
      lbClose: 'Fechar visualização',
      lbPrev: 'Foto anterior',
      lbNext: 'Próxima foto',
      footerTagline: 'Registro editorial e cartográfico independente da viagem realizada entre 1 e 10 de maio de 2026, unindo o Cerrado do Planalto Central, os cânions do sul do Piauí, o Vale do São Francisco e o Parque Nacional Serra da Capivara.',
      footerNavTitle: 'Navegação',
      footerContactTitle: 'Dúvidas ou dicas sobre o roteiro?',
      footerContactText: 'Planejando visitar os cânions do sul do Piauí, o Vale do São Francisco ou a Serra da Capivara? Envie dúvidas, sugestões ou dicas de trilha pelo LinkedIn.',
      footerContactBtn: 'Falar com Welles Abreu no LinkedIn ↗',
      footerLgpdTitle: 'Aviso de Privacidade & LGPD (Lei nº 13.709/2018)',
      footerLgpdP1: 'Zero cookies, zero armazenamento local ou de sessão no navegador e zero rastreadores ou ferramentas de análise de audiência. Dados pessoais privados — como telefones, e-mails pessoais e modelo do aparelho fotográfico — foram intencionalmente omitidos desta publicação.',
      footerLgpdP2: '<strong>Recursos externos:</strong> Leaflet (unpkg), Esri, OpenTopoMap, OpenStreetMap e Google Fonts recebem apenas o endereço IP técnico necessário à entrega dos mapas e da tipografia.',
      footerLgpdP3: '<strong>Acervo e adequação:</strong> os arquivos <code>.jpg</code> publicados não carregam metadados EXIF binários. Todas as 145 fotos passaram por revisão visual de privacidade e adequação livre para todas as idades; peças arqueológicas e funerárias de museu aparecem em contexto estritamente científico e educativo.',
      footerLgpdCtrl: '<strong>Controlador / Canal do Titular (Art. 18 da LGPD):</strong> Welles Matias de Abreu — <a href="https://www.linkedin.com/in/welles-abreu" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>.',
      footerCopy: '© 2026 Expedição Serra da Capivara · Acervo Fotográfico & Cartografia Digital',
      footerStack: 'Construído em HTML, CSS & JS puro · Leaflet 1.9.4',
      tipHint: 'Passe o mouse ou toque em ⓘ · Esc fecha'
    },
    en: {
      pageTitle: 'Serra da Capivara Expedition 2026 — Georeferenced Map & Editorial Story',
      skipLink: 'Skip to interactive map',
      brandSub: '· 2026',
      navMap: 'Map & Story',
      navAttractions: 'Attractions',
      navIderlan: 'Iderlan & Zabelê',
      navCompare: 'Planned × Executed',
      navGallery: 'Gallery ({n})',
      navContact: 'Questions & Tips',
      heroEyebrow: 'Georeferenced Photo Expedition · May 2026',
      heroTitle: 'Serra da Capivara Expedition 2026',
      heroSubtitle: 'The “S” through Brazil’s Sertão — Brasília · Bahia · Piauí · Pernambuco · Piauí · Brasília',
      heroCtaTour: 'Start Guided Tour',
      heroCtaIderlan: 'Read Iderlan’s Story',
      heroCardEyebrow: 'Icon of the Sertão · May 7, 2026',
      heroCardTitle: 'Boqueirão da Pedra Furada',
      heroCardSub: 'Serra da Capivara National Park · PI',
      kpiDistLabel: 'Main routes',
      kpiDistSub: 'Google Maps (key legs)',
      kpiStatesLabel: 'DF · BA · PI · PE',
      kpiStatesSub: 'The “S” across Cerrado & Caatinga',
      kpiPhotosLabel: 'Curated archive',
      kpiSitesLabel: 'Geocoded',
      kpiSitesSub: 'Canyons, museums & parks',
      kpiDaysLabel: 'May 1 to 10, 2026',
      kpiDaysSub: '3,607.1 km with OSRM loops',
      kpiDaysVal: '10 Days',
      kpiPhotosGpsSub: '{gps} with EXIF GPS · {inf} inferred',
      mapEyebrow: 'Interactive Cartography · 9 Chapters',
      mapTitle: 'Georeferenced Map & Guided Tour',
      mapSubtitle: 'Follow the 10-day expedition along real highway routes linking Brasília, Barreiras, Bom Jesus, Petrolina, and Serra da Capivara. Click any chapter, site, or photo marker to view details and enlarge the image.',
      tourStart: 'Start Tour',
      tourPause: 'Pause Tour',
      tourPrev: '‹ Previous',
      tourNext: 'Next ›',
      tourChapterLabel: 'Chapter',
      tourHint: 'Select any chapter to fly smoothly to its route segment on the map.',
      layerPhotos: 'GPS Photos',
      layerSites: 'Sites',
      layerCities: 'Cities',
      fitRoute: 'Fit Full Route',
      baseSat: 'Satellite',
      baseTopo: 'Terrain',
      baseOsm: 'Streets',
      legendTitle: 'Route phases:',
      legendIda: 'Outbound DF→PI',
      legendCanions: 'Canyons (4×4)',
      legendTravessia: 'Crossing PI→PE',
      legendCapivara: 'Capivara',
      legendParque: 'Iderlan Circuit',
      legendRetorno: 'Return PI→DF',
      attractionsEyebrow: 'Geological, Cultural & Archaeological Heritage · 10 Highlights',
      attractionsTitle: 'History of Visited Attractions',
      attractionsSubtitle: 'Discover the origin, historical significance, and cultural context of every canyon, oasis, riverside city, museum, and archaeological site visited during the expedition.',
      attrFilterAll: 'All',
      attrFilterSul: 'Southern Piauí',
      attrFilterSaoFrancisco: 'São Francisco Valley',
      attrFilterCapivara: 'Serra da Capivara & Museums',
      attrSeeMap: 'View on map',
      attrSeePhotos: 'View photos',
      attrHighlightLabel: 'Historical highlight',
      attrNoPhotoBadge: 'Stop without GPS photo',
      attrNoPhotoSub: 'Route stop in the São Francisco River Valley (PE).',
      iderlanTimelineTitle: 'Timeline: From Prehistory to the Zabelê Museum',
      iderlanPillarsTitle: 'The 4 Pillars of the Zabelê Museum',
      iderlanPhotosBtn: 'See May 7, 2026 photos',
      iderlanMosaicTitle: 'Photo Mosaic · May 7, 2026',
      compareEyebrow: 'Field Audit · 10 Days',
      compareTitle: 'Planned Itinerary × Executed Expedition',
      compareSubtitle: 'The real map of the trip revealed memorable detours, logistical shortcuts, and discoveries no prior plan could have predicted.',
      compareDeviationsTitle: 'Key Deviations & Findings',
      compareTableTitle: 'Day-by-Day Comparison',
      colDay: 'Day / Date',
      colPlanned: 'Planned Itinerary',
      colExecuted: 'Executed Expedition',
      colStatus: 'Status',
      colSource: 'Source',
      lblPlanned: 'Planned',
      lblExecuted: 'Executed',
      lblEvidence: 'Evidence',
      galleryEyebrow: 'Georeferenced Digital Archive · 25.72 MiB',
      galleryTitle: 'Photo Gallery',
      gallerySubtitle: 'Browse all 145 web-optimized photographs (138 with original EXIF GPS and 7 with inferred/reference site), with coordinates and direct shortcuts to the interactive map. Privacy-reviewed and suitable for all ages — archaeological and funerary museum records appear strictly in scientific and educational context.',
      filterAllDays: 'All',
      filterSiteLabel: 'Filter by site',
      filterSiteAll: 'All sites',
      filterGpsOnly: 'Original GPS only',
      filterSearchPlaceholder: 'Search by file, site, city, or time...',
      filterClear: 'Clear filters',
      galleryCount: 'Showing {shown} of {filtered} filtered photo(s) · Total archive: {total}',
      galleryLoadMore: 'Load more (+{n})',
      galleryShowAll: 'Show all ({n})',
      galleryEmpty: 'No photos found matching the current filters. Try clearing your search or picking another day.',
      btnOnMap: '📍 On map',
      btnEnlarge: 'Enlarge',
      badgeGps: 'EXIF GPS',
      badgeInferred: 'Inferred site',
      openGmaps: 'Open in Google Maps ↗',
      lbClose: 'Close viewer',
      lbPrev: 'Previous photo',
      lbNext: 'Next photo',
      footerTagline: 'Independent editorial and cartographic record of the journey taken from May 1 to 10, 2026, linking the Central Plateau Cerrado, southern Piauí canyons, the São Francisco Valley, and Serra da Capivara National Park.',
      footerNavTitle: 'Navigation',
      footerContactTitle: 'Questions or tips about the route?',
      footerContactText: 'Planning to visit the canyons of southern Piauí, the São Francisco Valley, or Serra da Capivara? Send questions, suggestions, or trail tips on LinkedIn.',
      footerContactBtn: 'Message Welles Abreu on LinkedIn ↗',
      footerLgpdTitle: 'Privacy Notice & LGPD (Brazilian Law No. 13,709/2018)',
      footerLgpdP1: 'Zero cookies, zero browser local or session storage, and zero trackers or analytics tools. Private personal details — such as phone numbers, personal emails, and camera model — were intentionally omitted from this publication.',
      footerLgpdP2: '<strong>External resources:</strong> Leaflet (unpkg), Esri, OpenTopoMap, OpenStreetMap, and Google Fonts receive only the technical IP address needed to deliver maps and typography.',
      footerLgpdP3: '<strong>Archive & suitability:</strong> published <code>.jpg</code> files contain no binary EXIF metadata. All 145 photos underwent visual privacy and all-ages review; archaeological and funerary museum pieces appear strictly in scientific and educational context.',
      footerLgpdCtrl: '<strong>Controller / Data Subject Channel (LGPD Art. 18):</strong> Welles Matias de Abreu — <a href="https://www.linkedin.com/in/welles-abreu" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>.',
      footerCopy: '© 2026 Serra da Capivara Expedition · Photo Archive & Digital Cartography',
      footerStack: 'Built in pure HTML, CSS & JS · Leaflet 1.9.4',
      tipHint: 'Hover or tap ⓘ · Esc closes'
    }
  };

  /* ========================================================================
     Estado da Aplicação
     ======================================================================== */
  const initialLang = (new URLSearchParams(window.location.search).get('lang') === 'en') ? 'en' : 'pt';

  const state = {
    lang: initialLang,
    activeChapterIdx: 0,
    activeAttractionRegion: 'all',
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
    },
    tooltip: {
      pinnedKey: null,
      activeTrigger: null
    }
  };

  /* ========================================================================
     Utilitários & Helpers de Idioma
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

  const PREFER_LOCAL_UI_KEYS = new Set([
    'navContact',
    'footerContactTitle',
    'footerContactText',
    'footerContactBtn',
    'footerLgpdTitle',
    'footerLgpdP1',
    'footerLgpdP2',
    'footerLgpdP3',
    'footerLgpdCtrl',
    'galleryEyebrow',
    'gallerySubtitle',
    'kpiPhotosLabel',
    'filterSiteAll'
  ]);

  function ui(key, vars) {
    const ext = (I18N.ui && I18N.ui[state.lang]) || {};
    const def = DEFAULT_UI[state.lang] || DEFAULT_UI.pt;
    let text = (!PREFER_LOCAL_UI_KEYS.has(key) && ext[key] !== undefined && ext[key] !== null && ext[key] !== '') ? ext[key] : def[key];
    if (text === undefined || text === null) text = DEFAULT_UI.pt[key] || '';
    text = String(text);
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach(k => {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
      });
    }
    return text;
  }

  function getLocaleTag() {
    return state.lang === 'en' ? 'en-US' : 'pt-BR';
  }

  function formatInt(num) {
    const n = Number(num);
    if (!Number.isFinite(n)) return String(num || '');
    return n.toLocaleString(getLocaleTag());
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

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setAttr(id, attr, val) {
    const el = document.getElementById(id);
    if (el) el.setAttribute(attr, val);
  }

  function lookupOverride(collection, id) {
    if (!collection || !id) return null;
    if (Array.isArray(collection)) {
      return collection.find(item => item && (item.id === id || item.name === id)) || null;
    }
    if (typeof collection === 'object') {
      if (collection[id]) return collection[id];
      const norm = normalizeText(id);
      if (collection[norm]) return collection[norm];
      const foundKey = Object.keys(collection).find(k => normalizeText(k) === norm);
      if (foundKey) return collection[foundKey];
    }
    return null;
  }

  function getSiteInfo(siteId) {
    const base = baseSitesById.get(siteId) || {};
    if (state.lang === 'en' && I18N.enContent) {
      const ov = lookupOverride(I18N.enContent.sites, siteId);
      if (ov && typeof ov === 'object') {
        return { ...base, ...ov };
      }
      if (typeof ov === 'string') {
        return { ...base, name: ov };
      }
    }
    return base;
  }

  function getSiteDisplayName(photo) {
    if (!photo) return '';
    const site = getSiteInfo(photo.siteId);
    return site.name || photo.siteName || photo.file || '';
  }

  function getSiteCaption(siteId) {
    if (state.lang === 'en' && I18N.enContent) {
      const capMap = I18N.enContent.siteCaptions;
      if (capMap && capMap[siteId]) return capMap[siteId];
      const ov = lookupOverride(I18N.enContent.sites, siteId);
      if (ov && typeof ov === 'object') {
        if (ov.caption) return ov.caption;
        if (ov.description) return ov.description;
      }
    }
    const base = baseSitesById.get(siteId);
    return baseSiteCaptions[siteId] || (base && base.description) || '';
  }

  function getCityInfo(city) {
    if (!city) return {};
    if (state.lang === 'en' && I18N.enContent) {
      const ov = lookupOverride(I18N.enContent.cities, city.id || city.name);
      if (ov && typeof ov === 'object') {
        return { ...city, ...ov };
      }
    }
    return city;
  }

  function getLegInfo(leg) {
    if (!leg) return {};
    if (state.lang === 'en' && I18N.enContent) {
      const ov = lookupOverride(I18N.enContent.legs, leg.id);
      if (ov && typeof ov === 'object') {
        return { ...leg, ...ov };
      }
    }
    return leg;
  }

  function getNarrativeContent() {
    if (state.lang === 'en' && I18N.enContent) {
      const en = I18N.enContent;
      return {
        meta: en.meta || NARRATIVE.meta || {},
        chapters: Array.isArray(en.chapters) && en.chapters.length ? en.chapters : (NARRATIVE.chapters || []),
        plannedVsExecuted: en.plannedVsExecuted || NARRATIVE.plannedVsExecuted || {},
        iderlanStory: en.iderlanStory || NARRATIVE.iderlanStory || {}
      };
    }
    return {
      meta: NARRATIVE.meta || {},
      chapters: NARRATIVE.chapters || [],
      plannedVsExecuted: NARRATIVE.plannedVsExecuted || {},
      iderlanStory: NARRATIVE.iderlanStory || {}
    };
  }

  function getAttractionsList() {
    const list = ATTRACTIONS[state.lang];
    if (Array.isArray(list) && list.length) return list;
    return Array.isArray(ATTRACTIONS.pt) ? ATTRACTIONS.pt : [];
  }

  const LOCAL_VISUAL_TIP_OVERRIDES = {
    pt: {
      'hero-kpis': {
        title: 'Indicadores da Expedição',
        text: 'Resumo auditado: 3.128 km nos trechos principais do Google Maps (3.607,1 km com circuitos locais OSRM), 4 estados (DF · BA · PI · PE), 145 fotos (138 GPS original + 7 inferidas/referência), 12 sítios e 10 dias.'
      },
      'leaflet-map': {
        title: 'Mapa Interativo (Leaflet)',
        text: 'Alterne camadas (145 fotos, 12 sítios e 9 cidades), mude o mapa-base (Satélite, Relevo ou Ruas) e clique nos marcadores para ver detalhes e abrir no Google Maps.'
      },
      'photo-gallery': {
        title: 'Galeria Filtrável (145 Fotos · 25,72 MiB)',
        text: 'Filtre por data, sítio, texto ou somente GPS original. As miniaturas são carregadas sob demanda (thumb/) e abrem em Lightbox com atalho direto para o mapa.'
      }
    },
    en: {
      'hero-kpis': {
        title: 'Expedition Metrics',
        text: 'Audited summary: 3,128 km on main Google Maps legs (3,607.1 km with OSRM local loops), 4 states (DF · BA · PI · PE), 145 photos (138 original GPS + 7 inferred/reference), 12 sites, and 10 days.'
      },
      'leaflet-map': {
        title: 'Interactive Map (Leaflet)',
        text: 'Toggle layers (145 photos, 12 sites, and 9 cities), switch basemaps (Satellite, Topo, or Streets), and click any marker for context and a direct Google Maps link.'
      },
      'photo-gallery': {
        title: 'Filterable Gallery (145 Photos · 25.72 MiB)',
        text: 'Filter by date, site, keyword, or original GPS only. Thumbnails load lazily (thumb/) and open in a Lightbox with a direct shortcut back to the map.'
      }
    }
  };

  function getVisualTip(key) {
    const localLang = LOCAL_VISUAL_TIP_OVERRIDES[state.lang] || {};
    if (localLang[key]) return localLang[key];
    const langTips = (I18N.visualTips && I18N.visualTips[state.lang]) || {};
    const ptTips = (I18N.visualTips && I18N.visualTips.pt) || {};
    return langTips[key] || ptTips[key] || null;
  }

  function statusClass(statusType, statusText) {
    const key = normalizeText(`${statusType || ''} ${statusText || ''}`);
    if (key.includes('destaque') || key.includes('high') || key.includes('climax') || key.includes('especial')) return 'status-highlight';
    if (key.includes('desvio') || key.includes('deviat') || key.includes('achado') || key.includes('detour') || key.includes('find')) return 'status-deviation';
    if (key.includes('antec') || key.includes('early') || key.includes('info') || key.includes('adapt') || key.includes('ahead')) return 'status-early';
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

  function formatGalleryCount(shown, filtered, total) {
    const tpl = ui('galleryCount');
    if (tpl && tpl.includes('{')) {
      return tpl
        .replace(/\{shown\}/g, formatInt(shown))
        .replace(/\{filtered\}/g, formatInt(filtered))
        .replace(/\{all\}/g, formatInt(total))
        .replace(/\{total\}/g, tpl.includes('{all}') ? formatInt(filtered) : formatInt(total));
    }
    if (state.lang === 'en') {
      return `Showing ${formatInt(shown)} of ${formatInt(filtered)} filtered photo(s) · Total archive: ${formatInt(total)}`;
    }
    return `Exibindo ${formatInt(shown)} de ${formatInt(filtered)} foto(s) filtrada(s) · Acervo total: ${formatInt(total)}`;
  }

  function formatArrowLabel(text, arrow, side) {
    const s = String(text || '');
    if (s.includes(arrow)) return s;
    return side === 'left' ? `${arrow} ${s}` : `${s} ${arrow}`;
  }

  function formatLayerLabel(key, count) {
    const raw = ui(key, { n: formatInt(count) });
    if (raw.includes('(')) return raw;
    return `${raw} (${formatInt(count)})`;
  }

  /* ========================================================================
     1. Topbar, Seletor de Idioma PT/EN & Navegação Mobile
     ======================================================================== */
  function initTopbar() {
    const topbar = document.getElementById('topbar');
    const toggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');

    function onScroll() {
      if (topbar) topbar.classList.toggle('scrolled', window.scrollY > 36);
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

    document.querySelectorAll('#langSwitch .lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang') === 'en' ? 'en' : 'pt';
        if (lang !== state.lang) {
          setLanguage(lang);
        }
      });
    });
  }

  function setLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'pt';

    // Atualiza URL preservando hash e outros parâmetros (zero cookies / storage)
    try {
      const url = new URL(window.location.href);
      if (state.lang === 'en') {
        url.searchParams.set('lang', 'en');
      } else {
        url.searchParams.delete('lang');
      }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (_) {
      // Ambientes sem URL API modificável mantêm troca em memória
    }

    hideTooltip(true);
    applyLanguage();
  }

  function applyLanguage() {
    const isEn = state.lang === 'en';
    document.documentElement.lang = isEn ? 'en' : 'pt-BR';
    document.title = ui('pageTitle');

    // Estado visual do switch PT | EN
    document.querySelectorAll('#langSwitch .lang-btn').forEach(btn => {
      const active = btn.getAttribute('data-lang') === state.lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    // Topbar & Skip link
    const stats = DATA.stats || {};
    const totalPhotos = stats.totalPhotos ?? (DATA.photos || []).length;
    setText('skipLink', ui('skipLink'));
    setText('brandSub', '· 2026');
    setText('navMapLink', ui('navMap'));
    setText('navAttractionsLink', ui('navAttractions'));
    setText('navIderlanLink', ui('navIderlan'));
    setText('navCompareLink', ui('navCompare'));
    const navGalleryText = ui('navGallery', { n: formatInt(totalPhotos) });
    setText('navGalleryLink', navGalleryText.includes('(') ? navGalleryText : `${navGalleryText} (${formatInt(totalPhotos)})`);
    const navContactLabel = ui('navContact') || (isEn ? 'Questions & Tips' : 'Dúvidas & Dicas');
    setText('navContactText', navContactLabel);
    setAttr('navContactLink', 'aria-label', isEn ? 'Questions and tips about the route on LinkedIn' : 'Dúvidas e dicas sobre o roteiro no LinkedIn');
    setAttr('navLinks', 'aria-label', isEn ? 'Main navigation' : 'Navegação principal');
    setAttr('langSwitch', 'aria-label', isEn ? 'Select language' : 'Selecionar idioma');
    setAttr('navToggle', 'aria-label', isEn ? 'Open menu' : 'Abrir menu');

    // Hero & Footer
    hydrateHeroAndFooter();

    // Seção Mapa & Tour
    const gpsPhotosCount = stats.photosWithOriginalGps ?? (DATA.photos || []).filter(p => p.hasOriginalGps).length;
    const totalSitesCount = stats.totalSites ?? (DATA.sites || []).length;
    const totalCitiesCount = (ROUTES.cities || []).length;

    setText('mapEyebrow', ui('mapEyebrow'));
    setText('map-section-title', ui('mapTitle'));
    setText('mapSubtitle', ui('mapSubtitle'));
    setText('tourPanelLabel', isEn ? 'Guided Tour' : 'Tour Guiado');
    setText('tourPrevBtn', formatArrowLabel(ui('tourPrev'), '‹', 'left'));
    setText('tourNextBtn', formatArrowLabel(ui('tourNext'), '›', 'right'));
    setText('tourHint', ui('tourHint'));
    setText('layerPhotosLabel', formatLayerLabel('layerPhotos', gpsPhotosCount));
    setText('layerSitesLabel', formatLayerLabel('layerSites', totalSitesCount));
    setText('layerCitiesLabel', formatLayerLabel('layerCities', totalCitiesCount));
    setText('fitRouteBtn', ui('fitRoute'));
    setText('baseSatBtn', ui('baseSat'));
    setText('baseTopoBtn', ui('baseTopo'));
    setText('baseOsmBtn', ui('baseOsm'));
    setText('legendTitle', ui('legendTitle'));
    setText('legendIda', ui('legendIda'));
    setText('legendCanions', ui('legendCanions'));
    setText('legendTravessia', ui('legendTravessia'));
    setText('legendCapivara', ui('legendCapivara'));
    setText('legendParque', ui('legendParque'));
    setText('legendRetorno', ui('legendRetorno'));
    updateTourPlayUI();

    // Re-renderiza camadas do mapa (popups/tooltips) ou fallback SVG
    rebuildMapLayers();

    // Capítulos & capítulo ativo
    renderChaptersList();
    selectChapter(state.activeChapterIdx, false);

    // Nova seção Atrações
    renderAttractionsSection();

    // Reportagem Iderlan & Museu Zabelê
    renderIderlanSection();

    // Planejado × Executado
    renderComparisonSection();

    // Galeria
    renderGalleryControls();
    renderGallery();

    // Lightbox strings + re-render se aberto
    setAttr('lightboxClose', 'aria-label', ui('lbClose'));
    setAttr('lightboxPrev', 'aria-label', ui('lbPrev'));
    setAttr('lightboxNext', 'aria-label', ui('lbNext'));
    setText('lightboxMapBtn', isEn ? 'View on map' : 'Ver no mapa');
    setText('lightboxGmapsBtn', formatArrowLabel(ui('openGmaps'), '↗', 'right'));
    const lb = document.getElementById('lightbox');
    if (lb && !lb.hidden) {
      renderLightboxContent();
    }

    // Atualiza aria-labels dos badges de tooltip
    refreshTooltipBadgesAria();
  }

  /* ========================================================================
     2. Hero & Rodapé
     ======================================================================== */
  function hydrateHeroAndFooter() {
    const isEn = state.lang === 'en';
    const stats = DATA.stats || {};
    const totalPhotos = stats.totalPhotos ?? (DATA.photos || []).length;
    const gpsPhotos = stats.photosWithOriginalGps ?? (DATA.photos || []).filter(p => p.hasOriginalGps).length;
    const inferredPhotos = stats.photosWithInferredSite ?? Math.max(0, totalPhotos - gpsPhotos);
    const totalSites = stats.totalSites ?? (DATA.sites || []).length;
    const totalDays = stats.totalDays ?? 10;
    const totalStates = stats.totalStates ?? 4;
    const mainKm = stats.roadDistanceKmMain ?? 3128;

    setText('heroEyebrow', ui('heroEyebrow'));
    setText('hero-title', ui('heroTitle'));
    setText('heroSubtitle', ui('heroSubtitle'));
    setText('heroCtaTour', ui('heroCtaTour'));
    setText('heroCtaIderlan', ui('heroCtaIderlan'));
    setText('heroCardEyebrow', ui('heroCardEyebrow'));
    setText('heroCardTitle', ui('heroCardTitle'));
    setText('heroCardSub', ui('heroCardSub'));
    setText('heroPeriod', isEn ? 'May 1 to 10, 2026' : '01 a 10 de maio de 2026');
    setText('heroMetaGps', isEn ? 'EXIF GPS & Real Routes' : 'EXIF GPS & Rotas Reais');
    setText('heroMetaPark', isEn ? 'Serra da Capivara National Park' : 'PARNA Serra da Capivara');

    setText('kpiDistance', `${formatInt(mainKm)} km`);
    setText('kpiDistLabel', ui('kpiDistLabel'));
    setText('kpiDistSub', ui('kpiDistSub'));
    setText('kpiStates', isEn ? `${totalStates} States` : `${totalStates} Estados`);
    setText('kpiStatesLabel', ui('kpiStatesLabel'));
    setText('kpiStatesSub', ui('kpiStatesSub'));
    setText('kpiPhotos', isEn ? `${formatInt(totalPhotos)} Photos` : `${formatInt(totalPhotos)} Fotos`);
    setText('kpiPhotosLabel', ui('kpiPhotosLabel'));
    const gpsSub = ui('kpiPhotosGpsSub', { gps: formatInt(gpsPhotos), inf: formatInt(inferredPhotos) });
    setText('kpiPhotosSub', gpsSub.includes('{')
      ? (isEn ? `${formatInt(gpsPhotos)} with EXIF GPS · ${formatInt(inferredPhotos)} inferred` : `${formatInt(gpsPhotos)} com GPS EXIF · ${formatInt(inferredPhotos)} inferidas`)
      : gpsSub);
    setText('kpiSites', isEn ? `${formatInt(totalSites)} Sites` : `${formatInt(totalSites)} Sítios`);
    setText('kpiSitesLabel', ui('kpiSitesLabel'));
    setText('kpiSitesSub', ui('kpiSitesSub'));
    setText('kpiDays', ui('kpiDaysVal') || (isEn ? `${totalDays} Days` : `${totalDays} Dias`));
    setText('kpiDaysLabel', ui('kpiDaysLabel'));
    setText('kpiDaysSub', ui('kpiDaysSub'));

    setText('toggleGpsCount', formatInt(gpsPhotos));
    setText('toggleSitesCount', formatInt(totalSites));
    setText('toggleCitiesCount', formatInt((ROUTES.cities || []).length));

    // Rodapé & LGPD
    setText('footerBrandTitle', isEn ? 'Serra da Capivara Expedition 2026' : 'Expedição Serra da Capivara 2026');
    setText('footerTagline', ui('footerTagline'));
    const sourceText = isEn
      ? 'Source: photo EXIF GPS + Google Maps (travel plans, geocoding, and routes) + OSRM.'
      : (DATA.meta && DATA.meta.source ? `Fonte: ${DATA.meta.source}` : 'Fonte: EXIF GPS das fotografias + Google Maps (Planos de viagem, geocodificação e rotas) + OSRM.');
    setText('footerSource', sourceText);

    setText('footerNavTitle', ui('footerNavTitle'));
    setText('footerNavMap', ui('navMap'));
    setText('footerNavAttractions', ui('navAttractions'));
    setText('footerNavIderlan', ui('navIderlan'));
    setText('footerNavCompare', ui('navCompare'));
    setText('footerNavGallery', isEn ? `Gallery (${formatInt(totalPhotos)} photos)` : `Galeria (${formatInt(totalPhotos)} fotos)`);

    setText('footerContactTitle', ui('footerContactTitle') || (isEn ? 'Questions or tips about the route?' : 'Dúvidas ou dicas sobre o roteiro?'));
    setText('footerContactText', ui('footerContactText') || (isEn
      ? 'Planning to visit the canyons of southern Piauí, the São Francisco Valley, or Serra da Capivara? Send questions, suggestions, or trail tips on LinkedIn.'
      : 'Planejando visitar os cânions do sul do Piauí, o Vale do São Francisco ou a Serra da Capivara? Envie dúvidas, sugestões ou dicas de trilha pelo LinkedIn.'));
    setText('footerContactBtnText', formatArrowLabel(ui('footerContactBtn') || (isEn ? 'Message Welles Abreu on LinkedIn ↗' : 'Falar com Welles Abreu no LinkedIn ↗'), '↗', 'right'));

    setText('footerLgpdTitle', ui('footerLgpdTitle'));
    const setRichOrText = (id, val) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (/<(strong|code|a)\b/i.test(String(val || ''))) {
        el.innerHTML = val;
      } else {
        el.textContent = val;
      }
    };
    setRichOrText('footerLgpdP1', ui('footerLgpdP1'));
    setRichOrText('footerLgpdP2', ui('footerLgpdP2'));
    setRichOrText('footerLgpdP3', ui('footerLgpdP3'));
    setRichOrText('footerLgpdCtrl', ui('footerLgpdCtrl'));
    setText('footerCopy', ui('footerCopy'));
    setText('footerStack', ui('footerStack'));
  }

  function bindStaticEvents() {
    const startTourBtn = document.getElementById('heroStartTourBtn');
    if (startTourBtn) {
      startTourBtn.addEventListener('click', () => {
        document.getElementById('mapa-historia')?.scrollIntoView({ behavior: 'smooth' });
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

    // Filtros de região das atrações
    document.querySelectorAll('#attractionsFilters .day-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeAttractionRegion = btn.getAttribute('data-region') || 'all';
        renderAttractionsSection();
      });
    });

    // Botões estáticos da seção Iderlan
    const seeDay07Btn = document.getElementById('iderlanPhotosBtn');
    if (seeDay07Btn) {
      seeDay07Btn.addEventListener('click', e => {
        e.preventDefault();
        applyGalleryFilter({ day: '2026-05-07', site: 'all', gpsOnly: false, search: '' });
        document.getElementById('galeria')?.scrollIntoView({ behavior: 'smooth' });
      });
    }

    const featuredCard = document.getElementById('iderlanFeaturedCard');
    if (featuredCard) {
      featuredCard.addEventListener('click', () => {
        const pedra = resolvePhotoFromRef('20260507_104733.jpg');
        if (pedra) openLightbox([pedra], 0, featuredCard);
      });
    }

    // Controles da galeria (ligados uma única vez)
    const siteSelect = document.getElementById('siteFilterSelect');
    if (siteSelect) {
      siteSelect.addEventListener('change', () => {
        state.gallery.site = siteSelect.value;
        state.gallery.limit = 48;
        renderGallery();
      });
    }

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

    const gpsCheck = document.getElementById('gpsOnlyCheck');
    if (gpsCheck) {
      gpsCheck.addEventListener('change', () => {
        state.gallery.gpsOnly = gpsCheck.checked;
        state.gallery.limit = 48;
        renderGallery();
      });
    }

    document.getElementById('clearFiltersBtn')?.addEventListener('click', () => {
      applyGalleryFilter({ day: 'all', site: 'all', gpsOnly: false, search: '' });
    });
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

  function rebuildMapLayers() {
    const container = document.getElementById('map');
    if (!container) return;

    if (!state.map) {
      if (typeof window.L === 'undefined') {
        renderMapFallback(container);
      }
      return;
    }

    state.layers.routes.clearLayers();
    state.layers.gps.clearLayers();
    state.layers.sites.clearLayers();
    state.layers.cities.clearLayers();
    state.legPolylines.clear();
    state.photoMarkersById.clear();
    state.siteMarkersById.clear();

    renderRouteLegs();
    renderGpsPhotoMarkers();
    renderSiteMarkers();
    renderCityMarkers();

    if (state.showGps) state.layers.gps.addTo(state.map);
    else state.map.removeLayer(state.layers.gps);

    if (state.showSites) state.layers.sites.addTo(state.map);
    else state.map.removeLayer(state.layers.sites);

    if (state.showCities) state.layers.cities.addTo(state.map);
    else state.map.removeLayer(state.layers.cities);
  }

  function renderMapFallback(container) {
    const isEn = state.lang === 'en';
    const title = isEn ? 'Offline Cartographic View' : 'Visualização Cartográfica Offline';
    const desc = isEn
      ? 'The interactive Leaflet map (satellite, terrain, and street tiles) could not be loaded without internet access. All stories, chapters, attractions, high-resolution photos, and gallery filters remain 100% functional.'
      : 'O mapa interativo Leaflet (tiles de satélite, relevo e ruas) não pôde ser carregado sem conexão com a internet. Todas as histórias, capítulos, atrações, fotos em alta resolução e filtros da galeria continuam 100% funcionais.';
    const svgLabel = isEn ? 'Simplified expedition route diagram' : 'Esquema simplificado da rota da expedição';

    container.innerHTML = `
      <div class="map-fallback">
        <svg viewBox="0 0 600 380" role="img" aria-label="${escapeHtml(svgLabel)}">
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
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(desc)}</p>
      </div>
    `;
  }

  function renderRouteLegs() {
    if (!state.map) return;
    const isEn = state.lang === 'en';
    (ROUTES.legs || []).forEach(rawLeg => {
      const leg = getLegInfo(rawLeg);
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
      const durationLabel = (isEn && leg.duration) ? leg.duration : (leg.googleMapsDuration || leg.duration || '');
      const distLabel = isEn ? 'Distance' : 'Distância';
      const durLabel = isEn ? 'Est. duration' : 'Duração est.';
      const popupHtml = `
        <div class="popup-card">
          <div class="popup-body">
            <div class="popup-tag">${escapeHtml(leg.dateLabel || leg.phase || (isEn ? 'Route leg' : 'Trecho'))}</div>
            <h4 class="popup-title">${escapeHtml(leg.label || leg.id)}</h4>
            <p class="popup-meta">${escapeHtml(leg.highway || '')}</p>
            <p class="popup-desc">
              ${kmLabel ? `<strong>${distLabel}:</strong> ${escapeHtml(kmLabel)}<br>` : ''}
              ${durationLabel ? `<strong>${durLabel}:</strong> ${escapeHtml(durationLabel)}` : ''}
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
    const isEn = state.lang === 'en';
    const gpsPhotos = (DATA.photos || []).filter(p => p.hasOriginalGps && typeof p.lat === 'number' && typeof p.lon === 'number');

    gpsPhotos.forEach(photo => {
      const site = getSiteInfo(photo.siteId);
      const color = (site && site.color) ? site.color : '#c2410c';
      const siteName = getSiteDisplayName(photo) || (isEn ? 'Photo point' : 'Ponto fotográfico');

      const marker = L.circleMarker([photo.lat, photo.lon], {
        radius: 6,
        color: '#ffffff',
        weight: 1.6,
        fillColor: color,
        fillOpacity: 0.92
      });

      const popupHtml = `
        <div class="popup-card">
          <img src="${escapeHtml(photo.thumbSrc || photo.webSrc)}" alt="${escapeHtml(siteName)}" class="popup-thumb" loading="lazy" />
          <div class="popup-body">
            <div class="popup-tag">${escapeHtml(isEn ? 'EXIF GPS Photo' : 'Foto GPS EXIF')} · ${escapeHtml(photo.dateLabel || '')}</div>
            <h4 class="popup-title">${escapeHtml(siteName)}</h4>
            <p class="popup-meta">${escapeHtml(photo.time || '')}${photo.altitudeM ? ` · Alt. ${escapeHtml(photo.altitudeM)} m` : ''}</p>
            <div class="popup-actions">
              <button type="button" class="popup-btn popup-btn-primary js-popup-zoom" data-photo-id="${escapeHtml(photo.id)}">${escapeHtml(isEn ? 'Enlarge Photo' : 'Ampliar Foto')}</button>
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
    const isEn = state.lang === 'en';
    (DATA.sites || []).forEach(rawSite => {
      const site = getSiteInfo(rawSite.id);
      if (typeof site.lat !== 'number' || typeof site.lon !== 'number') return;

      const icon = L.divIcon({
        className: '',
        html: `<div class="site-pin" style="background:${escapeHtml(site.color || '#9a3412')}"><span>${escapeHtml(site.photoCount || 0)}</span></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 30],
        popupAnchor: [0, -28]
      });

      const marker = L.marker([site.lat, site.lon], { icon, zIndexOffset: 300 });
      const caption = getSiteCaption(site.id);
      const cover = site.coverThumb || site.coverWeb || '';
      const photoUnit = isEn ? 'photo(s)' : 'foto(s)';

      const popupHtml = `
        <div class="popup-card">
          ${cover ? `<img src="${escapeHtml(cover)}" alt="${escapeHtml(site.name)}" class="popup-thumb" loading="lazy" />` : ''}
          <div class="popup-body">
            <div class="popup-tag">${escapeHtml(site.dateLabel || '')} · ${escapeHtml(site.city || '')} (${escapeHtml(site.state || '')})</div>
            <h4 class="popup-title">${escapeHtml(site.name)}</h4>
            <p class="popup-meta">${escapeHtml(site.photoCount || 0)} ${photoUnit}</p>
            ${caption ? `<p class="popup-desc">${escapeHtml(caption.slice(0, 150))}${caption.length > 150 ? '…' : ''}</p>` : ''}
            <div class="popup-actions">
              <button type="button" class="popup-btn popup-btn-primary js-site-filter" data-site-id="${escapeHtml(site.id)}">${escapeHtml(isEn ? 'View in Gallery' : 'Ver na Galeria')}</button>
              <a href="${escapeHtml(gmapsUrl(site.lat, site.lon))}" target="_blank" rel="noopener noreferrer" class="popup-btn popup-btn-link">Maps ↗</a>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { maxWidth: 268 });
      marker.bindTooltip(`${site.shortName || site.name} (${site.photoCount || 0} ${isEn ? 'photos' : 'fotos'})`, { direction: 'top', offset: [0, -24] });

      marker.on('popupopen', e => {
        const btn = e.popup.getElement()?.querySelector('.js-site-filter');
        if (btn) {
          btn.addEventListener('click', () => {
            applyGalleryFilter({ day: 'all', site: site.id, gpsOnly: false, search: '' });
            document.getElementById('galeria')?.scrollIntoView({ behavior: 'smooth' });
          });
        }
      });

      marker.addTo(state.layers.sites);
      state.siteMarkersById.set(site.id, marker);
    });
  }

  function renderCityMarkers() {
    if (!state.map) return;
    const isEn = state.lang === 'en';
    (ROUTES.cities || []).forEach(rawCity => {
      const city = getCityInfo(rawCity);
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
            <div class="popup-tag">${escapeHtml(isEn ? 'Base city' : 'Cidade-base')} · ${escapeHtml(city.state || '')}</div>
            <h4 class="popup-title">${escapeHtml(city.name)}</h4>
            <p class="popup-desc">${escapeHtml(city.role || '')}</p>
            <div class="popup-actions">
              <a href="${escapeHtml(gmapsUrl(city.lat, city.lon))}" target="_blank" rel="noopener noreferrer" class="popup-btn popup-btn-link">${escapeHtml(formatArrowLabel(ui('openGmaps'), '↗', 'right'))}</a>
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

  function focusCoordsOnMap(lat, lon, zoom, siteId) {
    stopTour();
    const mapSection = document.getElementById('mapa-historia');
    if (mapSection) mapSection.scrollIntoView({ behavior: 'smooth' });

    if (!state.map || typeof lat !== 'number' || typeof lon !== 'number') return;

    if (siteId && !state.showSites) {
      document.getElementById('toggleSitesBtn')?.click();
    }

    setTimeout(() => {
      state.map.invalidateSize();
      state.map.flyTo([lat, lon], zoom || 13, { duration: 1.1 });
      if (siteId) {
        setTimeout(() => {
          const siteMarker = state.siteMarkersById.get(siteId);
          if (siteMarker) siteMarker.openPopup();
        }, 900);
      }
    }, 350);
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

  /* ========================================================================
     4. Capítulos & Tour Guiado
     ======================================================================== */
  function getChapters() {
    const content = getNarrativeContent();
    if (Array.isArray(content.chapters) && content.chapters.length) {
      return content.chapters;
    }
    return (ROUTES.legs || []).map((rawLeg, i) => {
      const leg = getLegInfo(rawLeg);
      return {
        id: `cap-${i + 1}`,
        number: i + 1,
        dayLabel: leg.dateLabel || `${state.lang === 'en' ? 'Day' : 'Dia'} ${i + 1}`,
        title: leg.label || `${state.lang === 'en' ? 'Leg' : 'Trecho'} ${i + 1}`,
        subtitle: leg.highway || '',
        phase: leg.phase || '',
        color: leg.color || '#c2410c',
        routeLegId: leg.id,
        dateFilter: leg.date || null,
        siteIds: [],
        distanceLabel: leg.googleMapsKm ? `${leg.googleMapsKm} km` : '',
        overnight: '',
        statusBadge: state.lang === 'en' ? 'Confirmed' : 'Confirmado',
        statusType: 'confirmed',
        narrative: '',
        highlights: []
      };
    });
  }

  function renderChaptersList() {
    const chapters = getChapters();
    const listEl = document.getElementById('chaptersList');
    if (!listEl) return;

    listEl.innerHTML = chapters.map((ch, idx) => `
      <li>
        <button type="button" class="chapter-item ${idx === state.activeChapterIdx ? 'active' : ''}" role="tab" aria-selected="${idx === state.activeChapterIdx}" data-chapter-idx="${idx}">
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
  }

  function selectChapter(idx, shouldFly) {
    const chapters = getChapters();
    if (!chapters.length) return;
    const isEn = state.lang === 'en';
    const safeIdx = Math.max(0, Math.min(chapters.length - 1, idx));
    state.activeChapterIdx = safeIdx;
    const ch = chapters[safeIdx];

    const chLbl = ui('tourChapterLabel');
    setText('tourCounter', chLbl.includes('{x}')
      ? chLbl.replace('{x}', String(safeIdx + 1)).replace('{y}', String(chapters.length))
      : `${chLbl} ${safeIdx + 1}/${chapters.length}`);
    const pct = ((safeIdx + 1) / chapters.length) * 100;
    const bar = document.getElementById('tourProgressBar');
    if (bar) bar.style.width = `${pct}%`;

    const prevBtn = document.getElementById('tourPrevBtn');
    if (prevBtn) prevBtn.disabled = safeIdx === 0;

    const items = document.querySelectorAll('#chaptersList .chapter-item');
    items.forEach((el, i) => {
      const isActive = i === safeIdx;
      el.classList.toggle('active', isActive);
      el.setAttribute('aria-selected', String(isActive));
      if (isActive && shouldFly) {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });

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
          ${chPhotos.length ? `<span class="meta-pill">📷 ${chPhotos.length} ${isEn ? 'photo(s)' : 'foto(s)'}</span>` : ''}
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
            <span>${escapeHtml(isEn ? 'Photos from this chapter' : 'Registros deste capítulo')}</span>
            <button type="button" class="gallery-clear-btn" style="padding:0;font-size:0.74rem;" id="chapterSeeAllPhotos">${escapeHtml(isEn ? 'View in gallery' : 'Ver na galeria')}</button>
          </div>
          <div class="chapter-photos-strip">
            ${chPhotos.slice(0, 12).map((p, i) => `
              <button type="button" class="chapter-thumb-btn" data-ch-photo-idx="${i}" aria-label="${escapeHtml((isEn ? 'Enlarge ' : 'Ampliar ') + (getSiteDisplayName(p) || p.file))}">
                <img src="${escapeHtml(p.thumbSrc || p.webSrc)}" alt="${escapeHtml(getSiteDisplayName(p) || p.file)}" loading="lazy" />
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
    if (label) label.textContent = state.tourPlaying ? ui('tourPause') : ui('tourStart');
    if (icon) {
      icon.innerHTML = state.tourPlaying
        ? '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'
        : '<polygon points="6 4 20 12 6 20 6 4"/>';
    }
  }

  /* ========================================================================
     5. Nova Seção: História das Atrações Visitadas (#atracoes)
     ======================================================================== */
  function renderAttractionsSection() {
    const list = getAttractionsList();
    setText('attractionsEyebrow', ui('attractionsEyebrow'));
    setText('attractions-title', ui('attractionsTitle'));
    setText('attractionsSubtitle', ui('attractionsSubtitle'));
    setText('attrTipBtnLabel', state.lang === 'en' ? 'About this guide' : 'Sobre este guia');

    const countAll = list.length;
    const allLabel = ui('attrFilterAll');
    setText('attrFilterAll', allLabel.includes('(') ? allLabel : (countAll ? `${allLabel} (${countAll})` : allLabel));
    setText('attrFilterSul', ui('attrFilterSul'));
    setText('attrFilterSaoFrancisco', ui('attrFilterSaoFrancisco'));
    setText('attrFilterCapivara', ui('attrFilterCapivara'));

    document.querySelectorAll('#attractionsFilters .day-chip').forEach(btn => {
      const active = (btn.getAttribute('data-region') || 'all') === state.activeAttractionRegion;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const grid = document.getElementById('attractionsGrid');
    if (!grid) return;

    const filtered = state.activeAttractionRegion === 'all'
      ? list
      : list.filter(a => a.region === state.activeAttractionRegion);

    if (!filtered.length) {
      grid.innerHTML = '';
      return;
    }

    grid.innerHTML = filtered.map(item => {
      const regionCls = `region-${escapeHtml(item.region || 'capivara')}`;
      const paragraphs = Array.isArray(item.paragraphs) ? item.paragraphs : [];
      const hasCoords = typeof item.lat === 'number' && typeof item.lon === 'number';
      const hasPhotos = Boolean(item.siteId);

      const mediaHtml = item.photo
        ? `<img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.photoAlt || item.name)}" loading="lazy" />`
        : `
          <div class="attraction-placeholder" role="img" aria-label="${escapeHtml(item.photoAlt || item.name)}">
            <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <path d="M-20 300 C120 210, 220 340, 360 220 C470 120, 560 200, 660 110" fill="none" stroke="#fff8ed" stroke-width="2.5"/>
              <path d="M-20 330 C130 245, 240 370, 380 250 C490 155, 570 230, 660 145" fill="none" stroke="#fed7aa" stroke-width="1.5" stroke-dasharray="8 8"/>
              <path d="M-20 120 C110 190, 210 70, 350 145 C470 205, 560 80, 660 170" fill="none" stroke="#bae6fd" stroke-width="1.5"/>
              <circle cx="320" cy="200" r="95" fill="none" stroke="#fff8ed" stroke-width="1" stroke-dasharray="4 6"/>
            </svg>
            <div class="attraction-placeholder-content">
              <span class="attraction-placeholder-badge">${escapeHtml(ui('attrNoPhotoBadge'))}</span>
              <strong>${escapeHtml(item.name || '')}</strong>
              <span>${escapeHtml(ui('attrNoPhotoSub'))}</span>
            </div>
          </div>
        `;

      return `
        <article class="attraction-card" data-attraction-id="${escapeHtml(item.id || '')}">
          <div class="attraction-media">
            ${mediaHtml}
            <div class="attraction-badges">
              ${item.regionLabel ? `<span class="attraction-badge-region ${regionCls}">${escapeHtml(item.regionLabel)}</span>` : ''}
              ${item.era ? `<span class="attraction-badge-era">${escapeHtml(item.era)}</span>` : ''}
            </div>
          </div>

          <div class="attraction-body">
            <div class="attraction-header">
              <h3 class="attraction-title">${escapeHtml(item.name || '')}</h3>
              ${item.subtitle ? `<p class="attraction-subtitle">${escapeHtml(item.subtitle)}</p>` : ''}
              <div class="attraction-meta">
                ${item.location ? `<span>📍 ${escapeHtml(item.location)}</span>` : ''}
                ${item.dateLabel ? `<span>📅 ${escapeHtml(item.dateLabel)}</span>` : ''}
              </div>
            </div>

            <div class="attraction-prose">
              ${paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')}
            </div>

            ${item.highlight ? `
              <div class="attraction-highlight">
                <strong>${escapeHtml(ui('attrHighlightLabel'))}</strong>
                <span>${escapeHtml(item.highlight)}</span>
              </div>
            ` : ''}

            <div class="attraction-actions">
              ${hasCoords ? `
                <button type="button" class="attraction-btn attraction-btn-primary js-attr-map"
                  data-lat="${escapeHtml(item.lat)}" data-lon="${escapeHtml(item.lon)}" data-site-id="${escapeHtml(item.siteId || '')}">
                  📍 ${escapeHtml(ui('attrSeeMap'))}
                </button>
              ` : ''}
              ${hasPhotos ? `
                <button type="button" class="attraction-btn js-attr-photos" data-site-id="${escapeHtml(item.siteId)}">
                  📷 ${escapeHtml(ui('attrSeePhotos'))}
                </button>
              ` : ''}
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('.js-attr-map').forEach(btn => {
      btn.addEventListener('click', () => {
        const lat = Number(btn.getAttribute('data-lat'));
        const lon = Number(btn.getAttribute('data-lon'));
        const siteId = btn.getAttribute('data-site-id') || null;
        focusCoordsOnMap(lat, lon, 13, siteId);
      });
    });

    grid.querySelectorAll('.js-attr-photos').forEach(btn => {
      btn.addEventListener('click', () => {
        const siteId = btn.getAttribute('data-site-id');
        if (siteId) {
          applyGalleryFilter({ day: 'all', site: siteId, gpsOnly: false, search: '' });
          document.getElementById('galeria')?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  /* ========================================================================
     6. Reportagem Especial: Iderlan e o Museu Zabelê
     ======================================================================== */
  function renderIderlanSection() {
    const isEn = state.lang === 'en';
    const story = getNarrativeContent().iderlanStory || {};

    setText('iderlanEyebrow', story.eyebrow || (isEn ? 'Special Report · May 7, 2026' : 'Reportagem Especial · 07 de Maio de 2026'));
    setText('iderlan-title', story.title || (isEn ? 'Iderlan and the Zabelê Museum' : 'Iderlan e o Museu Zabelê'));
    setText('iderlanLead', story.lead || '');
    setText('iderlanPullQuote', story.pullQuote || '');
    setText('iderlanPullCaption', isEn ? 'Field report · Serra da Capivara' : 'Relato de campo · Serra da Capivara');
    setText('iderlanPortraitTitle', isEn ? 'Boqueirão da Pedra Furada' : 'Boqueirão da Pedra Furada');
    setText('iderlanPortraitMeta', isEn
      ? 'May 7, 2026 · Where American prehistory meets the living memory of Zabelê.'
      : '07/05/2026 · O encontro entre a pré-história americana e a memória viva de Zabelê.');

    setText('iderlanTimelineTitle', ui('iderlanTimelineTitle'));
    setText('iderlanPillarsTitle', ui('iderlanPillarsTitle'));
    setText('iderlanPhotosBtn', ui('iderlanPhotosBtn'));
    setText('iderlanMosaicTitle', ui('iderlanMosaicTitle'));

    const proseEl = document.getElementById('iderlanParagraphs');
    const paragraphs = Array.isArray(story.paragraphs) ? story.paragraphs : [];
    if (proseEl) {
      proseEl.innerHTML = paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('');
    }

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

    // Preserva #iderlanCtaBanner (#iderlanCtaTitle + #iderlanCtaText)
    const cta = story.callToAction;
    if (cta && typeof cta === 'object') {
      setText('iderlanCtaTitle', cta.title || (isEn ? 'Why support the Zabelê Museum' : 'Por que apoiar o Museu Zabelê'));
      setText('iderlanCtaText', cta.text || '');
    } else {
      setText('iderlanCtaTitle', isEn ? 'Why support the Zabelê Museum' : 'Por que apoiar o Museu Zabelê');
      setText('iderlanCtaText', cta || '');
    }

    // Mosaico fotográfico 07/05/2026
    const mosaicEl = document.getElementById('iderlanMosaic');
    if (mosaicEl) {
      const defaultFiles = [
        { file: '20260507_094656.jpg', label: isEn ? 'Escarpment Panorama' : 'Panorama das Escarpas', cls: 'featured' },
        { file: '20260507_104733.jpg', label: 'Boqueirão da Pedra Furada', cls: '' },
        { file: '20260507_095536.jpg', label: isEn ? 'Sandstone Cliffs' : 'Paredões de Arenito', cls: '' },
        { file: '20260507_141830.jpg', label: isEn ? 'Metal Staircase · Baixão dos Rodrigues' : 'Escada Metálica · Baixão dos Rodrigues', cls: '' },
        { file: '20260507_145149.jpg', label: 'Caldeirão dos Rodrigues', cls: '' },
        { file: '20260507_145547.jpg', label: isEn ? 'Afternoon Light in the Canyon' : 'Luz da Tarde no Cânion', cls: 'wide' },
        { file: '20260507_174359.jpg', label: isEn ? 'João Pimenta Site at Sunset' : 'Sítio João Pimenta ao Entardecer', cls: 'wide' }
      ];

      let mosaicItems = [];
      if (Array.isArray(story.featuredPhotos) && story.featuredPhotos.length) {
        const count = story.featuredPhotos.length;
        mosaicItems = story.featuredPhotos.map((fp, i) => {
          const photo = resolvePhotoFromRef(fp);
          if (!photo) return null;
          const label = (typeof fp === 'object' && (fp.caption || fp.title || fp.label)) || getSiteDisplayName(photo) || photo.file;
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
        <button type="button" class="mosaic-tile ${escapeHtml(m.cls)}" data-mosaic-idx="${i}" aria-label="${escapeHtml((isEn ? 'Enlarge ' : 'Ampliar ') + m.label)}">
          <img src="${escapeHtml(m.photo.webSrc || m.photo.thumbSrc)}" alt="${escapeHtml(m.label)}" loading="lazy" />
          <div class="mosaic-caption">
            <strong>${escapeHtml(m.label)}</strong>
            <span>${escapeHtml(m.photo.time || '')} · ${escapeHtml(getSiteDisplayName(m.photo))}</span>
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
     7. Planejado × Executado
     ======================================================================== */
  function renderComparisonSection() {
    const isEn = state.lang === 'en';
    const cmp = getNarrativeContent().plannedVsExecuted || {};

    setText('compareEyebrow', ui('compareEyebrow'));
    setText('compare-title', ui('compareTitle'));
    setText('compareSubtitle', ui('compareSubtitle'));
    setText('compareDeviationsTitle', ui('compareDeviationsTitle'));
    setText('compareTableTitle', ui('compareTableTitle'));
    setText('colDay', ui('colDay'));
    setText('colPlanned', ui('colPlanned'));
    setText('colExecuted', ui('colExecuted'));
    setText('colStatus', ui('colStatus'));

    const deviationsEl = document.getElementById('deviationsGrid');
    const deviations = Array.isArray(cmp.keyDeviations) ? cmp.keyDeviations : [];
    if (deviationsEl) {
      deviationsEl.innerHTML = deviations.map(dev => {
        const plannedLbl = String(ui('lblPlanned') || '').replace(/:+$/, '');
        const executedLbl = String(ui('lblExecuted') || '').replace(/:+$/, '');
        const evidenceLbl = String(ui('lblEvidence') || '').replace(/:+$/, '');
        const bodyHtml = (dev.planned || dev.executed)
          ? `
            ${dev.planned ? `<p class="deviation-row"><strong>${escapeHtml(plannedLbl)}:</strong> ${escapeHtml(dev.planned)}</p>` : ''}
            ${dev.executed ? `<p class="deviation-row"><strong>${escapeHtml(executedLbl)}:</strong> ${escapeHtml(dev.executed)}</p>` : ''}
          `
          : `<p class="deviation-text">${escapeHtml(dev.description || dev.text || dev.impact || dev.summary || '')}</p>`;

        const evidenceText = dev.evidence || [dev.dateLabel, dev.location].filter(Boolean).join(' · ');

        return `
          <article class="deviation-card">
            <span class="deviation-badge">${escapeHtml(dev.date || dev.tag || dev.badge || dev.type || (isEn ? 'Field finding' : 'Achado real'))}</span>
            <h3 class="deviation-title">${escapeHtml(dev.title || dev.name || '')}</h3>
            ${bodyHtml}
            ${evidenceText ? `<div class="deviation-evidence">${escapeHtml(evidenceLbl)}: ${escapeHtml(evidenceText)}</div>` : ''}
          </article>
        `;
      }).join('');
    }

    const tbody = document.getElementById('comparisonTableBody');
    const rows = Array.isArray(cmp.comparisonRows) ? cmp.comparisonRows : [];
    if (tbody) {
      const statusLabels = isEn
        ? {
          planejado: 'Planned',
          planned: 'Planned',
          confirmado: 'Confirmed',
          confirmed: 'Confirmed',
          desvio: 'Detour / Finding',
          deviation: 'Detour / Finding',
          antecipado: 'Ahead of plan',
          early: 'Ahead of plan',
          destaque: 'Highlight',
          highlight: 'Highlight'
        }
        : {
          planejado: 'Planejado',
          confirmado: 'Confirmado',
          desvio: 'Desvio / Achado',
          antecipado: 'Antecipado',
          destaque: 'Destaque'
        };

      tbody.innerHTML = rows.map(row => {
        const rawStatus = row.status || row.statusLabel || row.statusBadge || (isEn ? 'Confirmed' : 'Confirmado');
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
              ${row.source ? `<span class="compare-source">${escapeHtml(ui('colSource'))}: ${escapeHtml(row.source)}</span>` : ''}
            </td>
            <td><span class="status-badge ${badgeCls}">${escapeHtml(badgeText)}</span></td>
          </tr>
        `;
      }).join('');
    }
  }

  /* ========================================================================
     8. Galeria (145 Fotos)
     ======================================================================== */
  function renderGalleryControls() {
    setText('galleryEyebrow', ui('galleryEyebrow'));
    setText('gallery-title', ui('galleryTitle'));
    setText('gallerySubtitle', ui('gallerySubtitle'));
    setText('filterSiteLabel', ui('filterSiteLabel'));
    setText('filterGpsOnlyLabel', ui('filterGpsOnly'));
    setText('clearFiltersBtn', ui('filterClear'));
    setAttr('gallerySearch', 'placeholder', ui('filterSearchPlaceholder'));

    const emptyEl = document.getElementById('galleryEmptyText');
    if (emptyEl) {
      emptyEl.textContent = ui('galleryEmpty');
    }

    // Day chips dinâmicos
    const dayChipsEl = document.getElementById('dayChips');
    if (dayChipsEl) {
      const chips = [{ value: 'all', label: `${ui('filterAllDays')} (${(DATA.photos || []).length})` }];
      (DATA.byDate || []).forEach(d => {
        const shortDate = (d.dateLabel || d.date).slice(0, 5);
        chips.push({ value: d.date, label: `${shortDate} (${d.photoCount})` });
      });

      dayChipsEl.innerHTML = chips.map(c => `
        <button type="button" class="day-chip ${c.value === state.gallery.day ? 'active' : ''}" data-day="${escapeHtml(c.value)}">${escapeHtml(c.label)}</button>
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

    // Dropdown de sítios (preserva seleção atual)
    const siteSelect = document.getElementById('siteFilterSelect');
    if (siteSelect) {
      const sites = DATA.sites || [];
      const allSitesLabel = ui('filterSiteAll');
      const allSitesDisplay = /\d/.test(allSitesLabel) ? allSitesLabel : `${allSitesLabel} (${sites.length})`;
      siteSelect.innerHTML = `<option value="all">${escapeHtml(allSitesDisplay)}</option>` +
        sites.map(raw => {
          const s = getSiteInfo(raw.id);
          return `<option value="${escapeHtml(s.id)}">${escapeHtml(s.shortName || s.name)} (${s.photoCount || 0})</option>`;
        }).join('');
      siteSelect.value = state.gallery.site;
    }

    syncFilterUI();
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
    const isEn = state.lang === 'en';
    const all = DATA.photos || [];
    const q = normalizeText(state.gallery.search);

    const filtered = all.filter(p => {
      if (state.gallery.day !== 'all' && p.date !== state.gallery.day) return false;
      if (state.gallery.site !== 'all' && p.siteId !== state.gallery.site) return false;
      if (state.gallery.gpsOnly && !p.hasOriginalGps) return false;
      if (q) {
        const site = getSiteInfo(p.siteId);
        const hay = normalizeText([p.file, p.siteName, site?.name, site?.city, site?.state, p.dateLabel, p.time].join(' '));
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    state.gallery.filtered = filtered;

    const hasFilters = state.gallery.day !== 'all' || state.gallery.site !== 'all' || state.gallery.gpsOnly || Boolean(state.gallery.search);
    setText('galleryCountText', formatGalleryCount(Math.min(state.gallery.limit, filtered.length), filtered.length, all.length));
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
        ? `<span class="gps-badge gps-badge-exif">${escapeHtml(ui('badgeGps'))}</span>`
        : `<span class="gps-badge gps-badge-inferred">${escapeHtml(ui('badgeInferred'))}</span>`;
      const hasCoords = typeof p.lat === 'number' && typeof p.lon === 'number';
      const siteName = getSiteDisplayName(p) || 'Serra da Capivara';
      const orientLabel = p.orientation === 'portrait'
        ? (isEn ? 'Portrait' : 'Vertical')
        : (isEn ? 'Landscape' : 'Horizontal');

      return `
        <article class="photo-card">
          <button type="button" class="photo-card-media js-open-lightbox" data-idx="${idx}" aria-label="${escapeHtml(ui('btnEnlarge') + ' ' + siteName)}">
            <img src="${escapeHtml(p.thumbSrc || p.webSrc)}" alt="${escapeHtml(siteName)} — ${escapeHtml(p.dateLabel || '')}" loading="lazy" />
            ${gpsBadge}
          </button>
          <div class="photo-card-body">
            <div class="photo-card-site">${escapeHtml(siteName)}</div>
            <div class="photo-card-meta">
              <span>${escapeHtml((p.dateLabel || '').slice(0, 5))} · ${escapeHtml((p.time || '').slice(0, 5))}</span>
              <span>${escapeHtml(orientLabel)}</span>
            </div>
            <div class="photo-card-actions">
              ${hasCoords
                ? `<button type="button" class="photo-map-btn js-goto-map" data-photo-id="${escapeHtml(p.id)}">${escapeHtml(ui('btnOnMap'))}</button>`
                : `<span style="font-size:0.74rem;color:#8f7e73;">${escapeHtml(isEn ? 'No coords' : 'Sem coords')}</span>`
              }
              <button type="button" class="photo-zoom-btn js-open-lightbox" data-idx="${idx}">${escapeHtml(ui('btnEnlarge'))}</button>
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
        const loadMoreTpl = ui('galleryLoadMore', { n: formatInt(remaining) });
        const showAllTpl = ui('galleryShowAll', { n: formatInt(filtered.length) });
        const loadMoreTxt = loadMoreTpl.includes('{')
          ? (isEn ? `Load more (${formatInt(remaining)} remaining)` : `Carregar mais (${formatInt(remaining)} restantes)`)
          : loadMoreTpl;
        const showAllTxt = showAllTpl.includes('{')
          ? (isEn ? `Show all (${formatInt(filtered.length)})` : `Mostrar todas (${formatInt(filtered.length)})`)
          : showAllTpl;

        pagEl.innerHTML = `
          <button type="button" class="btn btn-primary" id="loadMorePhotosBtn">${escapeHtml(loadMoreTxt)}</button>
          <button type="button" class="btn btn-outline-dark" id="showAllPhotosBtn">${escapeHtml(showAllTxt)}</button>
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

  /* ========================================================================
     9. Lightbox Modal Profissional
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
    hideTooltip(true);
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

    const siteName = getSiteDisplayName(photo) || photo.file;
    const img = document.getElementById('lightboxImg');
    if (img) {
      img.src = photo.webSrc || photo.thumbSrc;
      img.alt = `${siteName} — ${photo.dateLabel || ''}`;
    }

    setText('lightboxCounter', `${idx + 1} / ${list.length}`);
    setText('lightboxTitle', siteName);
    setText('lightboxCaption', getSiteCaption(photo.siteId));

    const chips = [];
    if (photo.dateLabel || photo.time) chips.push(`${photo.dateLabel || ''} ${photo.time || ''}`.trim());
    if (typeof photo.lat === 'number' && typeof photo.lon === 'number') {
      chips.push(`${photo.hasOriginalGps ? ui('badgeGps') : ui('badgeInferred')}: ${formatCoord(photo.lat, photo.lon)}`);
    }
    if (photo.altitudeM) chips.push(`Alt. ${photo.altitudeM} m`);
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
     10. Tooltips Flutuantes Interativos (12 Visuais Principais)
     ======================================================================== */
  function refreshTooltipBadgesAria() {
    document.querySelectorAll('[data-visual-tip-trigger]').forEach(btn => {
      const key = btn.getAttribute('data-visual-tip-trigger');
      const tip = getVisualTip(key);
      if (tip && tip.title) {
        btn.setAttribute('aria-label', tip.title);
        btn.setAttribute('title', tip.title);
      }
      if (!btn.hasAttribute('aria-expanded')) {
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function showTooltip(key, x, y, triggerEl) {
    const tooltipEl = document.getElementById('visualTooltip');
    const tip = getVisualTip(key);
    if (!tooltipEl || !tip) return;

    tooltipEl.innerHTML = `
      <span class="visual-tooltip-title">${escapeHtml(tip.title || '')}</span>
      <span class="visual-tooltip-text">${escapeHtml(tip.text || '')}</span>
      <span class="visual-tooltip-hint">${escapeHtml(ui('tipHint'))}</span>
    `;
    tooltipEl.setAttribute('aria-hidden', 'false');
    tooltipEl.classList.add('visible');

    if (triggerEl && triggerEl.hasAttribute('aria-expanded')) {
      document.querySelectorAll('[data-visual-tip-trigger][aria-expanded="true"]').forEach(b => {
        if (b !== triggerEl) b.setAttribute('aria-expanded', 'false');
      });
      triggerEl.setAttribute('aria-expanded', 'true');
    }

    positionTooltip(x, y);
  }

  function positionTooltip(x, y) {
    const tooltipEl = document.getElementById('visualTooltip');
    if (!tooltipEl || !tooltipEl.classList.contains('visible')) return;

    const margin = 12;
    const offsetX = 16;
    const offsetY = 18;
    const rect = tooltipEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = x + offsetX;
    let top = y + offsetY;

    if (left + rect.width + margin > vw) {
      left = Math.max(margin, vw - rect.width - margin);
    }
    if (left < margin) left = margin;

    if (top + rect.height + margin > vh) {
      const above = y - rect.height - 14;
      top = above >= margin ? above : Math.max(margin, vh - rect.height - margin);
    }
    if (top < margin) top = margin;

    tooltipEl.style.left = `${Math.round(left)}px`;
    tooltipEl.style.top = `${Math.round(top)}px`;
  }

  function positionTooltipByElement(el) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    positionTooltip(r.left + r.width / 2, r.bottom);
  }

  function hideTooltip(forceUnpin) {
    if (!forceUnpin && state.tooltip.pinnedKey) return;
    const tooltipEl = document.getElementById('visualTooltip');
    if (tooltipEl) {
      tooltipEl.classList.remove('visible');
      tooltipEl.setAttribute('aria-hidden', 'true');
    }
    if (forceUnpin) {
      state.tooltip.pinnedKey = null;
      state.tooltip.activeTrigger = null;
    }
    document.querySelectorAll('[data-visual-tip-trigger][aria-expanded="true"]').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
    });
  }

  function initVisualTooltips() {
    document.querySelectorAll('[data-visual-tip]').forEach(container => {
      const key = container.getAttribute('data-visual-tip');
      if (!key) return;

      container.addEventListener('mouseenter', e => {
        if (state.tooltip.pinnedKey) return;
        showTooltip(key, e.clientX, e.clientY, null);
      });

      container.addEventListener('mousemove', e => {
        if (state.tooltip.pinnedKey) return;
        if (state.tooltip.key !== key) {
          showTooltip(key, e.clientX, e.clientY, null);
        } else {
          positionTooltip(e.clientX, e.clientY);
        }
      });

      container.addEventListener('mouseleave', () => {
        if (state.tooltip.pinnedKey) return;
        hideTooltip(false);
      });
    });

    document.querySelectorAll('[data-visual-tip-trigger]').forEach(btn => {
      const key = btn.getAttribute('data-visual-tip-trigger');
      if (!key) return;

      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        if (state.tooltip.pinnedKey === key && state.tooltip.activeTrigger === btn) {
          hideTooltip(true);
        } else {
          state.tooltip.pinnedKey = key;
          state.tooltip.activeTrigger = btn;
          const r = btn.getBoundingClientRect();
          showTooltip(key, r.left + r.width / 2, r.bottom, btn);
          positionTooltipByElement(btn);
        }
      });

      btn.addEventListener('focusin', () => {
        if (state.tooltip.pinnedKey && state.tooltip.pinnedKey !== key) return;
        const r = btn.getBoundingClientRect();
        showTooltip(key, r.left + r.width / 2, r.bottom, btn);
        positionTooltipByElement(btn);
      });

      btn.addEventListener('focusout', () => {
        if (state.tooltip.pinnedKey === key) return;
        hideTooltip(false);
      });
    });

    document.addEventListener('click', e => {
      if (!state.tooltip.pinnedKey) return;
      if (e.target.closest('[data-visual-tip-trigger]')) return;
      hideTooltip(true);
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        hideTooltip(true);
      }
    });

    window.addEventListener('scroll', () => {
      if (state.tooltip.pinnedKey && state.tooltip.activeTrigger) {
        const r = state.tooltip.activeTrigger.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) {
          hideTooltip(true);
        } else {
          positionTooltipByElement(state.tooltip.activeTrigger);
        }
      } else {
        hideTooltip(false);
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (state.tooltip.pinnedKey && state.tooltip.activeTrigger) {
        positionTooltipByElement(state.tooltip.activeTrigger);
      } else {
        hideTooltip(false);
      }
    });
  }

  /* ========================================================================
     Inicialização
     ======================================================================== */
  function init() {
    initTopbar();
    bindStaticEvents();
    initMap();
    initLightbox();
    initVisualTooltips();
    applyLanguage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
