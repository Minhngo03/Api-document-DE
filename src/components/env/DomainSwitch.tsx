"use client";
/** Chọn hệ thống gửi thử (base.vn / base.com.vn) — dùng chung ở trang app, tab Thử API và trang Biến môi trường. */
import { Button } from "@/components/ui";
import { BASE_DOMAINS } from "@/lib/request";
import { useEnv } from "./EnvProvider";

export function DomainSwitch() {
  const { baseDomain, setBaseDomain } = useEnv();
  return (
    <div role="group" aria-label="Hệ thống gửi thử" className="flex h-control-md items-center gap-1 rounded-md border border-border-strong bg-surface p-1">
      {BASE_DOMAINS.map((d) => (
        <Button key={d} size="sm" variant={d === baseDomain ? "primary" : "ghost"} aria-pressed={d === baseDomain} onClick={() => setBaseDomain(d)} className="h-full">
          {d}
        </Button>
      ))}
    </div>
  );
}
