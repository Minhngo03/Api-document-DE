/**
 * Kho token của TỪNG người dùng, nằm trong trình duyệt của họ — không gửi lên server lưu, không nằm trong repo.
 * Khoá = tên biến trong tài liệu (vd hrm_access_token), nên điền một lần là mọi API dùng biến đó đều dùng lại.
 * - "Lâu dài": localStorage (còn sau khi đóng trình duyệt).
 * - "Chỉ phiên này": sessionStorage (đóng tab là mất).
 * Trình duyệt chặn lưu trữ thì coi như chưa có token, không báo lỗi.
 */
const KEY = "api-tokens";
export type TokenEntry = { name: string; value: string; persist: boolean };

const read = (store: () => Storage): Record<string, string> => {
  try {
    const v = JSON.parse(store().getItem(KEY) || "{}");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
};
const write = (store: () => Storage, data: Record<string, string>) => {
  try {
    if (Object.keys(data).length) store().setItem(KEY, JSON.stringify(data));
    else store().removeItem(KEY);
  } catch {}
};
const local = () => localStorage;
const session = () => sessionStorage;

export function readTokens(): TokenEntry[] {
  const l = read(local), s = read(session);
  return [
    ...Object.entries(s).map(([name, value]) => ({ name, value, persist: false })),
    ...Object.entries(l).filter(([n]) => !(n in s)).map(([name, value]) => ({ name, value, persist: true })),
  ].sort((a, b) => a.name.localeCompare(b.name));
}

/** Lưu (hoặc xoá nếu value rỗng) một token; luôn chỉ nằm ở một nơi. */
export function writeToken(name: string, value: string, persist: boolean): TokenEntry[] {
  const l = read(local), s = read(session);
  delete l[name];
  delete s[name];
  if (value) (persist ? l : s)[name] = value;
  write(local, l);
  write(session, s);
  return readTokens();
}

export function clearTokens(): TokenEntry[] {
  write(local, {});
  write(session, {});
  return [];
}

/** Hiện token dạng che: 4 ký tự đầu + •••• + 4 ký tự cuối. */
export const maskToken = (v: string) => (v.length <= 8 ? "••••••••" : `${v.slice(0, 4)}••••${v.slice(-4)}`);
