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

/** Màu method kiểu Swagger: GET xanh dương, POST xanh lá, PUT/PATCH cam, DELETE đỏ. */
const METHOD_TONE: Record<string, BadgeTone> = { GET: "info", POST: "success", PUT: "warning", PATCH: "warning", DELETE: "danger" };
export const methodTone = (m: string): BadgeTone => METHOD_TONE[(m || "").toUpperCase()] ?? "neutral";
/** Class viền + nền nhạt theo tone, dùng cho dòng endpoint. */
export const TONE_ROW: Record<BadgeTone, string> = {
  info: "border-info bg-info-subtle",
  success: "border-success bg-success-subtle",
  warning: "border-warning bg-warning-subtle",
  danger: "border-danger bg-danger-subtle",
  primary: "border-primary bg-primary-subtle",
  neutral: "border-border-strong bg-surface-hover",
};
export const TONE_SOLID: Record<BadgeTone, string> = {
  info: "bg-info text-primary-fg",
  success: "bg-success text-primary-fg",
  warning: "bg-warning text-primary-fg",
  danger: "bg-danger text-primary-fg",
  primary: "bg-primary text-primary-fg",
  neutral: "bg-text-secondary text-primary-fg",
};
