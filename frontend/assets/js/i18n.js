/**
 * Uya localization: loads locales/{uz|ru|en}.json and applies [data-i18n] attributes.
 *
 * Performance design:
 *   - DICT_CACHE keeps each lang's parsed JSON in memory; flipping between
 *     languages after the first visit is instant (no network).
 *   - INFLIGHT dedupes concurrent fetches of the same lang.
 *   - setLang() flips the visible UI (active flag, html[lang], closed menu)
 *     synchronously *before* awaiting the dict, so the click feels instant
 *     even on the first cold fetch.
 */
(function (global) {
  var FALLBACK = 'uz';
  var SUPPORTED = { uz: 1, ru: 1, en: 1 };
  var dict = {};
  var DICT_CACHE = {};
  var INFLIGHT = {};

  /** Resolve locales/{lang}.json relative to i18n.js so fetch works from any path. */
  function localeJsonUrl(lang) {
    var scripts = global.document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].src;
      if (src && /\/i18n\.js(\?|#|$)/.test(src)) {
        return new global.URL('../../locales/' + lang + '.json', src).href;
      }
    }
    return new global.URL('locales/' + lang + '.json', global.location.href).href;
  }

  function getPath(obj, path) {
    var parts = path.split('.');
    var cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null || typeof cur !== 'object') return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function t(key) {
    if (!key || typeof key !== 'string') return '';
    var v = getPath(dict, key);
    if (v !== undefined && v !== null && typeof v !== 'object') return String(v);
    return key;
  }

  function fetchDict(lang) {
    if (DICT_CACHE[lang]) return Promise.resolve(DICT_CACHE[lang]);
    if (INFLIGHT[lang]) return INFLIGHT[lang];
    var p = fetch(localeJsonUrl(lang))
      .then(function (res) {
        if (!res.ok) throw new Error('locale http ' + res.status);
        return res.json();
      })
      .then(function (data) {
        DICT_CACHE[lang] = data;
        return data;
      });
    INFLIGHT[lang] = p;
    p.then(function () { delete INFLIGHT[lang]; }, function () { delete INFLIGHT[lang]; });
    return p;
  }

  function loadLocale(lang) {
    if (!SUPPORTED[lang]) lang = FALLBACK;
    return fetchDict(lang)
      .then(function (data) { dict = data; })
      .catch(function () {
        if (lang === FALLBACK) { dict = {}; return; }
        return fetchDict(FALLBACK)
          .then(function (data) { dict = data; })
          .catch(function () { dict = {}; });
      });
  }

  function applyMeta(page) {
    if (!page) return;
    var tk = 'meta.' + page + '.title';
    var dk = 'meta.' + page + '.description';
    var title = t(tk);
    if (title && title !== tk) document.title = title;
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      var d = t(dk);
      if (d && d !== dk) metaDesc.setAttribute('content', d);
    }
  }

  /** text: update text nodes only (keeps child SVG etc.) */
  function setTextPreservingSvg(el, text) {
    var found = false;
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === Node.TEXT_NODE) {
        n.textContent = text;
        found = true;
        break;
      }
    }
    if (!found) {
      el.insertBefore(document.createTextNode(text), el.firstChild);
    }
  }

  function applyTranslations() {
    var page = document.body && document.body.getAttribute('data-page');
    applyMeta(page);

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (!key) return;
      var val = t(key);
      if (!val || val === key) return;
      var tag = el.tagName;
      if (tag === 'OPTION') {
        el.textContent = val;
        return;
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (el.type === 'submit' || el.type === 'button') el.value = val;
        else el.setAttribute('placeholder', val);
      } else if (tag === 'BUTTON' && el.querySelector('svg')) {
        setTextPreservingSvg(el, val + ' ');
      } else if (el.querySelector && el.querySelector('svg') && tag === 'A') {
        setTextPreservingSvg(el, val + ' ');
      } else if (el.children && el.children.length && tag !== 'SPAN') {
        el.textContent = val;
      } else {
        el.textContent = val;
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      var val = t(key);
      if (val && val !== key) el.setAttribute('placeholder', val);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      var val = t(key);
      if (val && val !== key) el.setAttribute('aria-label', val);
    });

    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      var val = t(key);
      if (val && val !== key) el.innerHTML = val;
    });

    document.querySelectorAll('[data-i18n-label]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-label');
      var val = t(key);
      if (val && val !== key) el.setAttribute('label', val);
    });

    document.documentElement.setAttribute('data-i18n-done', '1');

    var tt = document.querySelector('.type-toggle button.active');
    if (tt && typeof global.toggleType === 'function') {
      global.toggleType(tt);
    }
  }

  function syncLangMenu(lang) {
    document.querySelectorAll('.lang-option[data-lang]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
  }

  function teardownCustomSelects() {
    document.querySelectorAll('.custom-select').forEach(function (wrap) {
      var sel = wrap.querySelector('select');
      if (!sel) return;
      sel.removeAttribute('data-cs-done');
      sel.style.display = '';
      wrap.parentNode.insertBefore(sel, wrap);
      wrap.remove();
    });
    document.querySelectorAll('select[data-cs-done]').forEach(function (s) {
      s.removeAttribute('data-cs-done');
    });
  }

  function applyAfterLoad(lang, userInitiated) {
    applyTranslations();
    teardownCustomSelects();
    if (typeof global.initCustomSelects === 'function') {
      global.initCustomSelects();
    }
    if (typeof global.updateNavbarAuth === 'function') {
      global.updateNavbarAuth();
    }
    global.dispatchEvent(new CustomEvent('i18n-ready'));
    global.dispatchEvent(new CustomEvent('locale-changed', { detail: { lang: lang, userInitiated: userInitiated } }));
  }

  function setLang(lang) {
    if (!SUPPORTED[lang]) lang = FALLBACK;
    // Instant visual feedback before any async work — moves the active dot,
    // closes the menu, flips html[lang]. Without this the user sees no
    // reaction until the fetch resolves and applyTranslations runs.
    try { localStorage.setItem('lang', lang); } catch (e) { /* ignore */ }
    document.documentElement.setAttribute('lang', lang);
    syncLangMenu(lang);
    var menu = document.querySelector('.lang-menu');
    if (menu) menu.classList.remove('open');
    return loadLocale(lang).then(function () {
      applyAfterLoad(lang, true);
    });
  }

  function toggleLangMenu() {
    var menu = document.querySelector('.lang-menu');
    if (menu) menu.classList.toggle('open');
  }

  function init() {
    var lang = localStorage.getItem('lang') || FALLBACK;
    if (!SUPPORTED[lang]) lang = FALLBACK;
    document.documentElement.setAttribute('lang', lang);
    syncLangMenu(lang);
    return loadLocale(lang).then(function () {
      applyAfterLoad(lang, false);
    });
  }

  function whenReady(cb) {
    if (document.documentElement.hasAttribute('data-i18n-done')) {
      try { cb(); } catch (e) { console.error(e); }
    } else {
      global.addEventListener('i18n-ready', function once() {
        global.removeEventListener('i18n-ready', once);
        try { cb(); } catch (e) { console.error(e); }
      });
    }
  }

  global.addEventListener('click', function (e) {
    if (!e.target.closest('.lang-switcher')) {
      var menu = document.querySelector('.lang-menu');
      if (menu) menu.classList.remove('open');
    }
  });

  global.addEventListener('click', function (e) {
    var btn = e.target.closest('.lang-option[data-lang]');
    if (!btn) return;
    e.preventDefault();
    var lang = btn.getAttribute('data-lang');
    setLang(lang);
  });

  global.UyaI18n = {
    t: t,
    setLang: setLang,
    init: init,
    toggleLangMenu: toggleLangMenu,
    whenReady: whenReady,
    getLang: function () { return localStorage.getItem('lang') || FALLBACK; },
    reload: function () {
      var lang = localStorage.getItem('lang') || FALLBACK;
      return setLang(lang);
    }
  };

  global.t = t;
  global.setLang = setLang;
  global.toggleLangMenu = toggleLangMenu;

  document.addEventListener('DOMContentLoaded', function () {
    init();
  });
})(typeof window !== 'undefined' ? window : this);
