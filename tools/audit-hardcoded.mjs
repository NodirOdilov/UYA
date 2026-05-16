// One-off audit: find hardcoded user-visible Uzbek strings in HTML <script> blocks
// that are not wrapped in __() / UyaI18n.t().
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const frontendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'frontend');
const files = ['index.html','search.html','listing.html','profile.html','submit.html','auth.html','terms.html','privacy.html','cookies.html'];
const HINTS = [
  'Asosiy','Bekor qilish','Saqlash','Tasdiqlash','Bosing','Iltimos','tanlang',
  'Maqsad','Mulk turi','Sarlavha','Tavsif','Maydon','Qavat','Joylashuv','Viloyat','Mahalla',
  'Hammaga','Erkaklar uchun','Ayollar uchun','Oilaviy','Evro ta','muvaffaqiyatli',
  'Yangi rasmlar','Rasmlarni','Yaqin atrofda','E\'lon egasi',"Qo'ng'iroq",'Xabar',
  'Profilni o\'chirish','Davom etish','Orqaga','Tasdiqlash uchun','PROFILNI'
];
let hits = 0;
for (const f of files) {
  const c = fs.readFileSync(path.join(frontendDir, f), 'utf8');
  const scriptRe = /<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = scriptRe.exec(c))) {
    const block = m[1];
    const startLine = c.slice(0, m.index).split(/\r?\n/).length;
    const lines = block.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      if (/^\s*\/\//.test(ln)) continue;
      for (const h of HINTS) {
        const idx = ln.indexOf(h);
        if (idx < 0) continue;
        // Look at chars before the hint to see if it's inside a quoted literal
        const before = ln.slice(0, idx);
        const lastQuote = Math.max(before.lastIndexOf("'"), before.lastIndexOf('"'));
        if (lastQuote < 0) break;
        // Check this isn't immediately preceded by __( or UyaI18n.t(
        const around = ln.slice(Math.max(0, lastQuote - 20), idx);
        if (/__\(\s*['"]$/.test(around) || /UyaI18n\.t\(\s*['"]$/.test(around)) break;
        console.log(`${f}:${startLine + i}: ${ln.trim().slice(0, 200)}`);
        hits++;
        break;
      }
    }
  }
}
console.log('---');
console.log('Total suspected hardcoded literals in script blocks:', hits);
