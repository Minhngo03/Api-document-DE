"use client";
/**
 * Môi trường gọi API của người dùng, lưu trong trình duyệt:
 * - env: biến không nhạy cảm (service_id, job_id…) để thay {{placeholder}} trong URL / cURL.
 * - baseDomain: hệ thống đang thử — base.vn hoặc base.com.vn (tab "Thử API").
 * - tokens: token/mật khẩu theo từng biến (lib/tokens.ts) — chỉ dùng khi gửi thử, không đưa vào cURL hiển thị.
 * Quản lý ở trang /environment/.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { resolveEnv } from "@/lib/curl";
import { BASE_DOMAINS, type BaseDomain } from "@/lib/request";
import { clearTokens, readTokens, writeToken, type TokenEntry } from "@/lib/tokens";

export const ENV_PRESETS: { key: string; desc: string }[] = [
  { key: "domain", desc: "Chỉ dùng cho URL/cURL hiển thị. Khi gửi thử, domain lấy theo “Hệ thống gửi thử” ở trên." },
  { key: "bpm_base_url", desc: "Base URL của BPM" },
  { key: "service_id", desc: "ID dịch vụ (BPM)" },
  { key: "job_id", desc: "ID công việc / job" },
  { key: "as_user", desc: "Người dùng thực hiện thay (as_user)" },
  { key: "action_id", desc: "ID hành động" },
  { key: "next_cursor", desc: "Con trỏ phân trang trang kế tiếp" },
];
const STORAGE_KEY = "api-env";
const DOMAIN_KEY = "api-base-domain";

type Ctx = {
  env: Record<string, string>;
  ready: boolean;
  resolve: (s: string) => string;
  save: (next: Record<string, string>) => void;
  baseDomain: BaseDomain;
  setBaseDomain: (d: BaseDomain) => void;
  tokens: TokenEntry[];
  setToken: (name: string, value: string, persist: boolean) => void;
  clearAllTokens: () => void;
};
const EnvContext = createContext<Ctx>({
  env: {}, ready: false, resolve: (s) => s, save: () => {},
  baseDomain: "base.vn", setBaseDomain: () => {}, tokens: [], setToken: () => {}, clearAllTokens: () => {},
});
export const useEnv = () => useContext(EnvContext);

export function EnvProvider({ children }: { children: ReactNode }) {
  const [env, setEnv] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [baseDomain, setDomainState] = useState<BaseDomain>("base.vn");
  const [tokens, setTokens] = useState<TokenEntry[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") ?? JSON.parse(localStorage.getItem("bpm-env") || "null"); // bản cũ
      if (saved && typeof saved === "object") setEnv(saved);
      const d = localStorage.getItem(DOMAIN_KEY);
      if (BASE_DOMAINS.includes(d as BaseDomain)) setDomainState(d as BaseDomain);
    } catch {}
    setTokens(readTokens());
    setReady(true);
  }, []);

  const resolve = useCallback((s: string) => resolveEnv(s, env), [env]);
  const save = useCallback((next: Record<string, string>) => {
    setEnv(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  }, []);
  const setBaseDomain = useCallback((d: BaseDomain) => {
    setDomainState(d);
    try { localStorage.setItem(DOMAIN_KEY, d); } catch {}
  }, []);
  const setToken = useCallback((name: string, value: string, persist: boolean) => setTokens(writeToken(name, value, persist)), []);
  const clearAllTokens = useCallback(() => setTokens(clearTokens()), []);

  const value = useMemo(
    () => ({ env, ready, resolve, save, baseDomain, setBaseDomain, tokens, setToken, clearAllTokens }),
    [env, ready, resolve, save, baseDomain, setBaseDomain, tokens, setToken, clearAllTokens],
  );
  return <EnvContext.Provider value={value}>{children}</EnvContext.Provider>;
}
