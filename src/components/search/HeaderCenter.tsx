"use client";
/**
 * Khu giữa header, đổi theo trang:
 * - Khu /demo/: bộ lọc demo (phiên bản, từ khoá, phần mềm nguồn, tích hợp với).
 * - Còn lại: ô tìm API + chọn phiên bản / app.
 */
import { usePathname } from "next/navigation";
import { DemoHeaderFilter } from "@/components/demo/DemoHeaderFilter";
import { HeaderAppPicker, type PickerApp } from "./HeaderAppPicker";
import { HeaderSearch } from "./HeaderSearch";

export function HeaderCenter({ apps }: { apps: PickerApp[] }) {
  const pathname = usePathname();
  const [, section] = pathname.split("/");

  if (section === "demo") {
    return <DemoHeaderFilter />;
  }
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <HeaderSearch apps={apps} />
      <HeaderAppPicker apps={apps} />
    </div>
  );
}
