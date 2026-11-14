"use client";
/**
 * Biến môi trường (không nhạy cảm) lưu trong trình duyệt để thay {{placeholder}} trong URL / cURL.
 * Không nhập token hoặc mật khẩu: cURL dùng biến shell cho thông tin xác thực.
 * Quản lý ở trang /environment/.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { resolveEnv } from "@/lib/curl";

export const ENV_PRESETS: { key: string; desc: string }[] = [
  { key: "domain", desc: "Tên miền workspace, ví dụ acme.base.vn" },
  { key: "bpm_base_url", desc: "Base URL của BPM" },
  { key: "service_id", desc: "ID dịch vụ (BPM)" },
  { key: "job_id", desc: "ID công việc / job" },
  { key: "as_user", desc: "Người dùng thực hiện thay (as_user)" },
  { key: "action_id", desc: "ID hành động" },
  { key: "next_cursor", desc: "Con trỏ phân trang trang kế tiếp" },
];
const STORAGE_KEY = "api-env";

type Ctx = { env: Record<string, string>; ready: boolean; resolve: (s: string) => string; save: (next: Record<string, string>) => void };
const EnvContext = createContext<Ctx>({ env: {}, ready: false, resolve: (s) => s, save: () => {} });
export const useEnv = () => useContext(EnvContext);

export function EnvProvider({ children }: { children: ReactNode }) {
  const [env, setEnv] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") ?? JSON.parse(localStorage.getItem("bpm-env") || "null"); // bản cũ
      if (saved && typeof saved === "object") setEnv(saved);
    } catch {}
    setReady(true);
  }, []);

  const resolve = useCallback((s: string) => resolveEnv(s, env), [env]);
  const save = useCallback((next: Record<string, string>) => {
    setEnv(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  }, []);

  const value = useMemo(() => ({ env, ready, resolve, save }), [env, ready, resolve, save]);
  return <EnvContext.Provider value={value}>{children}</EnvContext.Provider>;
}
