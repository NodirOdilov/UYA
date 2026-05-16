/**
 * Generates frontend/data/seed-users.json and seed-listings.json.
 * Run: node scripts/generate-seed-data.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../..');
const dataDir = path.join(root, 'frontend', 'data');

const USER_COUNT = 758;
const LISTING_COUNT = 1287;
/** 529 users × 2 + 229 users × 1 = 1287 */
const USERS_WITH_TWO_LISTINGS = 529;

/**
 * Two pools so listing photos match building type: kvartira/studiya → apartment blocks & flat interiors;
 * uy → detached houses, villas, suburban exteriors (no high-rise mix-ups).
 */
const APARTMENT_IMAGE_POOL = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'property-image-pool-apartment.json'), 'utf8')
);
const HOUSE_IMAGE_POOL = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'property-image-pool-house.json'), 'utf8')
);

function propertyImageUrl(slug) {
  return `https://images.unsplash.com/${slug}?w=1200&q=80&auto=format&fit=crop`;
}

/** FNV-1a-ish spread so neighbouring listing ids don't share the same hero photo as often. */
function strHash32(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Five distinct photos per listing; pool by type.
 * Salt mixes owner + district so one page of search results repeats the same Unsplash hero less often.
 */
function listingGalleryUrls(listingId, type, ownerId, district) {
  const PROPERTY_IMAGE_POOL = type === 'uy' ? HOUSE_IMAGE_POOL : APARTMENT_IMAGE_POOL;
  const n = PROPERTY_IMAGE_POOL.length;
  if (n < 5) throw new Error('Each property-image-pool-*.json must list at least 5 image slugs');
  const salt =
    strHash32(ownerId ?? '') ^
    strHash32(district ?? '') ^
    Math.imul(listingId, 747796405);
  const mix = (Math.imul(listingId, 2654435761) + salt) >>> 0;
  const slugs = [];
  const used = new Set();
  for (let step = 0; step < 5; step++) {
    let idx = (mix + step * 101 + Math.imul(step * step, 31)) % n;
    if (used.has(idx)) {
      let j = (idx + 1) % n;
      let guard = 0;
      while (used.has(j) && guard < n) {
        j = (j + 1) % n;
        guard += 1;
      }
      idx = j;
    }
    used.add(idx);
    slugs.push(PROPERTY_IMAGE_POOL[idx]);
  }
  return slugs.map(propertyImageUrl);
}

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = [
  'Sardor',
  'Javohir',
  'Dilshod',
  'Ulug‘bek',
  'Bobur',
  'Shohjahon',
  'Azizbek',
  'Jasurbek',
  'Temur',
  'Rustam',
  'Farhod',
  'Oybek',
  'Mirzo',
  'Alisher',
  'Behzod',
  'Sanjar',
  'Nodir',
  'Qobil',
  'Islom',
  'Ilhom',
  'Madina',
  'Zilola',
  'Dilnoza',
  'Shahnoza',
  'Nilufar',
  'Sevinch',
  'Gulnora',
  'Zarina',
  'Malika',
  'Rano',
  'Aziza',
  'Lola',
  'Durdona',
  'Mushtariy',
  'Nozima',
  'Shirin',
  'Marjona',
  'Umida',
  'Rukhshona',
  'Zuhra',
];

const LAST = [
  'Karimov',
  'Toshmatov',
  'Saidov',
  'Rahimov',
  'Usmonov',
  'Yuldashev',
  'Tursunov',
  'Ismoilov',
  'Abdullayev',
  'Qodirov',
  'Nazarov',
  'Mirzayev',
  'Sultonov',
  'Alimov',
  'Ergashev',
  'Hamidov',
  'Vohidov',
  'Zokirov',
  'Razzakov',
  'Sobirov',
  'Hasanova',
  'Yusupova',
  'Rahimova',
  'Toshmatova',
  'Karimova',
  'Usmonova',
  'Mirzayeva',
  'Tursunova',
  'Ismoilova',
  'Alimova',
  'Saidova',
  'Qodirova',
  'Yuldasheva',
  'Nazarova',
  'Abdullayeva',
  'Niyazova',
  'Shukurova',
  'Ergasheva',
  'Vohidova',
  'Zokirova',
];

const DISTRICTS = [
  { d: "Yunusobod tumani", p: 'Toshkent shahri', metro: 'Minor' },
  { d: "Chilonzor tumani", p: 'Toshkent shahri', metro: 'Chilonzor' },
  { d: "Mirzo Ulug'bek tumani", p: 'Toshkent shahri', metro: 'Minor' },
  { d: "Yakkasaroy tumani", p: 'Toshkent shahri', metro: "G'anji" },
  { d: 'Mirobod tumani', p: 'Toshkent shahri', metro: 'Tinchlik' },
  { d: 'Olmazor tumani', p: 'Toshkent shahri', metro: 'Beruniy' },
  { d: 'Sergeli tumani', p: 'Toshkent shahri', metro: '' },
  { d: 'Shayxontohur tumani', p: 'Toshkent shahri', metro: 'Xalqlar dostligi' },
  { d: 'Bektemir tumani', p: 'Toshkent shahri', metro: '' },
  { d: 'Zangiota tumani', p: 'Toshkent viloyati', metro: '' },
  { d: 'Nurafshon shahri', p: 'Toshkent viloyati', metro: '' },
  { d: 'Chirchiq shahri', p: 'Toshkent viloyati', metro: '' },
  { d: 'Angren shahri', p: 'Toshkent viloyati', metro: '' },
  { d: 'Bekobod shahri', p: 'Toshkent viloyati', metro: '' },
  { d: 'Ohangaron shahri', p: 'Toshkent viloyati', metro: '' },
];

const STREETS = [
  "Navoiy ko'chasi",
  "Amir Temur ko'chasi",
  "Buyuk Ipak Yo'li ko'chasi",
  "Shota Rustaveli ko'chasi",
  "Bunyodkor ko'chasi",
  "Beruniy ko'chasi",
  "Shahrisabz ko'chasi",
  "Bo'stonsodiq ko'chasi",
  "Sergeli ko'chasi",
  "Do'slik ko'chasi",
  "Islom Karimov ko'chasi",
  "Yangi Sergeli ko'chasi",
];

const LANDMARKS = [
  'Metro yaqinida',
  'Bozor yonida',
  'Park ro‘parasida',
  'Universitet yaqinida',
  'Maktab atrofida',
  'Tinch mahalla',
  'Avtobus bekatlari yaqin',
];

/**
 * Amenities are split by building type so listing photos and feature chips agree:
 * apartment blocks get Lift/Balkon/Domofon; private houses (xovli) get Hovli/Garaj/Generator
 * and never Lift (one-storey courtyard homes don't have elevators).
 */
const APARTMENT_AMENITY_SETS = [
  ['Konditsioner', 'Wi-Fi', 'Balkon', 'Lift'],
  ['Wi-Fi', 'Konditsioner', 'Televizor'],
  ['Lift', 'Parkovka', 'Wi-Fi'],
  ['Konditsioner', 'Issiq suv', 'Wi-Fi'],
  ['Balkon', 'Wi-Fi', 'Konditsioner'],
  ['Wi-Fi', 'Lift', 'Interkom'],
  ['Konditsioner', 'Lift', 'Domofon'],
];

const HOUSE_AMENITY_SETS = [
  ['Hovli', 'Parkovka', 'Konditsioner', 'Wi-Fi'],
  ['Hovli', 'Garaj', 'Generator'],
  ['Hovli', 'Wi-Fi', 'Issiq suv'],
  ['Parkovka', 'Hovli', 'Konditsioner', 'Generator'],
  ['Hovli', 'Bog', 'Wi-Fi'],
  ['Parkovka', 'Garaj', 'Wi-Fi', 'Konditsioner'],
  ['Hovli', 'Generator', 'Konditsioner'],
];

const NEARBY_SETS = [
  ['Metro', 'Supermarket'],
  ['Metro', 'Park'],
  ['Maktab', 'Poliklinika'],
  ['Bozor', 'Kafe'],
  ['Park', 'Restoran'],
  ['Avtobus bekati', 'Supermarket'],
];

const BIOS = [
  "Ko'chmas mulk bo'yicha ishonchli mulkdor. Tezkor javob va shartlar bo'yicha kelishuv.",
  'Toshkentda uzoq yillik tajriba. Rasmiylashtirish va ko‘rish vaqtlarini moslashtiramiz.',
  "Ijara va sotish bo'yicha keng tanlov. Savollar bo'lsa, bemalol yozing.",
  'Professional mulk maslahatchisi. Shaffof narx va toza hujjatlar.',
  'Oilaviy uylar va studiyalar. Metro va infratuzilma yaqinligi ustuvor.',
];

function pad(n, w) {
  return String(n).padStart(w, '0');
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function formatUzsRent(rng) {
  const base = 1800000 + Math.floor(rng() * 7500000);
  const s = String(base);
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function formatUzsSale(rng) {
  const base = 450000000 + Math.floor(rng() * 185000000000);
  const s = String(base);
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function formatUsdSale(rng) {
  const v = 65000 + Math.floor(rng() * 420000);
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function titleFor(type, purpose, rooms, district, rng) {
  const purposeWord = purpose === 'ijara' ? 'ijaraga' : 'sotuvda';
  const extras = ['yangi remont', 'evro ta‘mir', 'metro yaqin', 'jinoyatdan tinch joy', 'panorama'];
  const extra = pick(rng, extras);
  if (type === 'studiya') {
    return `Studiya — ${district} (${purposeWord}, ${extra})`;
  }
  const roomLabel = `${rooms} xonali`;
  const typeUz = type === 'kvartira' ? 'kvartira' : "uy / xovli";
  return `${roomLabel} ${typeUz} — ${district} (${purposeWord}, ${extra})`;
}

function descriptionFor(listing, rng) {
  const bits = [
    `Manzil: ${listing.address}. Mo‘ljal: ${listing.landmark}.`,
    `Maydoni ${listing.area} m², ${listing.rooms} xona, ${listing.bathrooms} sanuzel.`,
    listing.metro
      ? `Metro «${listing.metro}» gacha ${5 + Math.floor(rng() * 18)} daqiqa piyoda.`
      : 'Transport aloqasi va yo‘l kirish qulay.',
    listing.condition === 'euro'
      ? 'Evro ta‘mir, zamonaviy mebel va texnika bilan.'
      : 'Yaxshi holat, yashash uchun tayyor.',
    listing.furniture === 'furnished'
      ? 'To‘liq mebellangan.'
      : listing.furniture === 'partial'
        ? 'Qisman mebel bilan.'
        : 'Mebelsiz topshiriladi.',
    `Atrofda: ${(listing.nearby || []).join(', ')}.`,
    "Qo‘shimcha savollar bo‘yicha telefon orqali bog‘laning — voqt belgilash mumkin.",
  ];
  return bits.join(' ');
}

function statusFor(rng) {
  const r = rng();
  if (r < 0.88) return 'active';
  if (r < 0.97) return 'review';
  return 'expired';
}

function buildUsers() {
  const users = [];
  for (let i = 0; i < USER_COUNT; i++) {
    const rng = mulberry32((i + 1) * 999983);
    const fn = pick(rng, FIRST);
    const ln = pick(rng, LAST);
    const id = `seller-${pad(i + 1, 4)}`;
    const email = `seller${pad(i + 1, 3)}@seed.uya.uz`;
    const phone = '+998 XX XXX XX XX';
    const di = pick(rng, DISTRICTS);
    const y = 2021 + Math.floor(rng() * 5);
    const m = pad(Math.floor(rng() * 12) + 1, 2);
    const d = pad(Math.floor(rng() * 28) + 1, 2);
    const joinDate = `${y}-${m}-${d}`;
    const notif =
      rng() > 0.55
        ? []
        : [
            {
              id: 1,
              text: "E'loningiz tasdiqlandi yoki yangi xabar keldi (demo).",
              time: `${Math.floor(rng() * 12) + 1} soat oldin`,
              read: rng() > 0.4,
              type: rng() > 0.5 ? 'success' : 'message',
            },
          ];
    users.push({
      id,
      name: fn,
      surname: ln,
      email,
      phone,
      joinDate,
      city: di.p === 'Toshkent shahri' ? 'Toshkent shahri' : di.d,
      bio: pick(rng, BIOS),
      notifications: notif,
    });
  }
  return users;
}

function buildListings(users) {
  const listings = [];
  let id = 1;
  for (let ui = 0; ui < users.length; ui++) {
    const ownerId = users[ui].id;
    const count = ui < USERS_WITH_TWO_LISTINGS ? 2 : 1;
    for (let j = 0; j < count; j++) {
      const rng = mulberry32(id * 2654435761 + ui * 9737333 + j * 104729);
      const type = pick(rng, ['kvartira', 'kvartira', 'kvartira', 'uy', 'studiya']);
      const purpose = pick(rng, ['ijara', 'ijara', 'ijara', 'sotish']);
      const loc = pick(rng, DISTRICTS);
      const street = pick(rng, STREETS);
      const house = `${Math.floor(rng() * 120) + 1}-uy`;
      const apt =
        type === 'uy'
          ? ''
          : `, ${Math.floor(rng() * 120) + 1}-xonadon`;
      const rooms =
        type === 'studiya'
          ? 1
          : type === 'uy'
            ? 3 + Math.floor(rng() * 4)
            : 1 + Math.floor(rng() * 4);
      const bathrooms = Math.min(
        4,
        Math.max(1, Math.floor(rooms / 2) + (rng() > 0.5 ? 1 : 0))
      );
      let area =
        type === 'studiya'
          ? 28 + Math.floor(rng() * 22)
          : type === 'kvartira'
            ? 38 + Math.floor(rng() * 95)
            : 120 + Math.floor(rng() * 220);
      if (type === 'kvartira') {
        const minArea = 26 * rooms + Math.floor(rng() * 14);
        if (area < minArea) area = Math.min(175, minArea + Math.floor(rng() * 22));
      }
      let maxF;
      let floor;
      if (type === 'uy') {
        // Xovli photos in HOUSE_IMAGE_POOL are predominantly single-storey courtyard homes,
        // with a small share of two-storey villas. Match the data to the visual: 75% → 1/1,
        // 25% → 2-storey (floor 1 or 2 of 2). Avoids "1-qavatli xovli rasmi, lekin 4/5".
        if (rng() < 0.75) {
          maxF = '1';
          floor = '1';
        } else {
          maxF = '2';
          floor = String(1 + Math.floor(rng() * 2));
        }
      } else {
        maxF = String(5 + Math.floor(rng() * 14));
        floor = String(1 + Math.floor(rng() * parseInt(maxF, 10)));
      }
      let currency = 'UZS';
      let price;
      if (purpose === 'ijara') {
        price = formatUzsRent(rng);
      } else {
        currency = rng() > 0.42 ? 'USD' : 'UZS';
        price = currency === 'USD' ? formatUsdSale(rng) : formatUzsSale(rng);
      }
      const condition = pick(rng, ['euro', 'euro', 'good']);
      const furniture = pick(rng, ['furnished', 'partial', 'unfurnished']);
      const audience = pick(rng, ['family', 'student', 'couple', 'single']);
      const amenityPool = type === 'uy' ? HOUSE_AMENITY_SETS : APARTMENT_AMENITY_SETS;
      const amenity = [...pick(rng, amenityPool)];
      const nearby = [...pick(rng, NEARBY_SETS)];
      const landmark = pick(rng, LANDMARKS);
      const neighborhood =
        loc.d.includes('tuman') && rng() > 0.35 ? `${loc.d.split(' ')[0]}-mahalla` : '';
      const listing = {
        id,
        title: '',
        type,
        purpose,
        price,
        currency,
        rooms,
        bathrooms,
        area,
        floor,
        maxFloor: maxF,
        district: loc.d,
        province: loc.p,
        neighborhood,
        address: `${street}, ${house}${apt}`,
        landmark,
        metro: loc.metro || (rng() > 0.7 ? pick(rng, ['Minor', 'Chilonzor', 'Yunusobod']) : ''),
        condition,
        furniture,
        audience,
        description: '',
        amenities: amenity,
        nearby,
        status: statusFor(rng),
        views: Math.floor(rng() * 520) + 3,
        date: (() => {
          const y = 2024 + Math.floor(rng() * 2);
          const m = pad(Math.floor(rng() * 12) + 1, 2);
          const d = pad(Math.floor(rng() * 28) + 1, 2);
          return `${y}-${m}-${d}`;
        })(),
        imageUrl: '',
        imageUrls: [],
        ownerId,
      };
      listing.title = titleFor(type, purpose, rooms, loc.d, rng);
      const imgs = listingGalleryUrls(id, type, ownerId, loc.d);
      listing.imageUrls = imgs;
      listing.imageUrl = imgs[0];
      listing.description = descriptionFor(listing, rng);
      listings.push(listing);
      id += 1;
    }
  }
  if (listings.length !== LISTING_COUNT) {
    throw new Error(`Expected ${LISTING_COUNT} listings, got ${listings.length}`);
  }
  return listings;
}

const users = buildUsers();
const listings = buildListings(users);

fs.writeFileSync(path.join(dataDir, 'seed-users.json'), JSON.stringify(users), 'utf8');
fs.writeFileSync(path.join(dataDir, 'seed-listings.json'), JSON.stringify(listings), 'utf8');

console.log(`Wrote ${users.length} users and ${listings.length} listings to data/`);
