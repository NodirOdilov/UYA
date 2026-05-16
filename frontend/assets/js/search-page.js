/**
 * Static search.html: load catalog from data/seed-listings.json and replace skeleton placeholders.
 */
(function (global) {
  var ALL = [];
  /** When imageUrl 404s or blocks hotlinking, swap to a known-good demo asset */
  var FALLBACK_LISTING_IMG =
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80';

  var map = null;
  var markerGroup = null;
  var lastRenderedItems = [];
  var lastMapItems = [];
  var PAGE_SIZE = 12;
  var lastFilterKey = null;
  var API_MODE = false;
  var apiTotalCount = 0;
  var apiTotalPages = 1;
  var apiLoading = false;

  function L(k) {
    return global.UyaI18n && global.UyaI18n.t ? global.UyaI18n.t(k) : k;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseMoneyUz(str) {
    var raw = String(str).replace(/\s/g, '').replace(/[^\d]/g, '');
    return parseInt(raw, 10) || 0;
  }

  function listingPriceUzs(l) {
    var n = parseMoneyUz(l.price);
    return l.currency === 'USD' ? Math.round(n * 12500) : n;
  }

  function clampPriceRange(f) {
    var min = Math.max(0, f.priceMin);
    var max = f.priceMax <= 0 ? Infinity : f.priceMax;
    if (Number.isFinite(max) && min > max) {
      var t = min;
      min = max;
      max = t;
    }
    return { min: min, max: max };
  }

  function clampAreaRange(f) {
    var min = Math.max(0, f.areaMin);
    var max = f.areaMax <= 0 ? Infinity : f.areaMax;
    if (Number.isFinite(max) && min > max) {
      var t = min;
      min = max;
      max = t;
    }
    return { min: min, max: max };
  }

  function filterListings(list, f) {
    var pr = clampPriceRange(f);
    var ar = clampAreaRange(f);

    return list.filter(function (l) {
      if (l.status === 'expired') return false;
      if (f.purpose !== 'all' && l.purpose !== f.purpose) return false;
      if (f.propertyType && l.type !== f.propertyType) return false;
      if (f.rooms) {
        if (f.rooms === '4+') {
          if (l.rooms < 4) return false;
        } else {
          var r = parseInt(f.rooms, 10);
          if (!isNaN(r) && l.rooms !== r) return false;
        }
      }
      if (f.province && l.province !== f.province) return false;
      if (f.district && String(f.district).trim() && l.district.indexOf(String(f.district).trim()) === -1) return false;
      var p = listingPriceUzs(l);
      if (p < pr.min || p > pr.max) return false;
      if (l.area < ar.min || l.area > ar.max) return false;
      if (f.query.trim()) {
        var q = f.query.trim().toLowerCase();
        var blob = (l.title + ' ' + l.description + ' ' + l.district + ' ' + l.address + ' ' + l.neighborhood).toLowerCase();
        if (blob.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function sortListings(list, sort) {
    var out = list.slice();
    out.sort(function (a, b) {
      switch (sort) {
        case 'price_asc':
          return listingPriceUzs(a) - listingPriceUzs(b);
        case 'price_desc':
          return listingPriceUzs(b) - listingPriceUzs(a);
        case 'area_asc':
          return a.area - b.area;
        case 'area_desc':
          return b.area - a.area;
        case 'newest':
        default:
          return (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0);
      }
    });
    return out;
  }

  function getPageFromUrl() {
    try {
      var p = parseInt(new URL(global.location.href).searchParams.get('page') || '1', 10);
      if (isNaN(p) || p < 1) return 1;
      return p;
    } catch (e) {
      return 1;
    }
  }

  function syncPageInUrl(page, totalPages) {
    try {
      var u = new URL(global.location.href);
      var cur = parseInt(u.searchParams.get('page') || '1', 10) || 1;
      var clamped = Math.min(Math.max(1, page), Math.max(1, totalPages));
      if (cur === clamped && !(clamped <= 1 && u.searchParams.has('page'))) return;
      if (clamped <= 1) u.searchParams.delete('page');
      else u.searchParams.set('page', String(clamped));
      global.history.replaceState({}, '', u);
    } catch (err) {}
  }

  function buildPageNumbers(current, total) {
    if (total <= 1) return [];
    if (total <= 9) {
      var simple = [];
      for (var i = 1; i <= total; i++) simple.push(i);
      return simple;
    }
    var seen = {};
    [1, total, current, current - 1, current + 1, current - 2, current + 2].forEach(function (x) {
      if (x >= 1 && x <= total) seen[x] = true;
    });
    var sorted = Object.keys(seen)
      .map(function (k) {
        return parseInt(k, 10);
      })
      .sort(function (a, b) {
        return a - b;
      });
    var out = [];
    for (var j = 0; j < sorted.length; j++) {
      if (j > 0 && sorted[j] - sorted[j - 1] > 1) out.push('\u2026');
      out.push(sorted[j]);
    }
    return out;
  }

  function renderPagination(pageEl, page, totalPages, totalItems) {
    if (!pageEl) return;
    if (totalPages <= 1) {
      pageEl.style.display = 'none';
      pageEl.innerHTML = '';
      return;
    }
    pageEl.style.display = 'flex';
    var prevL = L('search.pagination_prev');
    var nextL = L('search.pagination_next');
    var info = L('search.pagination_info')
      .replace('{page}', String(page))
      .replace('{total}', String(totalPages))
      .replace('{count}', String(totalItems));
    var nums = buildPageNumbers(page, totalPages);
    var html = '<div class="sp-info">' + escapeHtml(info) + '</div>';
    html +=
      '<button type="button" class="sp-btn" data-sp-page="' +
      (page - 1) +
      '" ' +
      (page <= 1 ? 'disabled' : '') +
      '>' +
      escapeHtml(prevL) +
      '</button>';
    nums.forEach(function (n) {
      if (n === '\u2026') {
        html += '<span class="sp-ellipsis" aria-hidden="true">\u2026</span>';
      } else {
        html +=
          '<button type="button" class="sp-btn' +
          (n === page ? ' sp-current' : '') +
          '" data-sp-page="' +
          n +
          '">' +
          n +
          '</button>';
      }
    });
    html +=
      '<button type="button" class="sp-btn" data-sp-page="' +
      (page + 1) +
      '" ' +
      (page >= totalPages ? 'disabled' : '') +
      '>' +
      escapeHtml(nextL) +
      '</button>';
    pageEl.innerHTML = html;
  }

  function seedUrl() {
    return new global.URL('data/seed-listings.json', global.location.href).href;
  }

  function readFilters() {
    var qEl = document.getElementById('search-filter-query');
    var purposeEl = document.getElementById('search-filter-purpose');
    var typeEl = document.getElementById('search-filter-type');
    var roomsEl = document.getElementById('search-filter-rooms');
    var provEl = document.getElementById('search-filter-province');
    var distEl = document.getElementById('search-filter-district');
    var pMinEl = document.getElementById('price-min');
    var pMaxEl = document.getElementById('price-max');
    var sMinEl = document.getElementById('size-min');
    var sMaxEl = document.getElementById('size-max');

    function parseFormatted(str) {
      return parseInt(String(str).replace(/\s/g, ''), 10) || 0;
    }

    var pv = purposeEl && purposeEl.value;
    var purpose = !pv ? 'all' : pv;
    if (purpose !== 'all' && purpose !== 'ijara' && purpose !== 'sotish') purpose = 'all';

    return {
      query: (qEl && qEl.value) || '',
      purpose: purpose,
      propertyType: (typeEl && typeEl.value) || '',
      rooms: (roomsEl && roomsEl.value) || '',
      province: (provEl && provEl.value) || '',
      district: (distEl && distEl.value) || '',
      priceMin: pMinEl ? parseInt(pMinEl.value, 10) || 0 : 0,
      priceMax: pMaxEl ? parseInt(pMaxEl.value, 10) || 0 : 0,
      areaMin: sMinEl ? parseInt(sMinEl.value, 10) || 0 : 0,
      areaMax: sMaxEl ? parseInt(sMaxEl.value, 10) || 0 : 0,
    };
  }

  function syncCustomSelectFromNative(sel) {
    if (!sel) return;
    var wrap = sel.closest('.custom-select');
    if (!wrap) return;
    var val = sel.value;
    var trigger = wrap.querySelector('.custom-select-trigger .cs-text');
    var matchedText = '';
    wrap.querySelectorAll('.cs-option').forEach(function (node) {
      var v = node.getAttribute('data-value');
      var isSel = v === val;
      node.classList.toggle('selected', isSel);
      if (isSel) matchedText = node.textContent;
    });
    if (trigger && matchedText) {
      trigger.textContent = matchedText;
      trigger.classList.remove('placeholder');
    }
  }

  function listingLatLng(listing) {
    if (listing.latitude != null && listing.longitude != null) {
      return [Number(listing.latitude), Number(listing.longitude)];
    }
    if (listing.lat != null && listing.lng != null) {
      return [Number(listing.lat), Number(listing.lng)];
    }
    var baseLat = 41.2995;
    var baseLng = 69.2401;
    var id = parseInt(listing.id, 10) || 0;
    var a = ((id * 9301 + 49297) % 233280) / 233280;
    var b = ((id * 7919 + 104729) % 233280) / 233280;
    return [baseLat + (a - 0.5) * 0.09, baseLng + (b - 0.5) * 0.11];
  }

  function priceLinePlain(l) {
    var purposeRent = L('listing.purpose_rent');
    var purposeSale = L('listing.purpose_sale');
    var perMo = L('common.per_month');
    var curUzs = L('common.currency_uzs');
    var purposeKey = l.purpose === 'ijara' ? purposeRent : purposeSale;
    var suffix = l.purpose === 'ijara' ? ' ' + perMo : '';
    return l.currency === 'USD'
      ? '$' + escapeHtml(l.price) + ' · ' + escapeHtml(purposeKey) + suffix
      : escapeHtml(l.price) + ' ' + escapeHtml(curUzs) + ' · ' + escapeHtml(purposeKey) + suffix;
  }

  function buildPopupHtml(l) {
    var linkLabel = L('search.map_open_listing');
    return (
      '<div class="map-popup-inner">' +
      '<strong>' +
      escapeHtml(l.title) +
      '</strong><br>' +
      '<span style="color:#666;font-size:13px;">' +
      escapeHtml(l.district) +
      '</span><br>' +
      '<span style="font-weight:600;color:#2d9d8f;">' +
      priceLinePlain(l) +
      '</span><br>' +
      '<a href="listing.html?id=' +
      l.id +
      '" style="display:inline-block;margin-top:8px;font-weight:600;color:#2d9d8f;">' +
      escapeHtml(linkLabel) +
      '</a></div>'
    );
  }

  function ensureMap() {
    if (map || !global.L) return;
    var el = document.getElementById('search-map-canvas');
    if (!el) return;
    map = global.L.map(el, { scrollWheelZoom: true }).setView([41.2995, 69.2401], 12);
    global.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);
    markerGroup = global.L.layerGroup().addTo(map);
  }

  function syncMapMarkers(items) {
    var area = document.getElementById('search-results-area');
    if (!area || area.getAttribute('data-results-view') !== 'map') return;
    ensureMap();
    if (!markerGroup || !map) return;
    markerGroup.clearLayers();
    var bounds = [];
    items.forEach(function (l) {
      var ll = listingLatLng(l);
      var m = global.L.marker(ll).bindPopup(buildPopupHtml(l), { maxWidth: 280 });
      markerGroup.addLayer(m);
      bounds.push(ll);
    });
    if (bounds.length === 1) {
      map.setView(bounds[0], 14);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
    } else {
      map.setView([41.2995, 69.2401], 11);
    }
  }

  function setSearchView(view, skipUrl) {
    if (view !== 'list' && view !== 'map') view = 'list';
    var area = document.getElementById('search-results-area');
    if (!area) return;
    area.setAttribute('data-results-view', view);
    document.querySelectorAll('.results-tabs .tab-btn[data-view]').forEach(function (b) {
      var on = b.getAttribute('data-view') === view;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var mapEl = document.getElementById('search-view-map');
    var listEl = document.getElementById('search-view-list');
    if (mapEl) mapEl.setAttribute('aria-hidden', view === 'list' ? 'true' : 'false');
    if (listEl) listEl.setAttribute('aria-hidden', view === 'map' ? 'true' : 'false');
    if (view === 'map') {
      requestAnimationFrame(function () {
        syncMapMarkers(lastRenderedItems);
        if (map) map.invalidateSize(true);
      });
    }
    if (!skipUrl) {
      try {
        var u = new URL(global.location.href);
        if (view === 'list') u.searchParams.delete('view');
        else u.searchParams.set('view', 'map');
        global.history.replaceState({}, '', u);
      } catch (eUrl) {}
    }
  }

  function applyUrlViewParam() {
    try {
      if (new URLSearchParams(global.location.search).get('view') === 'map') {
        setSearchView('map', true);
      }
    } catch (eView) {}
  }

  function renderCards(grid, items) {
    var purposeRent = L('listing.purpose_rent');
    var purposeSale = L('listing.purpose_sale');
    var perMo = L('common.per_month');
    var curUzs = L('common.currency_uzs');
    var roomsLbl = L('common.rooms');

    grid.innerHTML = items
      .map(function (l) {
        var purposeKey = l.purpose === 'ijara' ? purposeRent : purposeSale;
        var suffix = l.purpose === 'ijara' ? ' ' + perMo : '';
        var priceLine =
          l.currency === 'USD'
            ? '$' + escapeHtml(l.price) + ' <span>' + escapeHtml(purposeKey) + suffix + '</span>'
            : escapeHtml(l.price) + ' ' + escapeHtml(curUzs) + ' <span>' + escapeHtml(purposeKey) + suffix + '</span>';
        var img = l.imageUrl
          ? '<img src="' +
            escapeHtml(l.imageUrl) +
            '" alt="" loading="lazy" width="400" height="180" decoding="async" onerror="this.onerror=null;this.src=\'' +
            FALLBACK_LISTING_IMG +
            '\'">'
          : '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';

        return (
          '<a href="listing.html?id=' +
          l.id +
          '" class="saved-card search-result-card" style="text-decoration:none;color:inherit;display:block;">' +
          '<div class="sc-img sc-img-photo">' +
          img +
          '</div>' +
          '<div class="sc-body">' +
          '<div class="sc-title">' +
          escapeHtml(l.title) +
          '</div>' +
          '<div class="sc-meta">' +
          '<span><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg> ' +
          escapeHtml(l.district) +
          '</span>' +
          '<span>' +
          l.rooms +
          ' ' +
          escapeHtml(roomsLbl) +
          '</span>' +
          '<span>' +
          l.area +
          ' m²</span>' +
          '</div>' +
          '<div class="sc-price">' +
          priceLine +
          '</div>' +
          '</div></a>'
        );
      })
      .join('');
  }

  function paintResults(pageItems, total, page, totalPages) {
    var grid = document.getElementById('search-results-grid');
    var emptyEl = document.getElementById('search-results-empty');
    var area = document.getElementById('search-results-area');
    var pageEl = document.getElementById('search-pagination');
    if (!grid || !emptyEl) return;

    if (!total) {
      grid.innerHTML = '';
      grid.style.display = 'none';
      if (pageEl) {
        pageEl.style.display = 'none';
        pageEl.innerHTML = '';
      }
      emptyEl.style.display = 'block';
      var eh = document.getElementById('search-results-empty-title');
      var ep = document.getElementById('search-results-empty-desc');
      if (eh) eh.textContent = L('common.not_found');
      if (ep) ep.textContent = L('search.empty_hint');
      if (area && area.getAttribute('data-results-view') === 'map') {
        requestAnimationFrame(function () {
          syncMapMarkers([]);
          if (map) map.invalidateSize(true);
        });
      }
      return;
    }

    emptyEl.style.display = 'none';
    grid.style.display = '';
    renderCards(grid, pageItems);
    renderPagination(pageEl, page, totalPages, total);

    if (area && area.getAttribute('data-results-view') === 'map') {
      requestAnimationFrame(function () {
        syncMapMarkers(lastMapItems.length ? lastMapItems : pageItems);
        if (map) map.invalidateSize(true);
      });
    }
  }

  function fetchApiMapMarkers(f, sort) {
    if (!global.UyaApi || !global.UyaPlatform) return Promise.resolve([]);
    var params = global.UyaPlatform.filtersToParams(f, sort, 1);
    delete params.page;
    delete params.page_size;
    return global.UyaApi.mapMarkers(params).then(function (rows) {
      return (rows || []).map(function (m) {
        return global.UyaPlatform.normalizeListing({
          id: m.id,
          title: m.title,
          price: String(m.price),
          currency: m.currency,
          district: '',
          purpose: 'ijara',
          latitude: m.lat,
          longitude: m.lng,
        });
      });
    });
  }

  function renderApi() {
    var loadingEl = document.getElementById('search-results-loading');
    if (loadingEl) loadingEl.style.display = 'block';
    if (apiLoading) return;
    apiLoading = true;

    var sortEl = document.getElementById('search-sort-select');
    var sort = (sortEl && sortEl.value) || 'newest';
    var f = readFilters();
    var fk = JSON.stringify(f) + '|' + sort;
    if (lastFilterKey !== null && fk !== lastFilterKey) {
      try {
        var uDel = new URL(global.location.href);
        uDel.searchParams.delete('page');
        global.history.replaceState({}, '', uDel);
      } catch (eFk) {}
    }
    lastFilterKey = fk;

    var page = getPageFromUrl();
    var params = global.UyaPlatform.filtersToParams(f, sort, page);

    global.UyaApi.listings(params)
      .then(function (data) {
        apiTotalCount = data.count || 0;
        apiTotalPages = Math.max(1, Math.ceil(apiTotalCount / PAGE_SIZE));
        if (page > apiTotalPages) page = apiTotalPages;
        if (page < 1) page = 1;
        syncPageInUrl(page, apiTotalPages);
        var items = (data.results || []).map(global.UyaPlatform.normalizeListing);
        lastRenderedItems = items;
        if (loadingEl) loadingEl.style.display = 'none';
        return fetchApiMapMarkers(f, sort).then(function (mapItems) {
          lastMapItems = mapItems;
          paintResults(items, apiTotalCount, page, apiTotalPages);
        });
      })
      .catch(function () {
        apiLoading = false;
        if (loadingEl) loadingEl.style.display = 'none';
        showLoadError();
      })
      .then(function () {
        apiLoading = false;
      });
  }

  function render() {
    if (API_MODE) {
      renderApi();
      return;
    }

    var grid = document.getElementById('search-results-grid');
    var emptyEl = document.getElementById('search-results-empty');
    var loadingEl = document.getElementById('search-results-loading');
    var area = document.getElementById('search-results-area');
    var pageEl = document.getElementById('search-pagination');
    if (!grid || !emptyEl) return;

    if (loadingEl) loadingEl.style.display = 'none';

    var sortEl = document.getElementById('search-sort-select');
    var sort = (sortEl && sortEl.value) || 'newest';
    var fk = JSON.stringify(readFilters()) + '|' + sort;
    if (lastFilterKey !== null && fk !== lastFilterKey) {
      try {
        var uDel = new URL(global.location.href);
        uDel.searchParams.delete('page');
        global.history.replaceState({}, '', uDel);
      } catch (eFk) {}
    }
    lastFilterKey = fk;

    var filteredFull = sortListings(filterListings(ALL, readFilters()), sort);
    lastRenderedItems = filteredFull;
    lastMapItems = filteredFull;

    var total = filteredFull.length;
    var totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    var page = getPageFromUrl();
    if (page > totalPages) page = totalPages;
    if (page < 1) page = 1;
    syncPageInUrl(page, totalPages);

    var start = (page - 1) * PAGE_SIZE;
    var pageItems = filteredFull.slice(start, start + PAGE_SIZE);
    paintResults(pageItems, total, page, totalPages);
  }

  function resetFilters() {
    var qEl = document.getElementById('search-filter-query');
    if (qEl) qEl.value = '';
    var purposeEl = document.getElementById('search-filter-purpose');
    if (purposeEl) {
      purposeEl.value = '';
      syncCustomSelectFromNative(purposeEl);
    }
    var typeEl = document.getElementById('search-filter-type');
    if (typeEl) {
      typeEl.value = '';
      syncCustomSelectFromNative(typeEl);
    }
    var roomsEl = document.getElementById('search-filter-rooms');
    if (roomsEl) {
      roomsEl.value = '';
      syncCustomSelectFromNative(roomsEl);
    }
    var provEl = document.getElementById('search-filter-province');
    if (provEl) {
      provEl.value = '';
      syncCustomSelectFromNative(provEl);
    }
    var distEl = document.getElementById('search-filter-district');
    if (distEl) {
      distEl.value = '';
      syncCustomSelectFromNative(distEl);
    }

    var pm = document.getElementById('price-min');
    var px = document.getElementById('price-max');
    var sm = document.getElementById('size-min');
    var sx = document.getElementById('size-max');
    if (pm) pm.value = '0';
    if (px && px.max) px.value = px.max;
    if (sm) sm.value = '0';
    if (sx && sx.max) sx.value = sx.max;

    var pmi = document.getElementById('price-min-input');
    var pxi = document.getElementById('price-max-input');
    var smi = document.getElementById('size-min-input');
    var sxi = document.getElementById('size-max-input');
    function fmt(n) {
      return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }
    if (pmi) pmi.value = '0';
    if (pxi && px) pxi.value = fmt(parseInt(px.max, 10) || 0);
    if (smi) smi.value = '0';
    if (sxi && sx) sxi.value = fmt(parseInt(sx.max, 10) || 0);

    ['price-fill', 'size-fill'].forEach(function (id) {
      var fill = document.getElementById(id);
      if (fill) {
        fill.style.left = '0%';
        fill.style.right = '0%';
      }
    });

    var labels = [
      ['price-min-label', '0'],
      ['price-max-label', pxi ? pxi.value : '0'],
      ['size-min-label', '0'],
      ['size-max-label', sxi ? sxi.value : '0'],
    ];
    labels.forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (!el) return;
      var suf =
        pair[0].indexOf('price') !== -1
          ? ' ' + L('common.currency_uzs')
          : ' m\u00b2';
      el.textContent = pair[1] + suf;
    });

    document.querySelectorAll('.category-pills').forEach(function (row, idx) {
      row.querySelectorAll('.cat-pill').forEach(function (p, i) {
        p.classList.toggle('active', i === 0);
      });
    });

    render();
  }

  function applyUrlTypeParam() {
    var type = new URLSearchParams(global.location.search).get('type');
    var sel = document.getElementById('search-filter-purpose');
    if (!sel) return;
    if (type === 'rent') sel.value = 'ijara';
    else if (type === 'buy') sel.value = 'sotish';
    else sel.value = '';
    syncCustomSelectFromNative(sel);

    document.querySelectorAll('.category-pills .cat-pill[data-purpose]').forEach(function (pill) {
      var pur = pill.getAttribute('data-purpose');
      if (!pur) return;
      if (type === 'rent') pill.classList.toggle('active', pur === 'ijara');
      else if (type === 'buy') pill.classList.toggle('active', pur === 'sotish');
    });
  }

  function bind() {
    if (global.__uyaSearchBound) return;
    global.__uyaSearchBound = true;

    var applyBtn = document.getElementById('search-filter-apply');
    if (applyBtn) applyBtn.addEventListener('click', render);

    var sortEl = document.getElementById('search-sort-select');
    if (sortEl) sortEl.addEventListener('change', render);

    var qEl = document.getElementById('search-filter-query');
    var qTimer;
    if (qEl) {
      qEl.addEventListener(
        'input',
        function () {
          clearTimeout(qTimer);
          qTimer = setTimeout(render, 320);
        },
        false
      );
    }

    [
      'search-filter-purpose',
      'search-filter-type',
      'search-filter-rooms',
      'search-filter-province',
      'search-filter-district',
    ].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', render);
    });

    var resetBtn = document.getElementById('search-results-reset');
    if (resetBtn) resetBtn.addEventListener('click', resetFilters);

    global.addEventListener('locale-changed', function () {
      render();
    });

    document.addEventListener('click', function (e) {
      var pgBtn = e.target.closest('#search-pagination [data-sp-page]');
      if (pgBtn && !pgBtn.disabled && document.getElementById('search-pagination')) {
        var np = parseInt(pgBtn.getAttribute('data-sp-page'), 10);
        if (!isNaN(np) && np >= 1) {
          e.preventDefault();
          try {
            var uPg = new URL(global.location.href);
            if (np <= 1) uPg.searchParams.delete('page');
            else uPg.searchParams.set('page', String(np));
            global.history.replaceState({}, '', uPg);
          } catch (ePg) {}
          render();
          return;
        }
      }
      var btn = e.target.closest('.results-tabs .tab-btn[data-view]');
      if (!btn || !document.getElementById('search-results-area')) return;
      var view = btn.getAttribute('data-view');
      if (view === 'list' || view === 'map') setSearchView(view);
    });

    var resizeTimer;
    global.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (map) map.invalidateSize(true);
      }, 120);
    });

    document.querySelectorAll('.category-pills .cat-pill[data-purpose]').forEach(function (pill) {
      pill.addEventListener(
        'click',
        function () {
          var pur = pill.getAttribute('data-purpose');
          var sel = document.getElementById('search-filter-purpose');
          if (!sel || !pur) return;
          sel.value = pur;
          syncCustomSelectFromNative(sel);
          setTimeout(render, 0);
        },
        false
      );
    });

    document.querySelectorAll('.category-pills .cat-pill[data-type]').forEach(function (pill) {
      pill.addEventListener(
        'click',
        function () {
          var typ = pill.getAttribute('data-type');
          var sel = document.getElementById('search-filter-type');
          if (!sel) return;
          sel.value = typ || '';
          syncCustomSelectFromNative(sel);
          setTimeout(render, 0);
        },
        false
      );
    });

    var pm = document.getElementById('price-min');
    var px = document.getElementById('price-max');
    var sm = document.getElementById('size-min');
    var sx = document.getElementById('size-max');
    ;[pm, px, sm, sx].forEach(function (el) {
      if (el) el.addEventListener('input', render);
    });
  }

  function showLoadError() {
    var loadingEl = document.getElementById('search-results-loading');
    var grid = document.getElementById('search-results-grid');
    var emptyEl = document.getElementById('search-results-empty');
    if (loadingEl) loadingEl.style.display = 'none';
    if (grid) {
      grid.innerHTML = '';
      grid.style.display = 'none';
    }
    if (emptyEl) {
      emptyEl.style.display = 'block';
      var eh = document.getElementById('search-results-empty-title');
      var ep = document.getElementById('search-results-empty-desc');
      if (eh) eh.textContent = L('common.not_found');
      if (ep)
        ep.textContent =
          global.navigator.onLine === false
            ? 'Проверьте подключение к интернету или откройте сайт через локальный сервер с файлом data/seed-listings.json.'
            : L('search.empty_hint');
    }
    lastRenderedItems = [];
    var ra = document.getElementById('search-results-area');
    if (ra && ra.getAttribute('data-results-view') === 'map') {
      requestAnimationFrame(function () {
        syncMapMarkers([]);
        if (map) map.invalidateSize(true);
      });
    }
  }

  function init() {
    if (!document.body || document.body.getAttribute('data-page') !== 'search') return;

    var loadingEl = document.getElementById('search-results-loading');
    if (loadingEl) {
      loadingEl.style.display = 'block';
      loadingEl.textContent = L('search.btn_apply') + '…';
    }

    var rb = document.getElementById('search-results-reset');
    if (rb) rb.textContent = L('search.reset_filters');

    if (global.UyaPlatform && global.UyaPlatform.useApi()) {
      API_MODE = true;
      applyUrlTypeParam();
      bind();
      render();
      applyUrlViewParam();
      return;
    }

    fetch(seedUrl(), { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('http');
        return r.json();
      })
      .then(function (rows) {
        ALL = Array.isArray(rows) ? rows.filter(function (l) { return l.status !== 'expired'; }) : [];
        applyUrlTypeParam();
        bind();
        render();
        applyUrlViewParam();
      })
      .catch(function () {
        ALL = [];
        showLoadError();
        bind();
      });
  }

  global.UyaSearchResetFilters = resetFilters;

  if (global.UyaI18n && typeof global.UyaI18n.whenReady === 'function') {
    global.UyaI18n.whenReady(init);
  } else {
    global.addEventListener('DOMContentLoaded', init);
  }
})(typeof window !== 'undefined' ? window : this);
