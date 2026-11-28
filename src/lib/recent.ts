/**
 * Lịch sử "API xem gần đây" — lưu trong trình duyệt của từng người (localStorage), không gửi đi đâu.
 * Trình duyệt chặn lưu trữ (ẩn danh...) thì coi như chưa có lịch sử, không báo lỗi.
 */
import type { Version } from "./schema";

export type RecentKey = { v: Version; a: string; id: string };

const KEY = "recent-apis";
const MAX = 8;

export function readRecent(): RecentKey[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((r) => r && r.v && r.a && r.id).slice(0, MAX) : [];
  } catch {
    return [];
  }
}

/** Đưa API vừa xem lên đầu, bỏ bản trùng, giữ tối đa MAX mục. */
export function pushRecent(item: RecentKey): RecentKey[] {
  const same = (r: RecentKey) => r.v === item.v && r.a === item.a && r.id === item.id;
  const next = [item, ...readRecent().filter((r) => !same(r))].slice(0, MAX);
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  return next;
}

export function clearRecent(): RecentKey[] {
  try { localStorage.removeItem(KEY); } catch {}
  return [];
}
