/**
 * Persists submit listing wizard state to sessionStorage so refresh does not lose progress.
 */
(function (global) {
  var KEY = 'uya_submit_draft_v1';
  var debounceTimer;
  var restoring = false;

  function scheduleSave() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(saveSubmitDraft, 280);
  }

  function pillsState(containerSel) {
    var pills = document.querySelectorAll(containerSel + ' .nearby-pill');
    var a = [];
    for (var i = 0; i < pills.length; i++) {
      a.push(pills[i].classList.contains('active'));
    }
    return a;
  }

  function applyPillsState(containerSel, state) {
    if (!state || !state.length) return;
    var pills = document.querySelectorAll(containerSel + ' .nearby-pill');
    for (var i = 0; i < pills.length && i < state.length; i++) {
      pills[i].classList.toggle('active', !!state[i]);
    }
  }

  function selectedCardIndex(container) {
    if (!container) return -1;
    var cards = container.querySelectorAll('.option-card');
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].classList.contains('selected')) return i;
    }
    return -1;
  }

  function selectCardByIndex(container, idx) {
    if (!container || idx < 0) return;
    var cards = container.querySelectorAll('.option-card');
    if (cards[idx] && typeof global.selectOption === 'function') {
      global.selectOption(cards[idx]);
    }
  }

  function collectDraft() {
    var root = document.querySelector('.submit-page');
    if (!root) return null;

    var step = typeof global.__submitCurrentStep === 'number' ? global.__submitCurrentStep : 1;

    var d = {
      v: 1,
      step: step,
      savedAt: Date.now(),
    };

    var purposeBtn = document.querySelector('#step-1 .type-toggle button.active');
    d.purpose = purposeBtn ? purposeBtn.getAttribute('data-purpose') || 'ijara' : 'ijara';

    var s1groups = document.querySelectorAll('#step-1 .submit-card > .form-group');
    if (s1groups[0]) {
      var ti = s1groups[0].querySelector('input');
      if (ti) d.title = ti.value || '';
    }
    var oc = document.querySelectorAll('#step-1 .option-cards');
    d.propIx = selectedCardIndex(oc[0]);
    d.audIx = selectedCardIndex(oc[1]);

    if (s1groups[3]) {
      var pri = s1groups[3].querySelector('.price-format');
      if (pri) d.price = pri.value || '';
      var curBtn = s1groups[3].querySelector('.currency-toggle button.active');
      d.currency = curBtn && curBtn.textContent.trim() === 'USD' ? 'USD' : 'UZS';
    }

    var nums = document.querySelectorAll('#step-2 input[type="number"]');
    d.rooms = nums[0] ? nums[0].value : '';
    d.baths = nums[1] ? nums[1].value : '';
    d.area = nums[2] ? nums[2].value : '';
    d.floor = nums[3] ? nums[3].value : '';
    d.maxFloor = nums[4] ? nums[4].value : '';

    d.repairIx = selectedCardIndex(document.querySelector('#step-2 .repair-cards'));
    d.furnIx = selectedCardIndex(document.querySelector('#step-2 .furniture-cards'));

    var ta = document.querySelector('#step-2 textarea');
    d.description = ta ? ta.value || '' : '';

    var vSel = document.getElementById('viloyat-select');
    var tSel = document.getElementById('tuman-select');
    d.viloyatIx = vSel ? vSel.selectedIndex : 0;
    d.tumanIx = tSel ? tSel.selectedIndex : 0;

    var s3text = document.querySelectorAll('#step-3 input.form-input[type="text"]');
    d.mahalla = s3text[0] ? s3text[0].value || '' : '';
    d.address = s3text[1] ? s3text[1].value || '' : '';
    d.landmark = s3text[2] ? s3text[2].value || '' : '';

    var s3sels = document.querySelectorAll('#step-3 select');
    d.metroIx = s3sels[2] ? s3sels[2].selectedIndex : 0;

    d.nearby3 = pillsState('#step-3 .nearby-pills');
    d.nearby5 = pillsState('#step-5 .nearby-pills');

    var latEl = document.querySelector('#map-lat .coord-val');
    var lngEl = document.querySelector('#map-lng .coord-val');
    if (latEl && lngEl) {
      var la = parseFloat(latEl.textContent);
      var ln = parseFloat(lngEl.textContent);
      if (!isNaN(la)) d.mapLat = la;
      if (!isNaN(ln)) d.mapLng = ln;
    }

    return d;
  }

  function saveSubmitDraft() {
    if (restoring) return;
    try {
      var data = collectDraft();
      if (data) sessionStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function clearSubmitDraft() {
    try {
      sessionStorage.removeItem(KEY);
    } catch (e) {}
    global.__submitCurrentStep = 1;
  }

  function applyMapCoords(lat, lng) {
    var M = global.__submitMap;
    if (!M || !M.marker || !M.map || typeof lat !== 'number' || typeof lng !== 'number') return;
    if (isNaN(lat) || isNaN(lng)) return;
    M.marker.setLatLng([lat, lng]);
    M.map.setView([lat, lng], M.map.getZoom ? M.map.getZoom() : 12);
    if (typeof M.updateCoords === 'function') M.updateCoords(lat, lng);
  }

  function applyPendingMapFromStorage() {
    try {
      var raw = sessionStorage.getItem(KEY);
      if (!raw || !global.__submitMap) return;
      var d = JSON.parse(raw);
      if (d && typeof d.mapLat === 'number' && typeof d.mapLng === 'number') {
        applyMapCoords(d.mapLat, d.mapLng);
      }
    } catch (e) {}
  }

  function restoreDraftBody(d) {
    restoring = true;
    try {
      var targetStep = d.step >= 1 && d.step <= 6 ? d.step : 1;
      if (typeof global.goToStep === 'function') {
        global.goToStep(targetStep, { noScroll: true, skipDraftSave: true });
      }

      if (d.purpose === 'sotish') {
        var pb = document.querySelector('#step-1 .type-toggle button[data-purpose="sotish"]');
        if (pb && typeof global.toggleType === 'function') global.toggleType(pb);
      } else {
        var pb2 = document.querySelector('#step-1 .type-toggle button[data-purpose="ijara"]');
        if (pb2 && typeof global.toggleType === 'function') global.toggleType(pb2);
      }

      var s1groups = document.querySelectorAll('#step-1 .submit-card > .form-group');
      if (s1groups[0]) {
        var ti = s1groups[0].querySelector('input');
        if (ti && d.title != null) ti.value = d.title;
      }

      var oc = document.querySelectorAll('#step-1 .option-cards');
      if (d.propIx >= 0) selectCardByIndex(oc[0], d.propIx);
      if (d.audIx >= 0) selectCardByIndex(oc[1], d.audIx);

      if (s1groups[3]) {
        var pri = s1groups[3].querySelector('.price-format');
        if (pri && d.price != null) pri.value = d.price;
        var cur = d.currency === 'USD' ? 'USD' : 'UZS';
        var toggles = s1groups[3].querySelectorAll('.currency-toggle button');
        toggles.forEach(function (b) {
          var isUsd = b.textContent.trim() === 'USD';
          b.classList.toggle('active', (cur === 'USD') === isUsd);
        });
        var activeBtn = s1groups[3].querySelector('.currency-toggle button.active');
        if (pri && activeBtn) {
          var isUsd = activeBtn.textContent.trim() === 'USD';
          var phKey = isUsd ? 'submit.price_placeholder_usd' : 'submit.price_placeholder_uzs';
          pri.placeholder =
            (global.UyaI18n && global.UyaI18n.t(phKey)) || (isUsd ? '300' : '2 500 000');
        }
      }

      var nums = document.querySelectorAll('#step-2 input[type="number"]');
      var nv = [d.rooms, d.baths, d.area, d.floor, d.maxFloor];
      for (var i = 0; i < nums.length && i < nv.length; i++) {
        if (nv[i] != null && nv[i] !== '') nums[i].value = nv[i];
      }

      if (d.repairIx >= 0) selectCardByIndex(document.querySelector('#step-2 .repair-cards'), d.repairIx);
      if (d.furnIx >= 0) selectCardByIndex(document.querySelector('#step-2 .furniture-cards'), d.furnIx);

      var ta = document.querySelector('#step-2 textarea');
      if (ta && d.description != null) ta.value = d.description;

      function applyStep3TextMetroPills() {
        var s3text = document.querySelectorAll('#step-3 input.form-input[type="text"]');
        if (s3text[0] && d.mahalla != null) s3text[0].value = d.mahalla;
        if (s3text[1] && d.address != null) s3text[1].value = d.address;
        if (s3text[2] && d.landmark != null) s3text[2].value = d.landmark;

        applyPillsState('#step-3 .nearby-pills', d.nearby3);
        applyPillsState('#step-5 .nearby-pills', d.nearby5);

        var mSel = document.querySelectorAll('#step-3 select')[2];
        if (mSel && d.metroIx >= 0) {
          mSel.selectedIndex = Math.min(d.metroIx, mSel.options.length - 1);
          if (typeof global.syncCustomSelectUI === 'function') global.syncCustomSelectUI(mSel);
        }
      }

      var vSel = document.getElementById('viloyat-select');
      if (vSel && d.viloyatIx >= 0) {
        vSel.selectedIndex = Math.min(d.viloyatIx, vSel.options.length - 1);
        vSel.dispatchEvent(new Event('change', { bubbles: true }));
      }

      global.setTimeout(function () {
        try {
          var tSel = document.getElementById('tuman-select');
          if (tSel && d.tumanIx >= 0) {
            tSel.selectedIndex = Math.min(d.tumanIx, tSel.options.length - 1);
          }
          if (typeof global.syncCustomSelectUI === 'function') {
            if (vSel) global.syncCustomSelectUI(vSel);
            if (tSel) global.syncCustomSelectUI(tSel);
          }
          applyStep3TextMetroPills();
        } finally {
          restoring = false;
          if (typeof global.saveSubmitDraft === 'function') global.saveSubmitDraft();
        }
      }, 0);

      global.setTimeout(function () {
        applyPendingMapFromStorage();
      }, 80);
    } catch (err) {
      restoring = false;
    }
  }

  function tryRestoreDraftOnce() {
    if (global.__submitDraftRestoreDone) return;
    if (!document.documentElement.getAttribute('data-i18n-done')) return;

    var raw;
    try {
      raw = sessionStorage.getItem(KEY);
    } catch (e) {
      raw = null;
    }
    global.__submitDraftRestoreDone = true;

    if (!raw) {
      showSubmitPage();
      return;
    }

    var d;
    try {
      d = JSON.parse(raw);
    } catch (e) {
      showSubmitPage();
      return;
    }
    if (!d || d.v !== 1) {
      showSubmitPage();
      return;
    }

    restoreDraftBody(d);
    showSubmitPage();
  }

  function showSubmitPage() {
    var pg = document.querySelector('.submit-page');
    if (pg) pg.style.visibility = '';
  }

  function hideSubmitPageIfDraft() {
    try {
      if (sessionStorage.getItem(KEY)) {
        var pg = document.querySelector('.submit-page');
        if (pg) pg.style.visibility = 'hidden';
      }
    } catch (e) {}
  }

  global.saveSubmitDraft = saveSubmitDraft;
  global.clearSubmitDraft = clearSubmitDraft;
  global.scheduleSubmitDraftSave = scheduleSave;
  global.applyPendingMapFromStorage = applyPendingMapFromStorage;

  hideSubmitPageIfDraft();

  global.addEventListener('DOMContentLoaded', function () {
    if (!document.body || document.body.getAttribute('data-page') !== 'submit') return;

    global.__submitCurrentStep = 1;

    var root = document.querySelector('.submit-page');
    if (root) {
      root.addEventListener(
        'input',
        function () {
          scheduleSave();
        },
        true
      );
      root.addEventListener(
        'change',
        function () {
          scheduleSave();
        },
        true
      );
      root.addEventListener(
        'click',
        function (e) {
          if (
            e.target.closest('.nearby-pill') ||
            e.target.closest('.currency-toggle button') ||
            e.target.closest('.type-toggle button')
          ) {
            scheduleSave();
          }
        },
        true
      );
    }

    global.addEventListener('i18n-ready', tryRestoreDraftOnce);

    tryRestoreDraftOnce();

    var tries = 0;
    var iv = global.setInterval(function () {
      tries++;
      if (global.__submitMap) {
        applyPendingMapFromStorage();
        global.clearInterval(iv);
      } else if (tries > 120) {
        global.clearInterval(iv);
      }
    }, 40);
  });
})(typeof window !== 'undefined' ? window : this);
