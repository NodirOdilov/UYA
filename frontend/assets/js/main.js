// ===== THEME TOGGLE =====
function playSwitch(toLight) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const now = ctx.currentTime;
  const dur = 0.04;

  // Noise buffer — mexanik "chiq/chuq" ovoz
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 10);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  // Bandpass filter — shovqinni cheklash
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = toLight ? 3500 : 2000;
  bp.Q.value = 5;

  // Mexanik "tok" click
  const click = ctx.createOscillator();
  const clickGain = ctx.createGain();
  click.type = 'square';
  click.frequency.setValueAtTime(toLight ? 4000 : 2500, now);
  click.frequency.exponentialRampToValueAtTime(toLight ? 1500 : 800, now + 0.015);
  clickGain.gain.setValueAtTime(0.3, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);

  // Rezonans — mexanik tebranish
  const res = ctx.createOscillator();
  const resGain = ctx.createGain();
  res.type = 'sine';
  res.frequency.value = toLight ? 2800 : 1800;
  resGain.gain.setValueAtTime(0.08, now + 0.01);
  resGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

  const master = ctx.createGain();
  master.gain.value = 0.7;

  noise.connect(bp).connect(master);
  click.connect(clickGain).connect(master);
  res.connect(resGain).connect(master);
  master.connect(ctx.destination);

  noise.start(now);
  click.start(now);
  res.start(now + 0.01);
  noise.stop(now + dur);
  click.stop(now + 0.02);
  res.stop(now + 0.06);

  setTimeout(() => ctx.close(), 200);
}

function toggleTheme() {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  playSwitch(next === 'light');
}
(function() {
  const saved = localStorage.getItem('theme');
  if (saved) document.documentElement.setAttribute('data-theme', saved);
})();

// ===== VILOYAT-TUMAN =====
const tumanlar = {
  "Toshkent shahri": [
    "Bektemir tumani","Chilonzor tumani","Mirobod tumani","Mirzo Ulug'bek tumani",
    "Olmazor tumani","Sergeli tumani","Shayxontohur tumani","Uchtepa tumani",
    "Yakkasaroy tumani","Yashnobod tumani","Yunusobod tumani","Yangihayot tumani"
  ],
  "Qoraqalpog'iston Respublikasi": [
    "Nukus shahri","Amudaryo tumani","Beruniy tumani","Chimboy tumani",
    "Ellikqal'a tumani","Kegeyli tumani","Mo'ynoq tumani","Nukus tumani",
    "Qanliko'l tumani","Qo'ng'irot tumani","Qorao'zak tumani","Shumanay tumani",
    "Taxtako'pir tumani","To'rtko'l tumani","Xo'jayli tumani","Bo'zatov tumani"
  ],
  "Andijon viloyati": [
    "Andijon shahri","Xonobod shahri","Andijon tumani","Asaka tumani",
    "Baliqchi tumani","Bo'z tumani","Buloqboshi tumani","Izboskan tumani",
    "Jalolquduq tumani","Marhamat tumani","Oltinko'l tumani","Paxtaobod tumani",
    "Qo'rg'ontepa tumani","Shahrixon tumani","Ulug'nor tumani","Xo'jaobod tumani"
  ],
  "Buxoro viloyati": [
    "Buxoro shahri","Kogon shahri","Buxoro tumani","G'ijduvon tumani",
    "Jondor tumani","Kogon tumani","Olot tumani","Peshku tumani",
    "Qorako'l tumani","Qorovulbozor tumani","Romitan tumani","Shofirkon tumani","Vobkent tumani"
  ],
  "Farg'ona viloyati": [
    "Farg'ona shahri","Marg'ilon shahri","Quvasoy shahri","Qo'qon shahri",
    "Beshariq tumani","Bog'dod tumani","Buvayda tumani","Dang'ara tumani",
    "Farg'ona tumani","Furqat tumani","Oltiariq tumani","Quva tumani",
    "Qo'shtepa tumani","Rishton tumani","So'x tumani","Toshloq tumani",
    "Uchko'prik tumani","O'zbekiston tumani","Yozyovon tumani"
  ],
  "Jizzax viloyati": [
    "Jizzax shahri","Arnasoy tumani","Baxmal tumani","Do'stlik tumani",
    "Forish tumani","G'allaorol tumani","Mirzacho'l tumani","Paxtakor tumani",
    "Sharof Rashidov tumani","Yangiobod tumani","Zafarobod tumani","Zarbdor tumani","Zomin tumani"
  ],
  "Namangan viloyati": [
    "Namangan shahri","Chortoq tumani","Chust tumani","Kosonsoy tumani",
    "Mingbuloq tumani","Namangan tumani","Norin tumani","Pop tumani",
    "To'raqo'rg'on tumani","Uchqo'rg'on tumani","Uychi tumani","Yangiqo'rg'on tumani"
  ],
  "Navoiy viloyati": [
    "Navoiy shahri","Zarafshon shahri","Karmana tumani","Konimex tumani",
    "Navbahor tumani","Nurota tumani","Qiziltepa tumani","Tomdi tumani",
    "Uchquduq tumani","Xatirchi tumani"
  ],
  "Qashqadaryo viloyati": [
    "Qarshi shahri","Shahrisabz shahri","Chiroqchi tumani","Dehqonobod tumani",
    "G'uzor tumani","Kasbi tumani","Kitob tumani","Koson tumani",
    "Mirishkor tumani","Muborak tumani","Nishon tumani","Qarshi tumani",
    "Shahrisabz tumani","Yakkabog' tumani"
  ],
  "Samarqand viloyati": [
    "Samarqand shahri","Kattaqo'rg'on shahri","Bulung'ur tumani","Ishtixon tumani",
    "Jomboy tumani","Kattaqo'rg'on tumani","Narpay tumani","Nurobod tumani",
    "Oqdaryo tumani","Pastdarg'om tumani","Paxtachi tumani","Payariq tumani",
    "Samarqand tumani","Toyloq tumani","Urgut tumani"
  ],
  "Sirdaryo viloyati": [
    "Guliston shahri","Yangiyer shahri","Shirin shahri","Boyovut tumani",
    "Guliston tumani","Mirzaobod tumani","Oqoltin tumani","Sardoba tumani",
    "Sayxunobod tumani","Sirdaryo tumani","Xovos tumani"
  ],
  "Surxondaryo viloyati": [
    "Termiz shahri","Angor tumani","Bandixon tumani","Boysun tumani",
    "Denov tumani","Jarqo'rg'on tumani","Muzrobod tumani","Oltinsoy tumani",
    "Qiziriq tumani","Qumqo'rg'on tumani","Sariosiyo tumani","Sherobod tumani",
    "Sho'rchi tumani","Termiz tumani","Uzun tumani"
  ],
  "Toshkent viloyati": [
    "Olmaliq shahri","Angren shahri","Chirchiq shahri","Nurafshon shahri",
    "Bekobod shahri","Ohangaron shahri","Bekobod tumani","Bo'ka tumani",
    "Bo'stonliq tumani","Chinoz tumani","Qibray tumani","Ohangaron tumani",
    "Oqqo'rg'on tumani","Parkent tumani","Piskent tumani","Toshkent tumani",
    "O'rtachirchiq tumani","Yangiyo'l tumani","Yuqorichirchiq tumani","Zangiota tumani"
  ],
  "Xorazm viloyati": [
    "Urganch shahri","Xiva shahri","Bog'ot tumani","Gurlan tumani",
    "Hazorasp tumani","Qo'shko'pir tumani","Shovot tumani","Urganch tumani",
    "Xiva tumani","Xonqa tumani","Yangiariq tumani","Yangibozor tumani","Tuproqqal'a tumani"
  ]
};

function submitPageTumanI18n(key, fallback) {
  return (window.UyaI18n && UyaI18n.t) ? UyaI18n.t(key) : fallback;
}

/** After native <select> options change, rebuild custom-select wrapper (same idea as listing edit). */
function refreshSubmitTumanCustomSelect(tumanSel) {
  if (!tumanSel) return;
  tumanSel.removeAttribute('data-cs-done');
  var oldCs = tumanSel.closest('.custom-select');
  if (oldCs) {
    oldCs.parentNode.insertBefore(tumanSel, oldCs);
    oldCs.remove();
    tumanSel.style.display = '';
  }
  if (typeof window.initCustomSelects === 'function') window.initCustomSelects();
}

document.addEventListener('DOMContentLoaded', function() {
  const viloyatSel = document.getElementById('viloyat-select');
  const tumanSel = document.getElementById('tuman-select');
  if (viloyatSel && tumanSel) {
    viloyatSel.addEventListener('change', function() {
      const list = tumanlar[viloyatSel.value];
      if (!list) {
        tumanSel.innerHTML = '<option value="">' + submitPageTumanI18n('submit.select_region_first', 'Avval viloyat tanlang') + '</option>';
      } else {
        var ph = submitPageTumanI18n('listing.district_ph', 'Tumanni tanlang');
        tumanSel.innerHTML = '<option value="">' + ph + '</option>';
        list.forEach(function(t) {
          tumanSel.innerHTML += '<option>' + t + '</option>';
        });
      }
      refreshSubmitTumanCustomSelect(tumanSel);
      if (typeof window.saveSubmitDraft === 'function') window.saveSubmitDraft();
    });
  }
});

// ===== NAV SEARCH BAR =====
function toggleSearchBar(btn) {
  const panel = btn.nextElementSibling;
  panel.classList.add('open');
  btn.style.display = 'none';
  panel.querySelector('input').focus();
}
function closeSearchBar(closeBtn) {
  const panel = closeBtn.closest('.nav-search-input');
  panel.classList.remove('open');
  panel.previousElementSibling.style.display = '';
}

// ===== LANGUAGE: see js/i18n.js (toggleLangMenu, setLang) =====

// ===== PASSWORD TOGGLE =====
function togglePassword(btn) {
  const input = btn.parentElement.querySelector('input');
  input.type = input.type === 'password' ? 'text' : 'password';
}

// ===== AUTH VIEWS =====
function hideAllAuth() {
  ['auth-main','auth-phone','auth-telegram','auth-register'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}
function showPhoneForm() {
  hideAllAuth();
  var card = document.getElementById('auth-phone');
  if (card) card.style.display = 'block';
  resetPhoneAuthToNumberStep();
}
function showMainForm() { hideAllAuth(); document.getElementById('auth-main').style.display = 'block'; }
function showTelegramForm() { hideAllAuth(); document.getElementById('auth-telegram').style.display = 'block'; }
function showRegisterForm() { hideAllAuth(); document.getElementById('auth-register').style.display = 'block'; }
function tgCodeNext(input) {
  if (input.value.length === 1) {
    var next = input.nextElementSibling;
    if (next && next.classList.contains('tg-code-input')) next.focus();
  }
}

// ===== PHONE SMS OTP (demo) =====
function _tAuth(key, fallback) {
  if (!window.UyaI18n || !UyaI18n.t) return fallback;
  var v = UyaI18n.t(key);
  return v !== key ? v : fallback;
}
function clearPhoneOtpInterval() {
  if (window.__phoneOtpTimerId) {
    clearInterval(window.__phoneOtpTimerId);
    window.__phoneOtpTimerId = null;
  }
}
function formatOtpTime(totalSec) {
  var s = Math.max(0, totalSec | 0);
  var m = Math.floor(s / 60);
  var r = s % 60;
  return m + ':' + (r < 10 ? '0' : '') + r;
}
function updateOtpTimerDisplay(totalSec) {
  var el = document.getElementById('phone-otp-timer');
  if (el) el.textContent = formatOtpTime(totalSec);
}
var UYA_PHONE_MASK = '+998 XX XXX XX XX';
var UYA_PHONE_MASK_SHORT = 'XX XXX XX XX';

function maskPhoneDisplay(phone) {
  return UYA_PHONE_MASK;
}

function isMaskedPhoneValue(phone) {
  if (!phone) return true;
  return /XX|xxx|\•••/i.test(String(phone));
}

window.UYA_PHONE_MASK = UYA_PHONE_MASK;
window.maskPhoneDisplay = maskPhoneDisplay;
window.isMaskedPhoneValue = isMaskedPhoneValue;

function formatUzPhoneMask(d9) {
  return UYA_PHONE_MASK;
}
function beginPhoneOtpCountdown(totalSec) {
  clearPhoneOtpInterval();
  var cd = document.getElementById('phone-otp-cooldown');
  var rb = document.getElementById('phone-otp-resend-btn');
  if (cd) cd.style.display = 'flex';
  if (rb) rb.style.display = 'none';
  updateOtpTimerDisplay(totalSec);
  var t = totalSec;
  window.__phoneOtpTimerId = setInterval(function () {
    t--;
    updateOtpTimerDisplay(t);
    if (t <= 0) {
      clearPhoneOtpInterval();
      if (cd) cd.style.display = 'none';
      if (rb) rb.style.display = 'block';
    }
  }, 1000);
}
function resetPhoneAuthToNumberStep() {
  clearPhoneOtpInterval();
  var n = document.getElementById('phone-step-number');
  var o = document.getElementById('phone-step-otp');
  if (n) n.style.display = 'block';
  if (o) o.style.display = 'none';
  var err = document.getElementById('phone-otp-error');
  if (err) {
    err.style.display = 'none';
    err.textContent = '';
  }
  document.querySelectorAll('.phone-otp-digit').forEach(function (el) {
    el.value = '';
  });
  var sendBtn = document.getElementById('phone-send-btn');
  if (sendBtn) {
    sendBtn.disabled = false;
    sendBtn.classList.remove('is-loading');
  }
}
function showPhoneNumberStep() {
  resetPhoneAuthToNumberStep();
}
function startPhoneOtpStep(digitsNine) {
  window.__phoneOtpDigits = digitsNine;
  var maskEl = document.getElementById('phone-otp-mask');
  if (maskEl) maskEl.textContent = formatUzPhoneMask(digitsNine);
  var n = document.getElementById('phone-step-number');
  var o = document.getElementById('phone-step-otp');
  if (n) n.style.display = 'none';
  if (o) o.style.display = 'block';
  document.querySelectorAll('.phone-otp-digit').forEach(function (el) {
    el.value = '';
  });
  var err = document.getElementById('phone-otp-error');
  if (err) {
    err.style.display = 'none';
    err.textContent = '';
  }
  beginPhoneOtpCountdown(120);
  var first = document.querySelector('.phone-otp-digit');
  if (first) setTimeout(function () { first.focus(); }, 50);
}
function showCodeForm() {
  var prefixEl = document.getElementById('selected-code');
  var phoneEl = document.getElementById('phone-input');
  if (!prefixEl || !phoneEl) return;
  var prefix = prefixEl.textContent.replace(/\s/g, '');
  var iso = window.__selectedPhoneIso || 'uz';
  var stripped = stripLeadingDialCode(phoneEl.value.replace(/\D/g, ''), prefixEl.textContent);
  var digits = trimNationalDigitsToMaxPossible(stripped, iso);
  phoneEl.value = formatNationalDigitsOnly(digits, iso);
  if (prefix !== '+998') {
    showNotification(_tAuth('auth.phone_prefix_not_uz', 'SMS kod hozircha faqat +998 uchun'), 'error');
    return;
  }
  if (digits.length !== 9) {
    showNotification(_tAuth('auth.invalid_uz_phone', "To'g'ri 9 raqamli raqam kiriting"), 'error');
    return;
  }
  var btn = document.getElementById('phone-send-btn');
  if (btn) {
    btn.disabled = true;
    btn.classList.add('is-loading');
  }
  setTimeout(function () {
    startPhoneOtpStep(digits);
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('is-loading');
    }
  }, 700);
}
function phoneOtpNext(input) {
  var v = input.value.replace(/\D/g, '');
  if (v.length > 1) v = v.slice(0, 1);
  input.value = v;
  if (v.length === 1) {
    var next = input.nextElementSibling;
    if (next && next.classList.contains('phone-otp-digit')) next.focus();
  }
}
function phoneOtpKeydown(e) {
  if (e.key === 'Backspace' && !e.target.value) {
    var prev = e.target.previousElementSibling;
    if (prev && prev.classList.contains('phone-otp-digit')) prev.focus();
  }
}
function confirmPhoneOtp() {
  var inputs = document.querySelectorAll('.phone-otp-digit');
  var code = '';
  for (var i = 0; i < inputs.length; i++) {
    code += (inputs[i].value || '').replace(/\D/g, '');
  }
  var err = document.getElementById('phone-otp-error');
  if (!err) return;
  if (code.length < 6) {
    err.textContent = _tAuth('auth.enter_full_code', "Barcha raqamlarni kiriting");
    err.style.display = 'block';
    return;
  }
  err.textContent = _tAuth('auth.wrong_code', "Kod noto'g'ri");
  err.style.display = 'block';
}
function resendPhoneOtp() {
  beginPhoneOtpCountdown(120);
  var err = document.getElementById('phone-otp-error');
  if (err) {
    err.style.display = 'none';
    err.textContent = '';
  }
  showNotification(_tAuth('auth.sms_resent', 'Kod qayta yuborildi'), 'success');
}

// ===== COUNTRY PHONE CODES =====
var countries = [
  {name:"O'zbekiston",code:"+998",iso:"uz",ph:"90 123 45 67"},
  {name:"Qozog'iston",code:"+7",iso:"kz",ph:"701 234 5678"},
  {name:"Rossiya",code:"+7",iso:"ru",ph:"912 345 67 89"},
  {name:"Tojikiston",code:"+992",iso:"tj",ph:"90 123 4567"},
  {name:"Qirg'iziston",code:"+996",iso:"kg",ph:"700 123 456"},
  {name:"Turkmaniston",code:"+993",iso:"tm",ph:"65 123456"},
  {name:"Ozarbayjon",code:"+994",iso:"az",ph:"50 123 45 67"},
  {name:"Gruziya",code:"+995",iso:"ge",ph:"555 12 34 56"},
  {name:"Afg'oniston",code:"+93",iso:"af",ph:"70 123 4567"},
  {name:"Albaniya",code:"+355",iso:"al",ph:"66 123 4567"},
  {name:"Jazoir",code:"+213",iso:"dz",ph:"551 23 45 67"},
  {name:"Andorra",code:"+376",iso:"ad",ph:"312 345"},
  {name:"Angola",code:"+244",iso:"ao",ph:"923 123 456"},
  {name:"Antigua va Barbuda",code:"+1-268",iso:"ag",ph:"464 1234"},
  {name:"Argentina",code:"+54",iso:"ar",ph:"11 1234 5678"},
  {name:"Armaniston",code:"+374",iso:"am",ph:"77 123456"},
  {name:"Avstraliya",code:"+61",iso:"au",ph:"412 345 678"},
  {name:"Avstriya",code:"+43",iso:"at",ph:"664 1234567"},
  {name:"AQSH",code:"+1",iso:"us",ph:"202 555 0123"},
  {name:"Bagama orollari",code:"+1-242",iso:"bs",ph:"359 1234"},
  {name:"Bahrayn",code:"+973",iso:"bh",ph:"3600 1234"},
  {name:"Bangladesh",code:"+880",iso:"bd",ph:"1812 345678"},
  {name:"Barbados",code:"+1-246",iso:"bb",ph:"250 1234"},
  {name:"Belarus",code:"+375",iso:"by",ph:"29 123 45 67"},
  {name:"Belgiya",code:"+32",iso:"be",ph:"470 12 34 56"},
  {name:"Beliz",code:"+501",iso:"bz",ph:"622 1234"},
  {name:"Benin",code:"+229",iso:"bj",ph:"90 12 34 56"},
  {name:"Butan",code:"+975",iso:"bt",ph:"17 12 34 56"},
  {name:"Boliviya",code:"+591",iso:"bo",ph:"71234567"},
  {name:"Bosniya va Gersegovina",code:"+387",iso:"ba",ph:"61 123 456"},
  {name:"Botsvana",code:"+267",iso:"bw",ph:"71 123 456"},
  {name:"Braziliya",code:"+55",iso:"br",ph:"11 91234 5678"},
  {name:"Bruney",code:"+673",iso:"bn",ph:"712 3456"},
  {name:"Bolgariya",code:"+359",iso:"bg",ph:"48 123 456"},
  {name:"Burkina-Faso",code:"+226",iso:"bf",ph:"70 12 34 56"},
  {name:"Burundi",code:"+257",iso:"bi",ph:"79 12 34 56"},
  {name:"Buyuk Britaniya",code:"+44",iso:"gb",ph:"7911 123456"},
  {name:"Kabo-Verde",code:"+238",iso:"cv",ph:"991 12 34"},
  {name:"Kambodja",code:"+855",iso:"kh",ph:"91 234 567"},
  {name:"Kamerun",code:"+237",iso:"cm",ph:"6 71 23 45 67"},
  {name:"Kanada",code:"+1",iso:"ca",ph:"204 555 0123"},
  {name:"Markaziy Afrika",code:"+236",iso:"cf",ph:"70 01 23 45"},
  {name:"Chad",code:"+235",iso:"td",ph:"63 01 23 45"},
  {name:"Chili",code:"+56",iso:"cl",ph:"2 2123 4567"},
  {name:"Xitoy",code:"+86",iso:"cn",ph:"131 2345 6789"},
  {name:"Kolumbiya",code:"+57",iso:"co",ph:"321 1234567"},
  {name:"Komor orollari",code:"+269",iso:"km",ph:"321 23 45"},
  {name:"Kongo",code:"+242",iso:"cg",ph:"06 123 4567"},
  {name:"Kongo DR",code:"+243",iso:"cd",ph:"991 234 567"},
  {name:"Kosta-Rika",code:"+506",iso:"cr",ph:"8312 3456"},
  {name:"Kot-d'Ivuar",code:"+225",iso:"ci",ph:"01 23 45 67 89"},
  {name:"Xorvatiya",code:"+385",iso:"hr",ph:"91 234 5678"},
  {name:"Kuba",code:"+53",iso:"cu",ph:"5 1234567"},
  {name:"Kipr",code:"+357",iso:"cy",ph:"96 123456"},
  {name:"Chexiya",code:"+420",iso:"cz",ph:"601 123 456"},
  {name:"Daniya",code:"+45",iso:"dk",ph:"32 12 34 56"},
  {name:"Jibuti",code:"+253",iso:"dj",ph:"77 83 10 01"},
  {name:"Dominika",code:"+1-767",iso:"dm",ph:"225 1234"},
  {name:"Dominikan Resp.",code:"+1-809",iso:"do",ph:"809 234 5678"},
  {name:"Ekvador",code:"+593",iso:"ec",ph:"99 123 4567"},
  {name:"Misr",code:"+20",iso:"eg",ph:"10 1234 5678"},
  {name:"Salvador",code:"+503",iso:"sv",ph:"7012 3456"},
  {name:"Ekvatorial Gvineya",code:"+240",iso:"gq",ph:"222 123 456"},
  {name:"Eritreya",code:"+291",iso:"er",ph:"7 123 456"},
  {name:"Estoniya",code:"+372",iso:"ee",ph:"5123 4567"},
  {name:"Esvatini",code:"+268",iso:"sz",ph:"7612 3456"},
  {name:"Efiopiya",code:"+251",iso:"et",ph:"91 123 4567"},
  {name:"Fiji",code:"+679",iso:"fj",ph:"701 2345"},
  {name:"Finlandiya",code:"+358",iso:"fi",ph:"41 2345678"},
  {name:"Fransiya",code:"+33",iso:"fr",ph:"6 12 34 56 78"},
  {name:"Gabon",code:"+241",iso:"ga",ph:"06 03 12 34"},
  {name:"Gambiya",code:"+220",iso:"gm",ph:"301 2345"},
  {name:"Germaniya",code:"+49",iso:"de",ph:"151 1234 5678"},
  {name:"Gana",code:"+233",iso:"gh",ph:"23 123 4567"},
  {name:"Gretsiya",code:"+30",iso:"gr",ph:"691 234 5678"},
  {name:"Grenada",code:"+1-473",iso:"gd",ph:"403 1234"},
  {name:"Gvatemala",code:"+502",iso:"gt",ph:"5123 4567"},
  {name:"Gvineya",code:"+224",iso:"gn",ph:"601 12 34 56"},
  {name:"Gvineya-Bisau",code:"+245",iso:"gw",ph:"955 012 345"},
  {name:"Gayana",code:"+592",iso:"gy",ph:"609 1234"},
  {name:"Gaiti",code:"+509",iso:"ht",ph:"34 10 1234"},
  {name:"Gonduras",code:"+504",iso:"hn",ph:"9123 4567"},
  {name:"Vengriya",code:"+36",iso:"hu",ph:"20 123 4567"},
  {name:"Islandiya",code:"+354",iso:"is",ph:"611 1234"},
  {name:"Hindiston",code:"+91",iso:"in",ph:"98765 43210"},
  {name:"Indoneziya",code:"+62",iso:"id",ph:"812 3456 7890"},
  {name:"Eron",code:"+98",iso:"ir",ph:"912 345 6789"},
  {name:"Iroq",code:"+964",iso:"iq",ph:"791 234 5678"},
  {name:"Irlandiya",code:"+353",iso:"ie",ph:"85 012 3456"},
  {name:"Isroil",code:"+972",iso:"il",ph:"50 123 4567"},
  {name:"Italiya",code:"+39",iso:"it",ph:"312 345 6789"},
  {name:"Yamayka",code:"+1-876",iso:"jm",ph:"210 1234"},
  {name:"Yaponiya",code:"+81",iso:"jp",ph:"90 1234 5678"},
  {name:"Iordaniya",code:"+962",iso:"jo",ph:"7 9012 3456"},
  {name:"Keniya",code:"+254",iso:"ke",ph:"712 123456"},
  {name:"Kiribati",code:"+686",iso:"ki",ph:"72001234"},
  {name:"Shimoliy Koreya",code:"+850",iso:"kp",ph:"191 123 4567"},
  {name:"Janubiy Koreya",code:"+82",iso:"kr",ph:"10 1234 5678"},
  {name:"Quvayt",code:"+965",iso:"kw",ph:"500 12345"},
  {name:"Laos",code:"+856",iso:"la",ph:"20 23 123 456"},
  {name:"Latviya",code:"+371",iso:"lv",ph:"2012 3456"},
  {name:"Livan",code:"+961",iso:"lb",ph:"71 123 456"},
  {name:"Lesoto",code:"+266",iso:"ls",ph:"5012 3456"},
  {name:"Liberiya",code:"+231",iso:"lr",ph:"77 012 3456"},
  {name:"Liviya",code:"+218",iso:"ly",ph:"91 1234567"},
  {name:"Lixtenshteyn",code:"+423",iso:"li",ph:"660 234 567"},
  {name:"Litva",code:"+370",iso:"lt",ph:"612 34567"},
  {name:"Lyuksemburg",code:"+352",iso:"lu",ph:"628 123 456"},
  {name:"Madagaskar",code:"+261",iso:"mg",ph:"32 12 345 67"},
  {name:"Malavi",code:"+265",iso:"mw",ph:"991 23 45 67"},
  {name:"Malayziya",code:"+60",iso:"my",ph:"12 345 6789"},
  {name:"Maldiv orollari",code:"+960",iso:"mv",ph:"771 2345"},
  {name:"Mali",code:"+223",iso:"ml",ph:"65 12 34 56"},
  {name:"Malta",code:"+356",iso:"mt",ph:"9696 1234"},
  {name:"Mavritaniya",code:"+222",iso:"mr",ph:"22 12 34 56"},
  {name:"Mavrikiy",code:"+230",iso:"mu",ph:"5251 2345"},
  {name:"Meksika",code:"+52",iso:"mx",ph:"222 123 4567"},
  {name:"Mikroneziya",code:"+691",iso:"fm",ph:"350 1234"},
  {name:"Moldova",code:"+373",iso:"md",ph:"621 12 345"},
  {name:"Monako",code:"+377",iso:"mc",ph:"6 12 34 56 78"},
  {name:"Mo'g'uliston",code:"+976",iso:"mn",ph:"8812 3456"},
  {name:"Chernogoriya",code:"+382",iso:"me",ph:"67 622 901"},
  {name:"Marokash",code:"+212",iso:"ma",ph:"650 123456"},
  {name:"Mozambik",code:"+258",iso:"mz",ph:"82 123 4567"},
  {name:"Myanma",code:"+95",iso:"mm",ph:"9 212 345 678"},
  {name:"Namibiya",code:"+264",iso:"na",ph:"81 123 4567"},
  {name:"Nauru",code:"+674",iso:"nr",ph:"555 1234"},
  {name:"Nepal",code:"+977",iso:"np",ph:"984 1234567"},
  {name:"Niderlandiya",code:"+31",iso:"nl",ph:"6 12345678"},
  {name:"Yangi Zelandiya",code:"+64",iso:"nz",ph:"21 123 4567"},
  {name:"Nikaragua",code:"+505",iso:"ni",ph:"8123 4567"},
  {name:"Niger",code:"+227",iso:"ne",ph:"93 12 34 56"},
  {name:"Nigeriya",code:"+234",iso:"ng",ph:"802 123 4567"},
  {name:"Shimoliy Makedoniya",code:"+389",iso:"mk",ph:"72 345 678"},
  {name:"Norvegiya",code:"+47",iso:"no",ph:"406 12 345"},
  {name:"Ummon",code:"+968",iso:"om",ph:"9212 3456"},
  {name:"Pokiston",code:"+92",iso:"pk",ph:"301 2345678"},
  {name:"Palau",code:"+680",iso:"pw",ph:"620 1234"},
  {name:"Falastin",code:"+970",iso:"ps",ph:"599 123 456"},
  {name:"Panama",code:"+507",iso:"pa",ph:"6123 4567"},
  {name:"Papua Yangi Gvineya",code:"+675",iso:"pg",ph:"7012 3456"},
  {name:"Paragvay",code:"+595",iso:"py",ph:"961 456789"},
  {name:"Peru",code:"+51",iso:"pe",ph:"912 345 678"},
  {name:"Filippin",code:"+63",iso:"ph",ph:"912 345 6789"},
  {name:"Polsha",code:"+48",iso:"pl",ph:"512 345 678"},
  {name:"Portugaliya",code:"+351",iso:"pt",ph:"912 345 678"},
  {name:"Qatar",code:"+974",iso:"qa",ph:"3312 3456"},
  {name:"Ruminiya",code:"+40",iso:"ro",ph:"712 034 567"},
  {name:"Ruanda",code:"+250",iso:"rw",ph:"720 123 456"},
  {name:"Sent-Kits va Nevis",code:"+1-869",iso:"kn",ph:"765 1234"},
  {name:"Sent-Lyusiya",code:"+1-758",iso:"lc",ph:"284 5678"},
  {name:"Sent-Vinsent",code:"+1-784",iso:"vc",ph:"430 1234"},
  {name:"Samoa",code:"+685",iso:"ws",ph:"72 12345"},
  {name:"San-Marino",code:"+378",iso:"sm",ph:"66 66 12 12"},
  {name:"San-Tome va Prinsipi",code:"+239",iso:"st",ph:"981 2345"},
  {name:"Saudiya Arabistoni",code:"+966",iso:"sa",ph:"50 123 4567"},
  {name:"Senegal",code:"+221",iso:"sn",ph:"70 123 45 67"},
  {name:"Serbiya",code:"+381",iso:"rs",ph:"60 1234567"},
  {name:"Seyshel orollari",code:"+248",iso:"sc",ph:"2 510 123"},
  {name:"Syerra-Leone",code:"+232",iso:"sl",ph:"25 123456"},
  {name:"Singapur",code:"+65",iso:"sg",ph:"9123 4567"},
  {name:"Slovakiya",code:"+421",iso:"sk",ph:"912 123 456"},
  {name:"Sloveniya",code:"+386",iso:"si",ph:"31 234 567"},
  {name:"Solomon orollari",code:"+677",iso:"sb",ph:"74 21234"},
  {name:"Somali",code:"+252",iso:"so",ph:"90 1234567"},
  {name:"Janubiy Afrika",code:"+27",iso:"za",ph:"71 123 4567"},
  {name:"Janubiy Sudan",code:"+211",iso:"ss",ph:"977 123 456"},
  {name:"Ispaniya",code:"+34",iso:"es",ph:"612 34 56 78"},
  {name:"Shri-Lanka",code:"+94",iso:"lk",ph:"71 234 5678"},
  {name:"Sudan",code:"+249",iso:"sd",ph:"91 123 1234"},
  {name:"Surinam",code:"+597",iso:"sr",ph:"741 2345"},
  {name:"Shvetsiya",code:"+46",iso:"se",ph:"70 123 45 67"},
  {name:"Shveytsariya",code:"+41",iso:"ch",ph:"78 123 45 67"},
  {name:"Suriya",code:"+963",iso:"sy",ph:"944 567 890"},
  {name:"Tayvan",code:"+886",iso:"tw",ph:"912 345 678"},
  {name:"Tanzaniya",code:"+255",iso:"tz",ph:"621 234 567"},
  {name:"Tailand",code:"+66",iso:"th",ph:"81 234 5678"},
  {name:"Sharqiy Timor",code:"+670",iso:"tl",ph:"7721 2345"},
  {name:"Togo",code:"+228",iso:"tg",ph:"90 12 34 56"},
  {name:"Tonga",code:"+676",iso:"to",ph:"771 5123"},
  {name:"Trinidad va Tobago",code:"+1-868",iso:"tt",ph:"291 1234"},
  {name:"Tunis",code:"+216",iso:"tn",ph:"20 123 456"},
  {name:"Turkiya",code:"+90",iso:"tr",ph:"532 123 45 67"},
  {name:"Tuvalu",code:"+688",iso:"tv",ph:"90 1234"},
  {name:"Uganda",code:"+256",iso:"ug",ph:"712 345678"},
  {name:"Ukraina",code:"+380",iso:"ua",ph:"50 123 4567"},
  {name:"BAA",code:"+971",iso:"ae",ph:"50 123 4567"},
  {name:"Urugvay",code:"+598",iso:"uy",ph:"94 231 234"},
  {name:"Venesuela",code:"+58",iso:"ve",ph:"412 1234567"},
  {name:"Vetnam",code:"+84",iso:"vn",ph:"91 234 56 78"},
  {name:"Yaman",code:"+967",iso:"ye",ph:"712 345 678"},
  {name:"Zambiya",code:"+260",iso:"zm",ph:"95 5123456"},
  {name:"Zimbabve",code:"+263",iso:"zw",ph:"71 234 5678"}
];

function getPhoneCountryName(c) {
  var key = 'phone_country.' + c.iso;
  var tr = window.UyaI18n && UyaI18n.t(key);
  if (tr && tr !== key) return tr;
  return c.name;
}

function countryMatchesSearch(c, filter) {
  if (!filter) return true;
  var f = filter.toLowerCase();
  if (getPhoneCountryName(c).toLowerCase().indexOf(f) !== -1) return true;
  if (c.code.toLowerCase().indexOf(f) !== -1) return true;
  if (c.iso.toLowerCase().indexOf(f) !== -1) return true;
  if (c.name.toLowerCase().indexOf(f) !== -1) return true;
  return false;
}

function toggleCountryList() {
  var dd = document.getElementById('country-dropdown');
  dd.classList.toggle('open');
  if (dd.classList.contains('open')) {
    document.getElementById('country-search').value = '';
    renderCountries('');
    document.getElementById('country-search').focus();
  }
}

function renderCountries(filter) {
  var list = document.getElementById('country-list');
  var f = (filter || '').trim();
  var html = '';
  countries.forEach(function(c) {
    if (!countryMatchesSearch(c, f)) return;
    var disp = getPhoneCountryName(c);
    var dispEsc = disp.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    html += '<div class="country-item" onclick="selectCountry(\'' + c.iso + '\',\'' + c.code + '\',\'' + c.ph.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + '\')">' +
      '<img src="https://flagcdn.com/w40/' + c.iso + '.png" alt="' + dispEsc + '">' +
      '<span>' + dispEsc + '</span>' +
      '<span class="cc">' + c.code + '</span></div>';
  });
  var nf = (window.UyaI18n && UyaI18n.t('common.not_found')) || 'Topilmadi';
  list.innerHTML = html || '<div style="padding:14px;text-align:center;color:var(--muted-fg)">' + nf + '</div>';
}

function countDigitsLeftOfCursor(str, cursorPos) {
  var end = cursorPos == null ? str.length : Math.min(cursorPos, str.length);
  var n = 0;
  for (var i = 0; i < end; i++) {
    if (/\d/.test(str[i])) n++;
  }
  return n;
}

function caretPosAfterDigitIndex(str, digitIndex) {
  if (digitIndex <= 0) return 0;
  var seen = 0;
  for (var i = 0; i < str.length; i++) {
    if (/\d/.test(str[i])) {
      seen++;
      if (seen === digitIndex) return i + 1;
    }
  }
  return str.length;
}

function formatNationalFallback(digits) {
  if (!digits) return '';
  var out = '';
  for (var i = 0; i < digits.length; i++) {
    if (i > 0 && i % 3 === 0) out += ' ';
    out += digits[i];
  }
  return out;
}

function stripLeadingDialCode(digits, dialText) {
  var d = String(dialText || '').replace(/\D/g, '');
  if (!d || !digits) return digits;
  if (digits.indexOf(d) === 0 && digits.length > d.length) return digits.slice(d.length);
  return digits;
}

function trimNationalDigitsToMaxPossible(digits, iso) {
  if (!digits) return '';
  if (digits.length > 24) digits = digits.slice(0, 24);
  var v = window.__validatePhoneNumberLength;
  var country = String(iso || 'uz').toUpperCase();
  if (!v) return digits.slice(0, Math.min(digits.length, 15));
  try {
    var L = digits.length;
    while (L > 0) {
      var r = v(digits.slice(0, L), country);
      if (r === 'INVALID_COUNTRY') return digits.slice(0, Math.min(digits.length, 15));
      if (r !== 'TOO_LONG') break;
      L--;
    }
    return digits.slice(0, L);
  } catch (e) {
    return digits.slice(0, Math.min(digits.length, 15));
  }
}

function formatNationalDigitsOnly(digits, iso) {
  if (!digits) return '';
  var Ay = window.__AsYouType;
  if (!Ay || !iso) return formatNationalFallback(digits);
  try {
    var formatter = new Ay(String(iso).toUpperCase());
    var result = '';
    for (var i = 0; i < digits.length; i++) {
      result = formatter.input(digits[i]);
    }
    return result;
  } catch (e) {
    return formatNationalFallback(digits);
  }
}

function formatNationalWithAsYouType(digitsIn, iso) {
  var digits = trimNationalDigitsToMaxPossible(digitsIn, iso);
  return formatNationalDigitsOnly(digits, iso);
}

function onPhoneNationalInput(e) {
  var input = e.target;
  if (!input || input.id !== 'phone-input') return;
  var digitsBefore = countDigitsLeftOfCursor(input.value, input.selectionStart != null ? input.selectionStart : input.value.length);
  var dialEl = document.getElementById('selected-code');
  var raw = input.value.replace(/\D/g, '');
  var stripped = stripLeadingDialCode(raw, dialEl ? dialEl.textContent : '');
  var iso = window.__selectedPhoneIso || 'uz';
  var digits = trimNationalDigitsToMaxPossible(stripped, iso);
  var formatted = formatNationalDigitsOnly(digits, iso);
  input.value = formatted;
  var idx = Math.min(digitsBefore, digits.length);
  var pos = caretPosAfterDigitIndex(formatted, idx);
  if (e && e.inputType === 'insertFromPaste') {
    pos = formatted.length;
  }
  requestAnimationFrame(function () {
    try {
      input.setSelectionRange(pos, pos);
    } catch (err) {}
  });
}

function selectCountry(iso, code, ph) {
  window.__selectedPhoneIso = iso;
  var flag = document.getElementById('selected-flag');
  var codeEl = document.getElementById('selected-code');
  var dd = document.getElementById('country-dropdown');
  var pi = document.getElementById('phone-input');
  if (flag) flag.src = 'https://flagcdn.com/w40/' + iso + '.png';
  if (codeEl) codeEl.textContent = code;
  if (pi) {
    pi.placeholder = UYA_PHONE_MASK_SHORT;
    if (pi.value) {
      var raw = pi.value.replace(/\D/g, '');
      var d = stripLeadingDialCode(raw, codeEl ? codeEl.textContent : '');
      pi.value = formatNationalWithAsYouType(d, iso);
    }
  }
  if (dd) dd.classList.remove('open');
}

document.addEventListener('DOMContentLoaded', function() {
  var search = document.getElementById('country-search');
  if (search) {
    search.addEventListener('input', function() { renderCountries(this.value); });
  }
  var phoneIn = document.getElementById('phone-input');
  if (phoneIn) {
    window.__selectedPhoneIso = window.__selectedPhoneIso || 'uz';
    phoneIn.addEventListener('input', onPhoneNationalInput);
  }
  var otpWrap = document.getElementById('phone-otp-inputs');
  if (otpWrap) {
    otpWrap.addEventListener('paste', function (e) {
      var raw = (e.clipboardData || window.clipboardData).getData('text') || '';
      var txt = raw.replace(/\D/g, '').slice(0, 6);
      if (txt.length < 6) return;
      e.preventDefault();
      var inputs = otpWrap.querySelectorAll('.phone-otp-digit');
      for (var i = 0; i < 6; i++) {
        if (inputs[i]) inputs[i].value = txt[i] || '';
      }
      if (inputs[5]) inputs[5].focus();
    });
    otpWrap.addEventListener('keydown', function (e) {
      if (e.target && e.target.classList.contains('phone-otp-digit')) phoneOtpKeydown(e);
    });
  }
  document.addEventListener('locale-changed', function() {
    var s = document.getElementById('country-search');
    var dd = document.getElementById('country-dropdown');
    if (s && dd && dd.classList.contains('open')) {
      renderCountries(s.value || '');
    }
  });
  document.addEventListener('click', function(e) {
    var dd = document.getElementById('country-dropdown');
    var sel = document.getElementById('country-select');
    if (dd && sel && !sel.contains(e.target) && !dd.contains(e.target)) {
      dd.classList.remove('open');
    }
  });
});

// ===== TYPE TOGGLE (Ijara/Sotish) =====
function toggleType(btn) {
  btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  var textSpan = document.getElementById('price-label-text');
  if (textSpan) {
    var purpose = btn.getAttribute('data-purpose');
    var isSale = purpose === 'sotish';
    var key = isSale ? 'submit.price_sale' : 'submit.price_rent';
    textSpan.textContent =
      (window.UyaI18n && UyaI18n.t(key)) ||
      (isSale ? 'Sotish narxi' : 'Oylik ijara narxi');
  }
  if (typeof window.saveSubmitDraft === 'function') window.saveSubmitDraft();
}

// ===== OPTION CARD SELECTION =====
function selectOption(card) {
  const parent = card.parentElement;
  parent.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  if (typeof window.saveSubmitDraft === 'function') window.saveSubmitDraft();
}

// ===== CURRENCY TOGGLE =====
document.addEventListener('click', function(e) {
  if (e.target.closest('.currency-toggle button')) {
    const btn = e.target.closest('.currency-toggle button');
    btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const priceInput = btn.closest('.price-row').querySelector('.form-input');
    if (priceInput) {
      var isUsd = btn.textContent.trim() === 'USD';
      var phKey = isUsd ? 'submit.price_placeholder_usd' : 'submit.price_placeholder_uzs';
      priceInput.placeholder =
        (window.UyaI18n && UyaI18n.t(phKey)) || (isUsd ? '300' : '2 500 000');
    }
    if (typeof window.saveSubmitDraft === 'function') window.saveSubmitDraft();
  }
});

// ===== CATEGORY PILLS =====
document.addEventListener('click', function(e) {
  if (e.target.closest('.cat-pill')) {
    const pill = e.target.closest('.cat-pill');
    const group = pill.closest('.category-pills');
    const scope = group || pill.parentElement;
    scope.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
  }
});

// ===== SUBMIT PAGE: STEP NAVIGATION =====
function goToStep(step, opts) {
  opts = opts || {};
  window.__submitCurrentStep = step;

  // Hide all steps
  document.querySelectorAll('.submit-step').forEach(s => s.style.display = 'none');
  const target = document.getElementById('step-' + step);
  if (target) target.style.display = 'block';

  // Update step indicators
  const circles = document.querySelectorAll('.step-circle');
  const lines = document.querySelectorAll('.step-line');
  const names = document.querySelectorAll('.step-name');

  circles.forEach(c => {
    const s = parseInt(c.getAttribute('data-step'));
    c.classList.remove('active', 'completed');
    c.innerHTML = s;
    if (s < step) {
      c.classList.add('completed');
      c.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
    }
    if (s === step) c.classList.add('active');
  });

  lines.forEach((l, i) => {
    l.classList.toggle('done', i < step - 1);
  });

  names.forEach((n, i) => {
    n.classList.toggle('active', i === step - 1);
  });

  if (!opts.noScroll) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (!opts.skipDraftSave && typeof window.saveSubmitDraft === 'function') {
    window.saveSubmitDraft();
  }
}

// ===== SUBMIT LISTING =====
function submitListing() {
  if (typeof window.clearSubmitDraft === 'function') window.clearSubmitDraft();

  if (window.UyaApi && UyaApi.isEnabled && UyaApi.isEnabled() && isLoggedIn()) {
    var payload = window.collectSubmitPayload ? window.collectSubmitPayload() : null;
    if (payload) {
      UyaApi.createListing(payload)
        .then(function () {
          if (window.UyaPlatform && UyaPlatform.syncUserFromApi) {
            return UyaPlatform.syncUserFromApi();
          }
        })
        .then(function () { showSubmitSuccessModal(); })
        .catch(function () {
          showNotification(
            (window.UyaI18n && UyaI18n.t('notifications.submit_failed')) || 'Не удалось опубликовать объявление',
            'error'
          );
        });
      return;
    }
  }

  showSubmitSuccessModal();
}

function showSubmitSuccessModal() {
  var overlay = document.createElement('div');
  overlay.className = 'success-overlay';
  var L = function(k) { return (window.UyaI18n && UyaI18n.t) ? UyaI18n.t(k) : k; };
  overlay.innerHTML = '<div class="success-modal">' +
    '<div class="success-icon"><svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/></svg></div>' +
    '<h2>' + L('submit.success_title') + '</h2>' +
    '<p>' + L('submit.success_text') + '</p>' +
    '<div class="success-actions">' +
    '<a href="index.html" class="btn btn-primary">' + L('submit.success_home') + '</a>' +
    '<a href="submit.html" class="btn btn-secondary">' + L('submit.success_again') + '</a>' +
    '</div></div>';
  document.body.appendChild(overlay);
  requestAnimationFrame(function () {
    overlay.classList.add('open');
  });
}

// ===== CHECK PENDING NOTIFICATION =====
document.addEventListener('DOMContentLoaded', function() {
  var msg = sessionStorage.getItem('kv_notify');
  if (msg) {
    sessionStorage.removeItem('kv_notify');
    showNotification(msg, 'error');
  }
});

// ===== AUTH GUARD FOR SUBMIT =====
function showNotification(msg, type, durationMs, multiline) {
  var existing = document.querySelector('.top-notification');
  if (existing) existing.remove();
  var el = document.createElement('div');
  el.className = 'top-notification ' + (type || 'error');
  if (multiline) el.classList.add('multiline');
  el.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg><span>' + msg + '</span>';
  document.body.appendChild(el);
  requestAnimationFrame(function() { el.classList.add('show'); });
  var ms = typeof durationMs === 'number' && durationMs >= 0 ? durationMs : 5000;
  setTimeout(function() {
    el.classList.remove('show');
    setTimeout(function() { el.remove(); }, 300);
  }, ms);
}

function showSocialAuthUnavailable(ev) {
  if (ev && ev.preventDefault) ev.preventDefault();
  var msg = (window.UyaI18n && UyaI18n.t)
    ? UyaI18n.t('notifications.social_auth_unavailable')
    : 'Сейчас регистрация через эти сервисы недоступна, скоро она будет добавлена. Пожалуйста, зарегистрируйтесь обычным способом.';
  showNotification(msg, 'error', 3000, true);
}

// ===== DEFAULT USER DATA =====
var defaultUser = {
  name: "Sardor",
  surname: "Karimov",
  email: "demo@uya.uz",
  phone: UYA_PHONE_MASK,
  password: "password123",
  joinDate: "2024-06-15",
  city: "Toshkent shahri",
  bio: "Ko'chmas mulk sohasida 3 yillik tajriba. Toshkentda ishonchli kvartiralar.",
  listings: [
    {id:1, title:"Zamonaviy 2 xonali kvartira Yunusobodda", type:"kvartira", purpose:"ijara", price:"3 500 000", currency:"UZS", rooms:2, bathrooms:1, area:65, floor:"5", maxFloor:"9", district:"Yunusobod tumani", province:"Toshkent shahri", neighborhood:"Bog'ishamol", address:"Navoiy ko'chasi, 15-uy, 42-xonadon", landmark:"Mega Planet yonida", metro:"Minor", condition:"euro", furniture:"furnished", audience:"family", description:"Zamonaviy va qulay kvartira. Yaxshi joylashgan, transport infratuzilmasi yaqin. Barcha sharoitlar yaratilgan. Yangi mebel va texnika. Uzoq muddatga ijara.", amenities:["Konditsioner","Wi-Fi","Kir yuvish mashinasi","Muzlatgich","Balkon","Lift","Parkovka","Issiq suv","Televizor","Gazplita"], nearby:["Supermarket","Maktab","Metro","Restoran"], status:"active", views:142, date:"2025-12-10", imageUrl:"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80"},
    {id:2, title:"Evro ta'mirli 3 xonali kvartira", type:"kvartira", purpose:"ijara", price:"5 200 000", currency:"UZS", rooms:3, bathrooms:2, area:85, floor:"7", maxFloor:"12", district:"Chilonzor tumani", province:"Toshkent shahri", neighborhood:"Chilonzor-6", address:"Bunyodkor ko'chasi, 42-uy, 18-xonadon", landmark:"Chilonzor metro yonida", metro:"Chilonzor", condition:"euro", furniture:"furnished", audience:"family", description:"Keng va yorug' kvartira. Evro ta'mir, yangi mebel. Chilonzor metrosiga 5 daqiqa yurish. Qulay infratuzilma.", amenities:["Konditsioner","Wi-Fi","Kir yuvish mashinasi","Muzlatgich","Balkon","Lift","Issiq suv","Televizor","Domofon","Xavfsizlik kamerasi"], nearby:["Supermarket","Metro","Dorixona","Park"], status:"active", views:89, date:"2026-01-05", imageUrl:"https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80"},
    {id:3, title:"Yangi uy Sergeli tumanida", type:"uy", purpose:"sotish", price:"85 000", currency:"USD", rooms:4, bathrooms:2, area:140, floor:"2", maxFloor:"2", district:"Sergeli tumani", province:"Toshkent shahri", neighborhood:"Sergeli-7", address:"Sergeli ko'chasi, 28-uy", landmark:"Sergeli bozori yaqinida", metro:"", condition:"good", furniture:"partial", audience:"family", description:"Yangi qurilgan ikki qavatli uy. Keng hovli, avtomobil uchun joy. Barcha kommunikatsiyalar ulangan.", amenities:["Konditsioner","Wi-Fi","Gazplita","Issiq suv","Parkovka","Bog' / Hovli","Temir eshik","Generator"], nearby:["Supermarket","Maktab","Masjid","Bozor"], status:"review", views:56, date:"2026-03-20", imageUrl:"https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&q=80"}
  ],
  saved: [
    {id:101, title:"Studio kvartira Minor metro yaqinida", price:"2 800 000", currency:"UZS", rooms:1, area:35, district:"Mirzo Ulug'bek tumani", imageUrl:"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80&auto=format&fit=crop"},
    {id:102, title:"Mebellangan 2 xonali Chilonzorda", price:"4 000 000", currency:"UZS", rooms:2, area:55, district:"Chilonzor tumani", imageUrl:"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80&auto=format&fit=crop"},
    {id:103, title:"4 xonali katta hovli uy", price:"120 000", currency:"USD", rooms:4, area:200, district:"Yunusobod tumani", imageUrl:"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80&auto=format&fit=crop"},
    {id:104, title:"Yangi binoda 1 xonali kvartira", price:"2 200 000", currency:"UZS", rooms:1, area:42, district:"Yakkasaroy tumani", imageUrl:"https://images.unsplash.com/photo-1615873968403-89e068629265?w=800&q=80&auto=format&fit=crop"}
  ],
  notifications: [
    {
      id: 1,
      i18nKey: 'profile.demo_notif_approved',
      params: { title: 'Zamonaviy 2 xonali kvartira Yunusobodda' },
      timeRel: 'hours',
      timeN: 2,
      read: false,
      type: 'success'
    },
    {
      id: 2,
      i18nKey: 'profile.demo_notif_message',
      params: { snippet: 'Salom, kvartira hali bandmi?' },
      timeRel: 'hours',
      timeN: 5,
      read: false,
      type: 'message'
    },
    {
      id: 3,
      i18nKey: 'profile.demo_notif_review',
      params: { title: 'Yangi uy Sergeli tumanida' },
      timeRel: 'days',
      timeN: 1,
      read: true,
      type: 'info'
    }
  ]
};

/** Demo notifications: text/time follow current UI language (see locales profile.demo_*). */
function trNotif(key) {
  return window.UyaI18n && typeof UyaI18n.t === 'function' ? UyaI18n.t(key) : key;
}
window.resolveNotificationText = function (n) {
  if (n && n.i18nKey) {
    var s = trNotif(n.i18nKey);
    if (n.params && typeof n.params === 'object') {
      Object.keys(n.params).forEach(function (k) {
        s = s.split('{' + k + '}').join(String(n.params[k]));
      });
    }
    return s;
  }
  return n && n.text ? n.text : '';
};
window.resolveNotificationTime = function (n) {
  if (!n) return '';
  if (n.timeRel === 'hours' && n.timeN != null) {
    return trNotif('profile.time_relative_hours').split('{n}').join(String(n.timeN));
  }
  if (n.timeRel === 'days' && n.timeN != null) {
    return trNotif('profile.time_relative_days').split('{n}').join(String(n.timeN));
  }
  if (n.timeRel === 'minutes' && n.timeN != null) {
    return trNotif('profile.time_relative_minutes').split('{n}').join(String(n.timeN));
  }
  return n.time || '';
};

function isLoggedIn() {
  if (window.UyaApi && UyaApi.isEnabled && UyaApi.isEnabled() && UyaApi.getToken()) return true;
  return localStorage.getItem('kv_logged_in') === 'true';
}

function getCurrentUser() {
  var userData = localStorage.getItem('kv_user');
  if (userData) {
    try {
      var user = JSON.parse(userData);
      if (user && typeof user.email === 'string' && /kvartiram\.uz/i.test(user.email)) {
        user.email = user.email.replace(/kvartiram\.uz/gi, 'uya.uz');
        localStorage.setItem('kv_user', JSON.stringify(user));
      }
      return user;
    } catch(e) {}
  }
  return null;
}

var KV_ACCOUNTS_KEY = 'kv_registered_accounts';

function normalizeAuthEmail(email) {
  return (email || '').trim().toLowerCase();
}

function parseRegisteredAccounts() {
  try {
    var raw = localStorage.getItem(KV_ACCOUNTS_KEY);
    if (!raw) return {};
    var o = JSON.parse(raw);
    return o && typeof o === 'object' ? o : {};
  } catch (e) {
    return {};
  }
}

function saveRegisteredAccounts(obj) {
  localStorage.setItem(KV_ACCOUNTS_KEY, JSON.stringify(obj));
}

function buildNewUserFromRegistration(firstName, lastName, email, phone, password) {
  var now = new Date();
  var y = now.getFullYear();
  var m = String(now.getMonth() + 1);
  var d = String(now.getDate());
  if (m.length === 1) m = '0' + m;
  if (d.length === 1) d = '0' + d;
  var em = email.trim();
  var key = normalizeAuthEmail(em);
  return {
    name: firstName.trim(),
    surname: lastName.trim(),
    email: em,
    phone: isMaskedPhoneValue(phone) ? UYA_PHONE_MASK : maskPhoneDisplay(phone),
    password: password,
    joinDate: y + '-' + m + '-' + d,
    city: '',
    bio: '',
    listings: [],
    saved: [],
    notifications: [],
    accountKey: key
  };
}

function registerNewUser(firstName, lastName, email, phone, password) {
  var acc = parseRegisteredAccounts();
  var em = normalizeAuthEmail(email);
  if (!String(firstName || '').trim() || !String(lastName || '').trim()) {
    return { ok: false, key: 'notifications.register_name_required' };
  }
  if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
    return { ok: false, key: 'notifications.register_email_invalid' };
  }
  if (!password || password.length < 8) {
    return { ok: false, key: 'notifications.register_pass_short' };
  }
  if (em === normalizeAuthEmail(defaultUser.email)) {
    return { ok: false, key: 'notifications.register_email_taken' };
  }
  if (acc[em]) {
    return { ok: false, key: 'notifications.register_email_taken' };
  }
  var user = buildNewUserFromRegistration(String(firstName), String(lastName), String(email), phone, password);
  acc[em] = { password: password, user: JSON.parse(JSON.stringify(user)) };
  saveRegisteredAccounts(acc);
  return { ok: true, user: user };
}

/** Keeps registered users’ data in sync across sessions (localStorage registry). */
window.persistRegisteredAccountUser = function (user) {
  if (!user || !user.accountKey) return;
  var acc = parseRegisteredAccounts();
  var key = user.accountKey;
  if (!acc[key]) return;
  acc[key].password = user.password;
  acc[key].user = JSON.parse(JSON.stringify(user));
  saveRegisteredAccounts(acc);
};

window.tryUpdateRegisteredUserEmail = function (user, newEmailTrimmed) {
  var next = (newEmailTrimmed || '').trim();
  var newKey = normalizeAuthEmail(next);
  if (!user.accountKey) {
    user.email = next || user.email;
    return { ok: true };
  }
  var oldKey = user.accountKey;
  if (!newKey || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newKey)) {
    return { ok: false, key: 'notifications.register_email_invalid' };
  }
  if (newKey === normalizeAuthEmail(defaultUser.email)) {
    return { ok: false, key: 'notifications.register_email_taken' };
  }
  if (oldKey === newKey) {
    user.email = next;
    return { ok: true };
  }
  var acc = parseRegisteredAccounts();
  if (acc[newKey]) {
    return { ok: false, key: 'notifications.register_email_taken' };
  }
  if (!acc[oldKey]) {
    user.email = next;
    user.accountKey = newKey;
    return { ok: true };
  }
  acc[newKey] = acc[oldKey];
  delete acc[oldKey];
  user.email = next;
  user.accountKey = newKey;
  acc[newKey].password = user.password;
  acc[newKey].user = JSON.parse(JSON.stringify(user));
  saveRegisteredAccounts(acc);
  return { ok: true };
};

window.removeRegisteredAccount = function (accountKey) {
  if (!accountKey) return;
  var acc = parseRegisteredAccounts();
  if (acc[accountKey]) {
    delete acc[accountKey];
    saveRegisteredAccounts(acc);
  }
};

function mapApiUserToLocal(apiUser) {
  if (!apiUser) return null;
  return {
    name: apiUser.first_name || '',
    surname: apiUser.last_name || '',
    email: apiUser.email,
    phone: maskPhoneDisplay(apiUser.phone),
    joinDate: (apiUser.date_joined || '').slice(0, 10),
    city: apiUser.city || '',
    bio: apiUser.bio || '',
    listings: [],
    saved: [],
    notifications: [],
    apiId: apiUser.id
  };
}

function loginUser(email, password) {
  var em = normalizeAuthEmail(email);
  if (window.UyaApi && UyaApi.isEnabled && UyaApi.isEnabled()) {
    return UyaApi.login(em, password)
      .then(function () {
        if (window.UyaPlatform && UyaPlatform.syncUserFromApi) {
          return UyaPlatform.syncUserFromApi().then(function () { return true; });
        }
        return true;
      })
      .catch(function () { return false; });
  }
  if (em === normalizeAuthEmail(defaultUser.email) && password === defaultUser.password) {
    localStorage.setItem('kv_logged_in', 'true');
    localStorage.setItem('kv_user', JSON.stringify(defaultUser));
    return true;
  }
  var acc = parseRegisteredAccounts();
  var row = acc[em];
  if (row && row.password === password && row.user) {
    var u = JSON.parse(JSON.stringify(row.user));
    u.password = row.password;
    if (!u.accountKey) u.accountKey = em;
    localStorage.setItem('kv_logged_in', 'true');
    localStorage.setItem('kv_user', JSON.stringify(u));
    return true;
  }
  return false;
}

function logoutUser() {
  if (window.UyaApi && UyaApi.clearTokens) UyaApi.clearTokens();
  localStorage.removeItem('kv_logged_in');
  localStorage.removeItem('kv_user');
  localStorage.removeItem('uya_use_api');
  window.location.href = 'index.html';
}

// ===== AUTH FORM SUBMIT =====
document.addEventListener('DOMContentLoaded', function() {
  // Wire up login button
  var authSubmitBtn = document.querySelector('#auth-main .auth-submit');
  if (authSubmitBtn) {
    authSubmitBtn.addEventListener('click', function(e) {
      e.preventDefault();
      var emailInput = document.querySelector('#auth-main input[type="email"]');
      var passInput = document.querySelector('#auth-main input.form-input.has-eye') ||
        document.querySelector('#auth-main input[type="password"]');
      if (!emailInput || !passInput) return;
      var email = emailInput.value.trim();
      var password = passInput.value;
      if (!email || !password) {
        showNotification((window.UyaI18n && UyaI18n.t('notifications.fill_required')) || 'Email va parolni kiriting', 'error');
        return;
      }
      Promise.resolve(loginUser(email, password)).then(function (ok) {
        if (ok) {
          var u = getCurrentUser();
          var nm = u && u.name ? u.name : '';
          var wl = (window.UyaI18n && UyaI18n.t('notifications.welcome')) || 'Xush kelibsiz';
          showNotification(wl + (nm ? ', ' + nm + '!' : '!'), 'success');
          var redirect = sessionStorage.getItem('kv_redirect') || 'index.html';
          sessionStorage.removeItem('kv_redirect');
          setTimeout(function () { window.location.href = redirect; }, 800);
        } else {
          showNotification(
            (window.UyaI18n && UyaI18n.t('notifications.wrong_credentials')) || "Email yoki parol noto'g'ri",
            'error'
          );
        }
      });
    });
  }

  var regSubmitBtn = document.querySelector('#auth-register .auth-submit');
  if (regSubmitBtn) {
    regSubmitBtn.addEventListener('click', function (e) {
      e.preventDefault();
      var root = document.getElementById('auth-register');
      if (!root) return;
      var t = function (k) {
        return (window.UyaI18n && UyaI18n.t) ? UyaI18n.t(k) : k;
      };
      var textInputs = root.querySelectorAll('.register-row input[type="text"]');
      var firstName = textInputs[0] ? textInputs[0].value : '';
      var lastName = textInputs[1] ? textInputs[1].value : '';
      var emailInp = root.querySelector('input[type="email"]');
      var telInp = root.querySelector('input[type="tel"]');
      var passes = root.querySelectorAll('input.form-input.has-eye');
      var pass1 = passes[0] ? passes[0].value : '';
      var pass2 = passes[1] ? passes[1].value : '';
      var terms = root.querySelector('.terms-check input[type="checkbox"]');
      if (!terms || !terms.checked) {
        showNotification(t('notifications.register_terms'), 'error');
        return;
      }
      if (pass1 !== pass2) {
        showNotification(t('notifications.register_pass_mismatch'), 'error');
        return;
      }
      var emailVal = emailInp ? emailInp.value.trim() : '';
      var phoneVal = UYA_PHONE_MASK;

      function afterRegister(userName) {
        var wl = t('notifications.welcome');
        showNotification(wl + (userName ? ', ' + userName + '!' : '!'), 'success');
        var redirect = sessionStorage.getItem('kv_redirect') || 'profile.html';
        sessionStorage.removeItem('kv_redirect');
        setTimeout(function () { window.location.href = redirect; }, 800);
      }

      if (window.UyaApi && UyaApi.isEnabled && UyaApi.isEnabled()) {
        UyaApi.registerAndLogin({
          email: emailVal,
          password: pass1,
          password_confirm: pass2,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
        })
          .then(function () {
            if (window.UyaPlatform && UyaPlatform.syncUserFromApi) {
              return UyaPlatform.syncUserFromApi();
            }
          })
          .then(function (u) {
            afterRegister(u && u.name ? u.name : firstName.trim());
          })
          .catch(function (err) {
            var msg = (err && err.data && err.data.email && err.data.email[0]) || t('notifications.register_email_taken');
            showNotification(msg, 'error');
          });
        return;
      }

      var res = registerNewUser(firstName, lastName, emailVal, phoneVal, pass1);
      if (!res.ok) {
        showNotification(t(res.key), 'error');
        return;
      }
      localStorage.setItem('kv_logged_in', 'true');
      localStorage.setItem('kv_user', JSON.stringify(res.user));
      afterRegister(res.user.name);
    });
  }

  // If already logged in and on auth page, redirect
  if (isLoggedIn() && window.location.pathname.indexOf('auth.html') !== -1) {
    window.location.href = 'profile.html';
  }
});

// ===== DYNAMIC NAVBAR UPDATE =====
function updateNavbarAuth() {
  if (!isLoggedIn()) return;
  var user = getCurrentUser();
  if (!user) return;
  var L = function(k) { return (window.UyaI18n && UyaI18n.t) ? UyaI18n.t(k) : k; };
  var initials = (user.name[0] + user.surname[0]).toUpperCase();
  var unreadCount = user.notifications ? user.notifications.filter(function(n){return !n.read}).length : 0;

  // Desktop navbar: replace "Kirish" button
  document.querySelectorAll('.nav-actions').forEach(function(actions) {
    var authBtn = actions.querySelector('a[href="auth.html"]');
    if (!authBtn) return;

    // Create notification bell
    var bellHtml = '<div class="nav-bell">' +
      '<button class="icon-btn" onclick="toggleNotifPanel()" aria-label="' + L('nav_user.notifications').replace(/"/g, '&quot;') + '">' +
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>' +
      (unreadCount > 0 ? '<span class="bell-badge">' + unreadCount + '</span>' : '') +
      '</button>' +
      '<div class="notif-panel" id="notif-panel">' +
      '<div class="notif-header"><span>' + L('nav_user.notifications') + '</span>' +
      (unreadCount > 0 ? '<button class="notif-mark-read" onclick="markAllRead()">' + L('nav_user.mark_read') + '</button>' : '') +
      '</div>' +
      '<div class="notif-list">' +
      (user.notifications || []).map(function(n) {
        var icon = n.type === 'success' ? '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/></svg>'
          : n.type === 'message' ? '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>'
          : '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';
        var notifBody =
          typeof window.resolveNotificationText === 'function' ? window.resolveNotificationText(n) : (n.text || '');
        var notifWhen =
          typeof window.resolveNotificationTime === 'function' ? window.resolveNotificationTime(n) : (n.time || '');
        return '<div class="notif-item' + (n.read ? '' : ' unread') + ' notif-' + n.type + '">' +
          '<div class="notif-icon">' + icon + '</div>' +
          '<div class="notif-body"><div class="notif-text">' + notifBody + '</div><div class="notif-time">' + notifWhen + '</div></div></div>';
      }).join('') +
      ((!user.notifications || user.notifications.length === 0) ? '<div class="notif-empty">' + L('nav_user.notif_empty') + '</div>' : '') +
      '</div></div></div>';

    // Create user dropdown
    var dropdownHtml = '<div class="user-dropdown">' +
      '<button class="user-trigger" onclick="toggleUserMenu()">' +
      '<div class="user-avatar-sm">' + initials + '</div>' +
      '<span class="user-trigger-name">' + user.name + '</span>' +
      '<svg class="user-trigger-arrow" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>' +
      '</button>' +
      '<div class="user-menu" id="user-menu">' +
      '<div class="user-menu-header">' +
      '<div class="user-avatar-md">' + initials + '</div>' +
      '<div><div class="um-name">' + user.name + ' ' + user.surname + '</div>' +
      '<div class="um-email">' + user.email + '</div></div></div>' +
      '<div class="user-menu-sep"></div>' +
      '<a href="profile.html#profile" class="user-menu-item"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg> ' + L('nav_user.my_profile') + '</a>' +
      '<a href="profile.html#listings" class="user-menu-item"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/></svg> ' + L('nav_user.my_listings') + '</a>' +
      '<a href="profile.html#saved" class="user-menu-item"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/></svg> ' + L('nav_user.saved_ads') + '</a>' +
      '<a href="profile.html#settings" class="user-menu-item"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg> ' + L('nav_user.settings') + '</a>' +
      '<div class="user-menu-sep"></div>' +
      '<button class="user-menu-item logout" onclick="logoutUser()"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg> ' + L('nav_user.logout') + '</button>' +
      '</div></div>';

    authBtn.outerHTML = bellHtml + dropdownHtml;
  });

  // Mobile bottom nav: update profile link
  document.querySelectorAll('.bn-item').forEach(function(item) {
    if (item.getAttribute('href') === 'auth.html') {
      item.setAttribute('href', 'profile.html');
      var span = item.querySelector('span');
      if (span) span.textContent = (window.UyaI18n && UyaI18n.t('bn.profile')) || 'Profil';
    }
  });
}

function toggleUserMenu() {
  var menu = document.getElementById('user-menu');
  if (menu) menu.classList.toggle('open');
  // Close notif panel
  var notif = document.getElementById('notif-panel');
  if (notif) notif.classList.remove('open');
}

function toggleNotifPanel() {
  var panel = document.getElementById('notif-panel');
  if (panel) panel.classList.toggle('open');
  // Close user menu
  var menu = document.getElementById('user-menu');
  if (menu) menu.classList.remove('open');
}

function markAllRead() {
  var user = getCurrentUser();
  if (user && user.notifications) {
    user.notifications.forEach(function(n) { n.read = true; });
    localStorage.setItem('kv_user', JSON.stringify(user));
    if (typeof window.persistRegisteredAccountUser === 'function') window.persistRegisteredAccountUser(user);
    // Update UI
    var badge = document.querySelector('.bell-badge');
    if (badge) badge.remove();
    document.querySelectorAll('.notif-item.unread').forEach(function(el) { el.classList.remove('unread'); });
    var markBtn = document.querySelector('.notif-mark-read');
    if (markBtn) markBtn.remove();
  }
}

// Close dropdowns on outside click
document.addEventListener('click', function(e) {
  if (!e.target.closest('.user-dropdown')) {
    var menu = document.getElementById('user-menu');
    if (menu) menu.classList.remove('open');
  }
  if (!e.target.closest('.nav-bell')) {
    var panel = document.getElementById('notif-panel');
    if (panel) panel.classList.remove('open');
  }
});

// updateNavbarAuth called from i18n.js after locale applied

// ===== AUTH GUARD FOR SUBMIT =====
function guardSubmit(e) {
  if (!isLoggedIn()) {
    e.preventDefault();
    sessionStorage.setItem('kv_notify', (window.UyaI18n && UyaI18n.t('notifications.login_required')) || "E'lon berish uchun avval tizimga kiring!");
    sessionStorage.setItem('kv_redirect', 'submit.html');
    window.location.href = 'auth.html';
    return false;
  }
}

document.addEventListener('click', function(e) {
  var link = e.target.closest('a[href="submit.html"], a[href="./submit.html"]');
  if (link) guardSubmit(e);
});

// ===== TAB BUTTONS =====
document.addEventListener('click', function(e) {
  if (e.target.closest('.tab-btn')) {
    const btn = e.target.closest('.tab-btn');
    btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
});

// ===== PRICE FORMAT (auto-space thousands, max 10 billion) =====
document.addEventListener('input', function(e) {
  if (!e.target.classList.contains('price-format')) return;
  var raw = e.target.value.replace(/\s/g, '').replace(/\D/g, '');
  var num = parseInt(raw) || 0;
  if (num > 10000000000) num = 10000000000;
  raw = num ? String(num) : '';
  var pos = e.target.selectionStart;
  var oldLen = e.target.value.length;
  e.target.value = raw ? raw.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '';
  var newLen = e.target.value.length;
  e.target.setSelectionRange(pos + (newLen - oldLen), pos + (newLen - oldLen));
});

// ===== COUNT-UP ANIMATION =====
function animateCountUp() {
  document.querySelectorAll('[data-count]').forEach(function(el) {
    if (el.dataset.counted) return;
    var inHeroFloat =
      el.closest &&
      el.closest('.hero .float-card, .hero .float-rating');
    var rect = el.getBoundingClientRect();
    if (!inHeroFloat && (rect.top > window.innerHeight || rect.bottom < 0)) return;
    el.dataset.counted = '1';
    var target = parseFloat(el.dataset.count);
    var suffix = el.dataset.suffix || '';
    var decimals = parseInt(el.dataset.decimal) || 0;
    var duration = 2000;
    var start = 0;
    var startTime = null;
    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var ease = 1 - Math.pow(1 - progress, 3);
      var current = start + (target - start) * ease;
      if (decimals > 0) {
        el.textContent = current.toFixed(decimals) + suffix;
      } else {
        el.textContent = Math.floor(current).toLocaleString('ru-RU').replace(/,/g, ' ') + suffix;
      }
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}
window.addEventListener('scroll', animateCountUp);

// ===== METRO PILLS =====
document.addEventListener('click', function(e) {
  if (e.target.closest('.metro-pill')) {
    e.target.closest('.metro-pill').classList.toggle('active');
  }
});

// ===== CUSTOM SELECT =====
function initCustomSelects() {
  var arrow = '<svg class="cs-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>';

  function optionValueFromEl(el) {
    if (!el || !el.getAttribute) return '';
    var a = el.getAttribute('value');
    if (a !== null) return a;
    return el.textContent || '';
  }

  document.querySelectorAll('select:not([data-cs-done])').forEach(function(sel) {
    // Skip selects inside custom-select (already converted) or hidden ones
    if (sel.closest('.custom-select') || sel.offsetParent === null && !sel.closest('.submit-step')) return;
    sel.setAttribute('data-cs-done', '1');

    var wrap = document.createElement('div');
    wrap.className = 'custom-select';

    // Build options from original select
    var options = [];
    var groups = [];
    Array.from(sel.children).forEach(function(child) {
      if (child.tagName === 'OPTGROUP') {
        groups.push({label: child.label, options: Array.from(child.children).map(function(o) { return {value: optionValueFromEl(o), text: o.textContent}; })});
      } else {
        options.push({value: optionValueFromEl(child), text: child.textContent, selected: child.selected});
      }
    });

    var selectedText = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : '';
    var hasMany = sel.options.length > 8;

    // Trigger button
    var trigger = document.createElement('div');
    trigger.className = 'custom-select-trigger';
    trigger.setAttribute('tabindex', '0');
    trigger.innerHTML = '<span class="cs-text">' + selectedText + '</span>' + arrow;

    // Panel
    var panel = document.createElement('div');
    panel.className = 'custom-select-panel';

    var panelHTML = '';
    if (hasMany) {
      var csPh = (window.UyaI18n && UyaI18n.t('common.cs_search')) || 'Qidirish...';
      panelHTML += '<input type="text" class="cs-search" placeholder="' + csPh.replace(/"/g, '&quot;') + '">';
    }
    panelHTML += '<div class="cs-options">';

    // Flat options
    options.forEach(function(o, i) {
      var cls = (sel.selectedIndex === i) ? ' selected' : '';
      panelHTML += '<div class="cs-option' + cls + '" data-value="' + o.value + '">' + o.text + '</div>';
    });

    // Grouped options
    var flatIdx = options.length;
    groups.forEach(function(g) {
      panelHTML += '<div class="cs-optgroup">' + g.label + '</div>';
      g.options.forEach(function(o) {
        var cls = (sel.value === o.value) ? ' selected' : '';
        panelHTML += '<div class="cs-option' + cls + '" data-value="' + o.value + '">' + o.text + '</div>';
        flatIdx++;
      });
    });

    panelHTML += '</div>';
    panel.innerHTML = panelHTML;

    // Insert into DOM
    sel.style.display = 'none';
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(trigger);
    wrap.appendChild(panel);
    wrap.appendChild(sel);

    // Toggle panel
    trigger.addEventListener('click', function(e) {
      e.stopPropagation();
      // Close all others
      document.querySelectorAll('.custom-select-panel.open').forEach(function(p) {
        if (p !== panel) { p.classList.remove('open'); p.parentElement.querySelector('.custom-select-trigger').classList.remove('open'); }
      });
      var isOpen = panel.classList.toggle('open');
      trigger.classList.toggle('open', isOpen);

      if (isOpen) {
        // Check if should open above
        var rect = wrap.getBoundingClientRect();
        var spaceBelow = window.innerHeight - rect.bottom;
        if (spaceBelow < 260 && rect.top > 260) {
          panel.classList.add('above');
        } else {
          panel.classList.remove('above');
        }

        // Focus search
        var search = panel.querySelector('.cs-search');
        if (search) { search.value = ''; search.focus(); filterOptions(''); }

        // Scroll to selected
        var selOpt = panel.querySelector('.cs-option.selected');
        if (selOpt) selOpt.scrollIntoView({block:'nearest'});
      }
    });

    // Keyboard
    trigger.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trigger.click(); }
      if (e.key === 'Escape') { panel.classList.remove('open'); trigger.classList.remove('open'); }
    });

    // Option click
    panel.addEventListener('click', function(e) {
      var opt = e.target.closest('.cs-option');
      if (!opt) return;
      panel.querySelectorAll('.cs-option').forEach(function(o) { o.classList.remove('selected'); });
      opt.classList.add('selected');
      trigger.querySelector('.cs-text').textContent = opt.textContent;
      trigger.querySelector('.cs-text').classList.remove('placeholder');
      sel.value = opt.getAttribute('data-value');
      sel.dispatchEvent(new Event('change', {bubbles: true}));
      panel.classList.remove('open');
      trigger.classList.remove('open');
    });

    // Search filter
    var searchInput = panel.querySelector('.cs-search');
    function filterOptions(q) {
      var lower = q.toLowerCase();
      panel.querySelectorAll('.cs-option').forEach(function(o) {
        var match = o.textContent.toLowerCase().indexOf(lower) !== -1;
        o.style.display = match ? '' : 'none';
      });
      panel.querySelectorAll('.cs-optgroup').forEach(function(g) {
        var next = g.nextElementSibling;
        var hasVisible = false;
        while (next && !next.classList.contains('cs-optgroup')) {
          if (next.classList.contains('cs-option') && next.style.display !== 'none') hasVisible = true;
          next = next.nextElementSibling;
        }
        g.style.display = hasVisible ? '' : 'none';
      });
      // Empty state
      var anyVisible = panel.querySelector('.cs-option:not([style*="display: none"])');
      var empty = panel.querySelector('.cs-empty');
      if (!anyVisible && !empty) {
        var em = document.createElement('div');
        em.className = 'cs-empty';
        em.textContent = (window.UyaI18n && UyaI18n.t('common.not_found')) || 'Topilmadi';
        panel.querySelector('.cs-options').appendChild(em);
      } else if (anyVisible && empty) {
        empty.remove();
      }
    }
    if (searchInput) {
      searchInput.addEventListener('input', function() { filterOptions(this.value); });
      searchInput.addEventListener('click', function(e) { e.stopPropagation(); });
    }
  });
}

// Close all custom selects on outside click
document.addEventListener('click', function(e) {
  if (!e.target.closest('.custom-select')) {
    document.querySelectorAll('.custom-select-panel.open').forEach(function(p) {
      p.classList.remove('open');
      p.parentElement.querySelector('.custom-select-trigger').classList.remove('open');
    });
  }
});

/** Sync custom-select trigger/panel after programmatic native <select> changes (e.g. draft restore). */
function syncCustomSelectUI(sel) {
  if (!sel) return;
  var wrap = sel.closest('.custom-select');
  if (!wrap) return;
  var triggerSpan = wrap.querySelector('.custom-select-trigger .cs-text');
  var panel = wrap.querySelector('.custom-select-panel');
  if (!triggerSpan || !panel) return;
  var cur = sel.options[sel.selectedIndex];
  var display = cur ? cur.textContent : '';
  triggerSpan.textContent = display;
  var val = sel.value;
  panel.querySelectorAll('.cs-option').forEach(function (optEl) {
    var dv = optEl.getAttribute('data-value');
    optEl.classList.toggle('selected', dv === val || optEl.textContent === display);
  });
}

window.initCustomSelects = initCustomSelects;
window.updateNavbarAuth = updateNavbarAuth;
window.syncCustomSelectUI = syncCustomSelectUI;
window.animateCountUp = animateCountUp;

document.addEventListener('i18n-ready', function() {
  animateCountUp();
}, { once: true });

document.addEventListener('DOMContentLoaded', function () {
  setTimeout(function () {
    animateCountUp();
  }, 0);
});

// Heavy JS-rendered pages (profile, listing) re-apply translated strings via
// a per-page rerender hook (window.UyaPageRerender) so we avoid the costly
// full reload + 2 MB seed re-fetch that used to happen on every language switch.
// Pages without a hook fall back to reload() so we never leave stale text.
window.addEventListener('locale-changed', function (e) {
  if (!e.detail || !e.detail.userInitiated) return;
  var page = document.body && document.body.getAttribute('data-page');
  if (page !== 'profile' && page !== 'listing') return;
  if (typeof window.UyaPageRerender === 'function') {
    try { window.UyaPageRerender(); return; } catch (err) { console.error(err); }
  }
  window.location.reload();
});
