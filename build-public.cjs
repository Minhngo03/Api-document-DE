// Tạo bản public/ sạch từ dist/: lấy toàn bộ tính năng mới nhất, loại bỏ dữ liệu/
// tính năng chỉ dùng cho local, ẩn danh PII. Chạy: node build-public.cjs
const fs = require('fs'), path = require('path');
const ROOT = __dirname, DIST = path.join(ROOT, 'dist'), PUB = path.join(ROOT, 'public');

function rmrf(p) { fs.rmSync(p, { recursive: true, force: true }); }
function cpdir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) cpdir(s, d); else fs.copyFileSync(s, d);
  }
}

// 1) copy dist -> public sạch
rmrf(PUB); cpdir(DIST, PUB);

// 2) bỏ thư mục/kết quả chỉ dùng local
rmrf(path.join(PUB, 'test-results'));

// 3) bỏ file thừa: *-v1.* (giữ base-v1), *.pdf, *.docx, source-sync.*
for (const f of fs.readdirSync(PUB)) {
  const full = path.join(PUB, f);
  if (/-v1\.(js|json)$/.test(f) && !f.startsWith('base-v1')) rmrf(full);
  else if (/\.(pdf|docx)$/i.test(f)) rmrf(full);
  else if (f === 'source-sync.js' || f === 'source-sync.css') rmrf(full);
  else if (f === '.env' || f.endsWith('.env')) rmrf(full);
}

// 4) index.html: gỡ thẻ source-sync (tính năng cần backend local)
{
  const f = path.join(PUB, 'index.html'); let h = fs.readFileSync(f, 'utf8');
  for (const t of ['<script defer src="source-sync.js"></script>', '<script src="source-sync.js"></script>', '<link rel="stylesheet" href="source-sync.css">']) h = h.split(t).join('');
  fs.writeFileSync(f, h);
}

// 5) project.js: gỡ nút "Mở PDF nguồn" (đã bỏ file pdf)
{
  const f = path.join(PUB, 'project.js'); let s = fs.readFileSync(f, 'utf8');
  const a = '<div class="section-title"><h2>Tài liệu gốc</h2></div><a class="outline" href="project-source.pdf#page=${safe(r.page.split(\'–\')[0])}" target="_blank" rel="noopener">↗ Mở PDF nguồn</a>';
  s = s.split(a).join('');
  fs.writeFileSync(f, s);
}

// 6) ẩn danh PII trong mọi file text
let emails = 0, phones = 0;
(function scrub(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { scrub(p); continue; }
    if (!/\.(json|js|html|css)$/i.test(e.name)) continue;
    let s = fs.readFileSync(p, 'utf8'); const o = s;
    s = s.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, () => (emails++, 'demo@example.com'));
    s = s.replace(/\b0\d{9}\b/g, m => m === '0000000000' ? m : (phones++, '0900000000'));
    s = s.replace(/\b(?:\+?84)\d{9}\b/g, () => (phones++, '0900000000'));
    if (s !== o) fs.writeFileSync(p, s);
  }
})(PUB);

// 7) vercel.json (static, headers an toàn cơ bản)
fs.writeFileSync(path.join(PUB, 'vercel.json'), JSON.stringify({
  $schema: 'https://openapi.vercel.sh/vercel.json',
  cleanUrls: true, trailingSlash: false,
  headers: [{ source: '/(.*)', headers: [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }
  ] }]
}, null, 2));

const nFiles = (function count(d) { let n = 0; for (const e of fs.readdirSync(d, { withFileTypes: true })) n += e.isDirectory() ? count(path.join(d, e.name)) : 1; return n; })(PUB);
console.log(`Build xong public/: ${nFiles} file | ẩn ${emails} email, ${phones} SĐT`);
