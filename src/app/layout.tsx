import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Archive, BookOpen, LayoutDashboard, PlayCircle, Rocket, SlidersHorizontal } from "lucide-react";
import { Toaster } from "sonner";
import "./globals.css";
import { AppShell, type NavGroup } from "@/components/layout/AppShell";
import { EnvProvider } from "@/components/env/EnvProvider";
import { SearchProvider } from "@/components/search/SearchProvider";
import { HeaderSearch } from "@/components/search/HeaderSearch";
import { HeaderAppPicker } from "@/components/search/HeaderAppPicker";
import { getApps } from "@/lib/data";
import { appHref } from "@/lib/format";

const inter = Inter({ subsets: ["latin", "vietnamese"], display: "swap", variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "Data Service — Tra cứu API Base", template: "%s · Data Service" },
  description: "Tra cứu endpoint, tham số và ví dụ request API Base 1.0 và 3.0.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const apps = getApps();
  const appNav = (version: "1.0" | "3.0") =>
    apps.filter((a) => a.version === version).map((a) => ({ label: a.name, href: appHref(a.version, a.slug), count: a.count }));

  const nav: NavGroup[] = [
    {
      items: [
        { label: "Tổng quan", href: "/", icon: <LayoutDashboard size={20} /> },
        { label: "Getting Started", href: "/getting-started/", icon: <BookOpen size={20} /> },
        { label: "API Base 3.0", href: "/v3/", icon: <Rocket size={20} />, children: appNav("3.0") },
        { label: "API Base 1.0", href: "/v1/", icon: <Archive size={20} />, children: appNav("1.0") },
        { label: "Biến môi trường", href: "/environment/", icon: <SlidersHorizontal size={20} /> },
        { label: "Demo tích hợp", href: "/demo/", icon: <PlayCircle size={20} /> },
      ],
    },
  ];

  return (
    <html lang="vi" className={inter.variable}>
      <body>
        <EnvProvider>
          <SearchProvider>
            <AppShell
              brand={{ name: "Data Service", logoSrc: "/logo.png", href: "/" }}
              nav={nav}
              headerCenter={
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <HeaderSearch apps={apps.map((a) => ({ version: a.version, slug: a.slug, name: a.name }))} />
                  <HeaderAppPicker apps={apps.map((a) => ({ version: a.version, slug: a.slug, name: a.name, count: a.count }))} />
                </div>
              }
            >
              {children}
            </AppShell>
          </SearchProvider>
        </EnvProvider>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
