/**
 * Static index.html: load catalog and replace skeleton placeholders with listing cards.
 */
(function (global) {
  var ALL = [];
  var FALLBACK_LISTING_IMG =
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80';
  var FEATURED_LIMIT = 8;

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

  function seedUrl() {
    return new global.URL('data/seed-listings.json', global.location.href).href;
  }

  function sortNewest(list) {
    var out = list.slice();
    out.sort(function (a, b) {
      return (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0);
    });
    return out;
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

  function countActive(rows) {
    return rows.filter(function (l) {
      return l.status === 'active';
    }).length;
  }

  function syncHeroListingCount(n) {
    var countEl =
      document.getElementById('index-hero-search-count') || document.querySelector('.search-card .count');
    if (!countEl || n === undefined || n === null) return;
    var tpl = L('index.search_count_n');
    if (tpl && tpl.indexOf('{n}') !== -1) {
      countEl.textContent = tpl.replace(/\{n\}/g, String(n));
    }
  }

  function syncHeroFloatStats(rows) {
    var activeN = countActive(rows);
    var listingsEl = document.getElementById('index-hero-stat-listings');
    if (listingsEl) {
      listingsEl.setAttribute('data-count', String(activeN));
      listingsEl.setAttribute('data-suffix', '');
      listingsEl.removeAttribute('data-counted');
    }
    syncHeroListingCount(activeN);
    if (typeof global.animateCountUp === 'function') {
      global.requestAnimationFrame(function () {
        global.animateCountUp();
      });
    }
  }

  function paint() {
    var grid = document.getElementById('index-featured-grid');
    var emptyEl = document.getElementById('index-featured-empty');
    if (!grid) return;

    var picked = sortNewest(ALL).slice(0, FEATURED_LIMIT);

    if (!picked.length) {
      grid.className = 'listings-grid';
      grid.innerHTML = '';
      grid.style.display = 'none';
      if (emptyEl) {
        emptyEl.style.display = 'block';
        var eh = emptyEl.querySelector('h3');
        var ep = emptyEl.querySelector('p');
        if (eh) eh.textContent = L('common.not_found');
        if (ep) ep.textContent = L('index.featured_empty_hint');
      }
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    grid.style.display = '';
    grid.className = 'listings-grid';
    renderCards(grid, picked);
  }

  function showLoadError() {
    ALL = [];
    syncHeroFloatStats(ALL);
    paint();
    var ep = document.querySelector('#index-featured-empty p');
    if (ep)
      ep.textContent =
        global.navigator.onLine === false
          ? L('index.featured_offline_hint')
          : L('index.featured_empty_hint');
  }

  function init() {
    if (!document.body || document.body.getAttribute('data-page') !== 'index') return;
    if (global.__uyaIndexFeaturedBound) return;
    global.__uyaIndexFeaturedBound = true;

    global.addEventListener('locale-changed', function () {
      syncHeroFloatStats(ALL);
      paint();
    });

    function applyRows(rows) {
      ALL = Array.isArray(rows) ? rows.filter(function (l) { return l.status !== 'expired'; }) : [];
      syncHeroFloatStats(ALL);
      paint();
    }

    function loadFromSeed() {
      return fetch(seedUrl(), { cache: 'no-cache' })
        .then(function (r) {
          if (!r.ok) throw new Error('http');
          return r.json();
        })
        .then(applyRows);
    }

    function loadFromApi() {
      return global.UyaApi.stats().then(function (st) {
        return global.UyaApi.featured(FEATURED_LIMIT).then(function (items) {
          ALL = items || [];
          if (st && typeof st.active_listings === 'number') {
            syncHeroListingCount(st.active_listings);
            var listingsEl = document.getElementById('index-hero-stat-listings');
            if (listingsEl) {
              listingsEl.setAttribute('data-count', String(st.active_listings));
              listingsEl.removeAttribute('data-counted');
            }
            if (typeof global.animateCountUp === 'function') global.animateCountUp();
          }
          paint();
        });
      });
    }

    if (global.UyaApi && global.UyaApi.isEnabled && global.UyaApi.isEnabled()) {
      loadFromApi().catch(function () {
        loadFromSeed().catch(showLoadError);
      });
    } else {
      loadFromSeed().catch(showLoadError);
    }
  }

  if (global.UyaI18n && typeof global.UyaI18n.whenReady === 'function') {
    global.UyaI18n.whenReady(init);
  } else {
    global.addEventListener('DOMContentLoaded', init);
  }
})(typeof window !== 'undefined' ? window : this);
