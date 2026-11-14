import type { BadgeTone } from "@/components/ui";
import type { Kind, Version } from "./schema";

export const KIND_LABEL: Record<Kind, string> = { read: "Đọc", create: "Tạo", update: "Sửa", delete: "Xóa", other: "Khác" };
export const KIND_TONE: Record<Kind, BadgeTone> = { read: "success", create: "info", update: "warning", delete: "danger", other: "neutral" };

export const versionSeg = (v: Version) => (v === "3.0" ? "v3" : "v1");
export const segVersion = (s: string): Version | null => (s === "v1" ? "1.0" : s === "v3" ? "3.0" : null);
export const versionLabel = (v: Version) => `Base ${v}`;

export const versionHref = (v: Version) => `/${versionSeg(v)}/`;
export const appHref = (v: Version, app: string) => `/${versionSeg(v)}/${app}/`;
export const apiHref = (v: Version, app: string, id: string) => `/${versionSeg(v)}/${app}/${id}/`;

export const shortUrl = (u: string) => (u || "").replace(/^https?:\/\/[^/]+/, "").replace("{{bpm_base_url}}", "") || "—";
