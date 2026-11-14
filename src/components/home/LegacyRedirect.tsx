"use client";
/** Link cũ dạng hash (#hrm-5, #rework-item-…, #base-1-0) → trang mới tương ứng. */
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function LegacyRedirect() {
  const router = useRouter();
  useEffect(() => {
    const raw = window.location.hash.slice(1);
    if (!raw) return;
    let key = raw;
    try { key = decodeURIComponent(raw); } catch {}
    fetch("/legacy-map.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((map: Record<string, string> | null) => {
        const to = map?.[key];
        if (to) router.replace(to);
      })
      .catch(() => {});
  }, [router]);
  return null;
}
