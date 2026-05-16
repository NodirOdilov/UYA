import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const main = fs.readFileSync(path.join(__dirname, '../../frontend/assets/js/main.js'), 'utf8');
const m = main.match(/var countries = \[([\s\S]*?)\];\s*\n\nfunction toggleCountryList/);
if (!m) {
  console.error('no match');
  process.exit(1);
}
const re = /\{name:"((?:\\.|[^"\\])*)",code:"((?:\\.|[^"\\])*)",iso:"((?:\\.|[^"\\])*)",ph:"((?:\\.|[^"\\])*)"\}/g;
const rows = [];
let x;
while ((x = re.exec(m[1]))) {
  const unq = (s) => JSON.parse('"' + s.replace(/\\"/g, '"') + '"');
  rows.push({ name: unq(x[1]), code: unq(x[2]), iso: unq(x[3]), ph: unq(x[4]) });
}
console.log('count', rows.length);
fs.writeFileSync(path.join(__dirname, '_countries_extract.json'), JSON.stringify(rows, null, 2));
