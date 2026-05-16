/**
 * Мост между статическим фронтендом Uya и Django REST API.
 */
(function (global) {
  function api() {
    return global.UyaApi;
  }

  function useApi() {
    var A = api();
    return !!(A && A.isEnabled && A.isEnabled());
  }

  function hasToken() {
    var A = api();
    return !!(A && A.getToken && A.getToken());
  }

  /** Нормализация объявления API → формат карточек фронтенда */
  function normalizeListing(row) {
    if (!row) return null;
    var o = row.owner || {};
    return {
      id: row.id,
      title: row.title,
      type: row.type || row.property_type,
      property_type: row.type || row.property_type,
      purpose: row.purpose,
      price: row.price || row.price_display,
      price_display: row.price_display || row.price,
      currency: row.currency,
      rooms: row.rooms,
      bathrooms: row.bathrooms,
      area: row.area,
      floor: row.floor,
      maxFloor: row.maxFloor || row.max_floor,
      max_floor: row.maxFloor || row.max_floor,
      district: row.district || row.district_text,
      province: row.province || row.province_text,
      district_text: row.district || row.district_text,
      province_text: row.province || row.province_text,
      neighborhood: row.neighborhood,
      address: row.address,
      landmark: row.landmark,
      metro: row.metro,
      condition: row.condition,
      furniture: row.furniture,
      audience: row.audience,
      description: row.description,
      amenities: row.amenities || [],
      nearby: row.nearby || [],
      status: row.status,
      views: row.views,
      date: row.date || (row.published_at ? String(row.published_at).slice(0, 10) : ''),
      imageUrl: row.image_url || row.imageUrl,
      image_url: row.image_url || row.imageUrl,
      imageUrls: row.image_urls || row.imageUrls || [],
      lat: row.latitude,
      lng: row.longitude,
      latitude: row.latitude,
      longitude: row.longitude,
      owner: row.owner,
      ownerId: o.id,
      owner_id: o.id,
    };
  }

  function mapApiUserToLocal(u) {
    if (!u) return null;
    return {
      name: u.first_name || '',
      surname: u.last_name || '',
      email: u.email,
      phone: (typeof window.maskPhoneDisplay === 'function' ? window.maskPhoneDisplay(u.phone) : (u.phone || '')),
      joinDate: (u.date_joined || '').slice(0, 10),
      city: u.city || '',
      bio: u.bio || '',
      apiId: u.id,
      listings: [],
      saved: [],
      notifications: [],
    };
  }

  function persistLocalUser(user) {
    if (!user) return;
    try {
      localStorage.setItem('kv_logged_in', 'true');
      localStorage.setItem('kv_user', JSON.stringify(user));
      localStorage.setItem('uya_use_api', 'true');
    } catch (e) {}
  }

  /** Синхронизация профиля и связанных данных с API */
  function syncUserFromApi() {
    var A = api();
    if (!useApi() || !hasToken() || !A) return Promise.resolve(null);
    return A.profile()
      .then(function (profile) {
        var user = mapApiUserToLocal(profile);
        return Promise.all([
          A.myListings({ page_size: 100 }),
          A.favorites(),
          A.notifications(),
        ]).then(function (parts) {
          var listingsRes = parts[0];
          var favRes = parts[1];
          var notifRes = parts[2];
          user.listings = (listingsRes.results || listingsRes || []).map(normalizeListing);
          user.saved = (favRes.results || favRes || []).map(function (f) {
            return normalizeListing(f.listing || f);
          });
          user.notifications = (notifRes.results || notifRes || []).map(function (n) {
            return {
              id: n.id,
              type: n.type,
              title: n.title,
              body: n.body,
              i18nKey: n.i18n_key,
              params: n.params || {},
              read: n.is_read,
              timeRel: 'hours',
              timeN: 1,
            };
          });
          persistLocalUser(user);
          return user;
        });
      })
      .catch(function () {
        return null;
      });
  }

  function filtersToParams(f, sort, page) {
    var p = { page: page || 1, page_size: 12 };
    if (f.query && f.query.trim()) p.q = f.query.trim();
    if (f.purpose && f.purpose !== 'all') p.purpose = f.purpose;
    if (f.propertyType) p.property_type = f.propertyType;
    if (f.rooms) p.rooms = f.rooms;
    if (f.province) p.province = f.province;
    if (f.district) p.district = f.district;
    if (f.priceMin > 0) p.price_min = f.priceMin;
    if (f.priceMax > 0) p.price_max = f.priceMax;
    if (f.areaMin > 0) p.area_min = f.areaMin;
    if (f.areaMax > 0) p.area_max = f.areaMax;
    var ord = {
      newest: '-created_at',
      price_asc: 'price',
      price_desc: '-price',
      area_asc: 'area',
      area_desc: '-area',
    };
    if (sort && ord[sort]) p.ordering = ord[sort];
    return p;
  }

  function parseListingId() {
    try {
      return parseInt(new URLSearchParams(global.location.search).get('id'), 10);
    } catch (e) {
      return NaN;
    }
  }

  function currentUserOwnsListing(listing) {
    var user = null;
    try {
      user = JSON.parse(localStorage.getItem('kv_user') || 'null');
    } catch (e) {}
    if (!user || !listing) return false;
    if (user.apiId && listing.ownerId) return user.apiId === listing.ownerId;
    if (user.listings && user.listings.some(function (l) { return l.id === listing.id; })) return true;
    return false;
  }

  function collectSubmitPayloadFromDom() {
    var root = document.querySelector('.submit-page');
    if (!root) return null;

    function val(sel) {
      var el = document.querySelector(sel);
      return el ? String(el.value || '').trim() : '';
    }
    function activePills(sel) {
      var out = [];
      document.querySelectorAll(sel + ' .nearby-pill.active').forEach(function (p) {
        out.push(p.textContent.trim());
      });
      return out;
    }
    function selectedType() {
      var c = document.querySelector('#step-1 .option-cards .option-card.selected');
      var types = ['kvartira', 'uy', 'studiya', 'xona'];
      var cards = document.querySelectorAll('#step-1 .option-cards')[0];
      if (!cards) return 'kvartira';
      var all = cards.querySelectorAll('.option-card');
      for (var i = 0; i < all.length; i++) {
        if (all[i].classList.contains('selected')) return types[i] || 'kvartira';
      }
      return 'kvartira';
    }

    var purposeBtn = document.querySelector('#step-1 .type-toggle button.active');
    var purpose = purposeBtn ? purposeBtn.getAttribute('data-purpose') || 'ijara' : 'ijara';
    var priceRaw = val('#step-1 .price-format').replace(/\s/g, '') || '0';
    var latEl = document.querySelector('#map-lat .coord-val');
    var lngEl = document.querySelector('#map-lng .coord-val');

    return {
      title: val('#step-1 input[type="text"]') || 'E\'lon',
      property_type: selectedType(),
      purpose: purpose,
      price: parseInt(priceRaw, 10) || 0,
      currency: document.querySelector('#step-1 .currency-toggle button.active') &&
        document.querySelector('#step-1 .currency-toggle button.active').textContent.trim() === 'USD'
        ? 'USD'
        : 'UZS',
      rooms: parseInt(val('#step-2 input[type="number"]'), 10) || 1,
      bathrooms: parseInt(document.querySelectorAll('#step-2 input[type="number"]')[1]?.value, 10) || 1,
      area: parseInt(document.querySelectorAll('#step-2 input[type="number"]')[2]?.value, 10) || 1,
      floor: document.querySelectorAll('#step-2 input[type="number"]')[3]?.value || '',
      max_floor: document.querySelectorAll('#step-2 input[type="number"]')[4]?.value || '',
      province_text: (document.getElementById('viloyat-select') || {}).value || '',
      district_text: (document.getElementById('tuman-select') || {}).value || '',
      neighborhood: document.querySelectorAll('#step-3 input.form-input[type="text"]')[0]?.value || '',
      address: document.querySelectorAll('#step-3 input.form-input[type="text"]')[1]?.value || '',
      landmark: document.querySelectorAll('#step-3 input.form-input[type="text"]')[2]?.value || '',
      metro: (document.querySelectorAll('#step-3 select')[2] || {}).value || '',
      condition: 'good',
      furniture: 'partial',
      audience: 'family',
      description: (document.querySelector('#step-2 textarea') || {}).value || '',
      amenities: activePills('#step-5 .nearby-pills').length ? activePills('#step-5 .nearby-pills') : activePills('#step-3 .nearby-pills'),
      nearby: activePills('#step-3 .nearby-pills'),
      latitude: latEl ? parseFloat(latEl.textContent) : null,
      longitude: lngEl ? parseFloat(lngEl.textContent) : null,
      image_urls: [],
    };
  }

  global.UyaPlatform = {
    useApi: useApi,
    hasToken: hasToken,
    normalizeListing: normalizeListing,
    mapApiUserToLocal: mapApiUserToLocal,
    persistLocalUser: persistLocalUser,
    syncUserFromApi: syncUserFromApi,
    filtersToParams: filtersToParams,
    parseListingId: parseListingId,
    currentUserOwnsListing: currentUserOwnsListing,
    collectSubmitPayloadFromDom: collectSubmitPayloadFromDom,
  };

  global.collectSubmitPayload = collectSubmitPayloadFromDom;
})(typeof window !== 'undefined' ? window : this);
