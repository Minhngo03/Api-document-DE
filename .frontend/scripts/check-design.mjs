#!/usr/bin/env node
/**
 * Quét vi phạm design system (web + React Native). Không cần cài gì thêm (chỉ cần Node >= 18).
 * Dùng:  node .frontend/scripts/check-design.mjs [thư mục=src] [--warn]
 * Thoát mã 1 nếu có vi phạm (dùng trong pre-commit / CI). --warn: chỉ báo, luôn thoát 0.
 * Cho phép ngoại lệ có chủ đích: thêm comment  design-exception  trên cùng dòng.
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const warnOnly = args.includes("--warn");
const dir = args.find((a) => !a.startsWith("--")) ?? "src";
const EXT = new Set([".tsx", ".jsx", ".ts", ".js", ".css", ".scss", ".mdx"]);
const SKIP_DIR = new Set(["node_modules", ".next", "dist", "build", ".git", ".expo", "coverage", ".frontend", "preview"]);
const SKIP_FILE = /(theme\.native\.ts|tokens\.css|tailwind-v4\.css|\.d\.ts)$/;

const COLORS = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const RULES = [
  ["Màu hardcode (hex / rgb / hsl)", /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-zA-Z-])|\brgba?\(|\bhsla?\(/],
  ["Arbitrary value Tailwind (text-[13px], p-[7px]...)", /\b(?:text|p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|w|h|min-w|min-h|max-w|max-h|rounded|bg|border|top|left|right|bottom|inset|leading|tracking)-\[[^\]]+\]/],
  ["Palette gốc Tailwind (bg-blue-500, text-gray-600...)", new RegExp(`\\b(?:bg|text|border|ring|fill|stroke|from|to|via|divide|outline|shadow)-(?:${COLORS})-[0-9]{2,3}\\b`)],
  ["Cỡ chữ ngoài 7 role (dùng text-body/h1/h2/h3/lead/caption/display)", /\btext-(?:xs|sm|base|lg|xl|[2-9]xl)\b/],
  ["Weight ngoài regular/medium/semibold", /\bfont-(?:thin|extralight|light|bold|extrabold|black)\b/],
  ["Spacing ngoài lưới (5,7,9,10,11...)", /\b(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|space-x|space-y)-(?:0\.5|1\.5|2\.5|3\.5|5|7|9|10|11|14|16|20|24)\b/],
  ["Radius ngoài chuẩn (rounded-2xl, 3xl)", /\brounded(?:-[a-z]+)?-(?:2xl|3xl)\b/],
  ["style inline cho thiết kế (web)", /style=\{\{[^}]*\b(?:color|background(?:Color)?|fontSize|padding|margin|borderRadius|fontFamily)\s*:\s*["'`0-9]/],
  ["Giá trị số tự viết trong style RN (fontSize/padding/margin/gap/borderRadius)", /\b(?:fontSize|lineHeight|padding(?:Horizontal|Vertical|Top|Bottom|Left|Right)?|margin(?:Horizontal|Vertical|Top|Bottom|Left|Right)?|gap|rowGap|columnGap|borderRadius)\s*:\s*[0-9]+\b/],
  ["Màu RN tự viết (color/backgroundColor/borderColor là chuỗi)", /\b(?:color|backgroundColor|borderColor|tintColor)\s*:\s*["'](?!transparent["'])[^"']+["']/],
  ["fontFamily tự viết", /\bfontFamily\s*:\s*["'][^"']+["']/],
  ["UI library ngoài chuẩn", /from\s+["'](?:@mui\/|antd|@chakra-ui|react-bootstrap|native-base|react-native-paper)/],
];

function* walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIR.has(e.name)) yield* walk(path.join(d, e.name)); }
    else if (EXT.has(path.extname(e.name)) && !SKIP_FILE.test(e.name)) yield path.join(d, e.name);
  }
}

if (!fs.existsSync(dir)) { console.error(`Không thấy thư mục "${dir}". Chạy: node .frontend/scripts/check-design.mjs <thư mục nguồn>`); process.exit(2); }

const hits = new Map();
let files = 0;
for (const f of walk(dir)) {
  files++;
  fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    if (/design-exception/.test(line)) return;
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return; // dòng chú thích
    for (const [name, re] of RULES) {
      if (re.test(line)) {
        if (!hits.has(name)) hits.set(name, []);
        hits.get(name).push(`${f}:${i + 1}  ${line.trim().slice(0, 110)}`);
      }
    }
  });
}

if (hits.size === 0) { console.log(`✓ Không có vi phạm (${files} file)`); process.exit(0); }
let total = 0;
for (const [name, list] of hits) {
  console.log(`\n✗ ${name} — ${list.length}`);
  list.slice(0, 15).forEach((l) => console.log("  " + l));
  if (list.length > 15) console.log(`  … và ${list.length - 15} chỗ nữa`);
  total += list.length;
}
console.log(`\nTổng ${total} vi phạm. Sửa theo .frontend/rules/rules.md (ngoại lệ có chủ đích: thêm comment "design-exception" trên dòng đó).`);
process.exit(warnOnly ? 0 : 1);
