import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rows = JSON.parse(fs.readFileSync(path.join(__dirname, '_countries_extract.json'), 'utf8'));

const dnRu = new Intl.DisplayNames(['ru'], { type: 'region' });
const dnEn = new Intl.DisplayNames(['en'], { type: 'region' });

const uz = {};
const ru = {};
const en = {};

for (const r of rows) {
  const iso = r.iso;
  uz[iso] = r.name;
  const region = iso.toUpperCase();
  try {
    ru[iso] = dnRu.of(region);
  } catch (e) {
    ru[iso] = r.name;
  }
  try {
    en[iso] = dnEn.of(region);
  } catch (e) {
    en[iso] = r.name;
  }
}

const out = { uz, ru, en, count: rows.length };
fs.writeFileSync(path.join(__dirname, '_phone_country_generated.json'), JSON.stringify(out, null, 2));
console.log('written', out.count);
