"use client";
/** Tải chỉ mục tìm kiếm (public/search-index.json, ~120KB) một lần cho cả ứng dụng. */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { SearchEntry } from "@/lib/schema";
import { prepare, type Indexed } from "@/lib/search";

type State = { index: Indexed[]; status: "loading" | "ready" | "error" };
const Ctx = createContext<State>({ index: [], status: "loading" });
export const useSearchIndex = () => useContext(Ctx);

export function SearchProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ index: [], status: "loading" });
  useEffect(() => {
    let alive = true;
    fetch("/search-index.json")
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<SearchEntry[]>; })
      .then((list) => { if (alive) setState({ index: prepare(list), status: "ready" }); })
      .catch(() => { if (alive) setState({ index: [], status: "error" }); });
    return () => { alive = false; };
  }, []);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}
