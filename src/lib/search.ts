import type { SearchEntry, Version } from "./schema";

/** Bỏ dấu tiếng Việt nhưng giữ nguyên độ dài chuỗi (để tô sáng đúng vị trí). */
const baseChar = (ch: string) => {
  if (ch === "đ" || ch === "Đ") return "d";
  return ch.normalize("NFD").replace(/[̀-ͯ]/g, "")[0] || ch;
};
export const norm = (s: string) => String(s ?? "").replace(/[^\u0000-\u007f]/g, baseChar).toLowerCase();
export const tokensOf = (q: string) => norm(q).split(/[\s/._-]+/).filter(Boolean);

export type Indexed = SearchEntry & { _n: string; _a: string; _u: string; _g: string; _d: string; _m: string };
export const prepare = (list: SearchEntry[]): Indexed[] =>
  list.map((e) => ({ ...e, _n: norm(e.n), _a: norm(`${e.a} ${e.an}`), _u: norm(e.u), _g: norm(e.g), _d: norm(e.d ?? ""), _m: norm(e.m) }));

/**
 * Method gõ IN HOA (vd "POST user") là bộ lọc method. Chữ thường vẫn tìm như từ khoá,
 * vì rất nhiều tên API bắt đầu bằng "Get…".
 */
const METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "WEBHOOK"]);

/**
 * Tách câu tìm thành: method (nếu có), đường dẫn endpoint (nếu gõ có "/"), và các từ khoá còn lại.
 * Vd "POST /user/create" → method "post", path "/user/create", toks ["user", "create"].
 */
export function parseQuery(q: string) {
  const words = q.trim().split(/\s+/).filter(Boolean);
  const m = words.find((w) => METHODS.has(w)) ?? "";
  const rest = words.filter((w) => w !== m).map(norm);
  const path = rest.find((w) => w.includes("/")) ?? "";
  return { method: norm(m), path, toks: tokensOf(rest.join(" ")) };
}

function scoreOf(e: Indexed, toks: string[], relaxed: boolean, path: string): number {
  let s = 0;
  // Gõ đường dẫn endpoint: khớp liền mạch được cộng mạnh, khớp đúng đuôi endpoint cộng thêm.
  if (path) {
    if (e._u.endsWith(path)) s += 40;
    else if (e._u.includes(path)) s += 30;
  }
  for (const t of toks) {
    const i = e._n.indexOf(t);
    let p = 0;
    if (i >= 0) p = i === 0 || /[^a-z0-9]/.test(e._n[i - 1]) ? 10 : 6;
    else if (e._a.includes(t)) p = 4;
    else if (e._g.includes(t)) p = 3;
    else if (e._u.includes(t)) p = 2;
    else if (!relaxed && e._d.includes(t)) p = 1; // mô tả chỉ tính ở lượt khớp đủ, tránh nhiễu khi nới lỏng
    else if (!relaxed) return 0;
    s += p;
  }
  if (toks.length && e._n === toks.join(" ")) s += 10;
  return s || (toks.length ? 0 : 1);
}

export type Filters = { q: string; version: "" | Version; app: string };
export const isActive = (f: Filters) => !!(f.q || f.version || f.app);

/** Mọi từ khoá phải khớp; không có kết quả thì nới lỏng (khớp một phần). Có method thì chỉ giữ API đúng method. */
export function search(index: Indexed[], f: Filters): { results: Indexed[]; relaxed: boolean } {
  const { method, path, toks } = parseQuery(f.q);
  // Có endpoint khớp đúng đường dẫn đã gõ thì chỉ hiện các endpoint đó.
  const pathOnly = !!path && index.some((e) => e._u.includes(path));
  const run = (relaxed: boolean) => {
    const out: { e: Indexed; s: number }[] = [];
    for (const e of index) {
      if (f.version && e.v !== f.version) continue;
      if (f.app && `${e.v}/${e.a}` !== f.app) continue;
      if (method && e._m !== method) continue;
      if (pathOnly && !e._u.includes(path)) continue;
      const s = scoreOf(e, toks, relaxed, path);
      if (s > 0) out.push({ e, s });
    }
    if (toks.length) out.sort((a, b) => b.s - a.s);
    return out.map((x) => x.e);
  };
  let results = run(false);
  let relaxed = false;
  if (!results.length && toks.length > 1) {
    relaxed = true;
    results = run(true);
  }
  return { results, relaxed };
}

/** Tách tên thành các đoạn để tô sáng (không dùng dangerouslySetInnerHTML). */
export function highlight(name: string, toks: string[]): { text: string; hit: boolean }[] {
  const n = norm(name);
  const mark = new Array<boolean>(name.length).fill(false);
  for (const t of toks) {
    let i = n.indexOf(t);
    while (i >= 0) {
      for (let k = i; k < i + t.length; k++) mark[k] = true;
      i = n.indexOf(t, i + t.length);
    }
  }
  const parts: { text: string; hit: boolean }[] = [];
  for (let k = 0; k < name.length; k++) {
    const last = parts[parts.length - 1];
    if (last && last.hit === mark[k]) last.text += name[k];
    else parts.push({ text: name[k], hit: mark[k] });
  }
  return parts;
}
