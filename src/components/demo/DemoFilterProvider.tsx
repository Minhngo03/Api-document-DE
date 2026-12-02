"use client";
/**
 * Trạng thái lọc demo dùng chung cho ô lọc trên header (DemoHeaderFilter) và danh sách ở /demo/ (DemoList).
 * - Ở /demo/: ghi lên URL (?v=1.0&q=&source=&target=) để chia sẻ link đã lọc; mở link thì đọc lại.
 * - Ở trang chi tiết /demo/<slug>/: đổi bộ lọc là chuyển về /demo/ với bộ lọc đó.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DEMO_DOMAINS, EMPTY_FILTER, externalApps, miniApps, type DemoFilter, type VersionFilter } from "@/lib/demos";
import type { Version } from "@/lib/schema";

export type BaseApp = { name: string; version: Version };
type State = { q: string; f: DemoFilter };
type Ctx = State & {
  setQ: (q: string) => void;
  setSource: (s: string) => void;
  setTarget: (t: string) => void;
  setDomain: (domain: DemoFilter["domain"]) => void;
  /** Bấm lại phiên bản đang chọn thì bỏ chọn (về mọi phiên bản). */
  setVersion: (v: Exclude<VersionFilter, "">) => void;
  reset: () => void;
  filtered: boolean;
  /** Tên app Base của phiên bản đang chọn và hệ thống ngoài — cho dropdown. */
  bases: string[];
  externals: string[];
  miniapps: string[];
};

const LIST = "/demo/";
const DemoFilterContext = createContext<Ctx | null>(null);
export const useDemoFilter = () => {
  const c = useContext(DemoFilterContext);
  if (!c) throw new Error("useDemoFilter phải nằm trong DemoFilterProvider");
  return c;
};

const toQuery = ({ q, f }: State) => {
  const p = new URLSearchParams();
  if (f.version) p.set("v", f.version);
  if (q) p.set("q", q);
  if (f.source) p.set("source", f.source);
  if (f.target) p.set("target", f.target);
  if (f.domain) p.set("domain", f.domain);
  const s = p.toString();
  return s ? `?${s}` : "";
};
const fromUrl = (): State => {
  const p = new URLSearchParams(window.location.search);
  const version = p.get("v");
  const domain = DEMO_DOMAINS.find((item) => item.key === p.get("domain"))?.key ?? "";
  return { q: p.get("q") ?? "", f: { version: version === "1.0" || version === "3.0" || version === "webapp" ? version : "", source: p.get("source") ?? "", target: p.get("target") ?? "", domain } };
};

export function DemoFilterProvider({ baseApps, children }: { baseApps: BaseApp[]; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [state, setState] = useState<State>({ q: "", f: EMPTY_FILTER });

  const externals = useMemo(() => externalApps(), []);
  const miniapps = useMemo(() => miniApps(), []);
  const basesOf = useCallback(
    // Chưa chọn phiên bản: gộp app Base của cả hai bản (trùng tên thì một dòng).
    (v: VersionFilter) => [...new Set(baseApps.filter((a) => !v || v === "webapp" || a.version === v).map((a) => a.name))].sort((a, b) => a.localeCompare(b, "vi")),
    [baseApps],
  );

  // Vào /demo/ (gõ link, bấm menu, quay lại): lấy bộ lọc từ URL.
  useEffect(() => { if (pathname === LIST) setState(fromUrl()); }, [pathname]);
  useEffect(() => {
    const onPop = () => { if (window.location.pathname === LIST) setState(fromUrl()); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const update = useCallback((fn: (s: State) => State) => {
    setState((prev) => {
      const next = fn(prev);
      if (window.location.pathname === LIST) window.history.replaceState(window.history.state, "", LIST + toQuery(next));
      else queueMicrotask(() => router.push(LIST + toQuery(next)));
      return next;
    });
  }, [router]);

  const value = useMemo<Ctx>(() => {
    const { q, f } = state;
    return {
      q, f,
      setQ: (q) => update((s) => ({ ...s, q })),
      setSource: (source) => update((s) => ({ ...s, f: { ...s.f, source } })),
      setTarget: (target) => update((s) => ({ ...s, f: { ...s.f, target } })),
      setDomain: (domain) => update((s) => ({ ...s, f: { ...s.f, domain } })),
      // Đổi phiên bản: giữ lựa chọn nếu vẫn có ở phiên bản mới (hoặc là hệ thống ngoài), không thì bỏ.
      setVersion: (picked) => update((s) => {
        const version: VersionFilter = s.f.version === picked ? "" : picked;
        const ok = (n: string) => !n || externals.includes(n) || miniapps.includes(n) || basesOf(version).includes(n);
        return { ...s, f: { ...s.f, version, source: ok(s.f.source) ? s.f.source : "", target: ok(s.f.target) ? s.f.target : "" } };
      }),
      // Bỏ lọc: bỏ hết, kể cả phiên bản, để trang trở về Tổng quan.
      reset: () => update(() => ({ q: "", f: EMPTY_FILTER })),
      filtered: !!(q || f.source || f.target || f.domain),
      bases: basesOf(f.version),
      externals,
      miniapps,
    };
  }, [state, update, basesOf, externals, miniapps]);

  return <DemoFilterContext.Provider value={value}>{children}</DemoFilterContext.Provider>;
}
