/** Schema thống nhất cho mọi nguồn dữ liệu (xem tools/normalize.mjs). */
export type Version = "1.0" | "3.0";
export type Kind = "read" | "create" | "update" | "delete" | "other";
/** api: có endpoint · guide: bài hướng dẫn · reference: tham chiếu chưa đủ để gọi · webhook: cấu hình webhook */
export type ApiType = "api" | "guide" | "reference" | "webhook";

export type Param = {
  key: string;
  type?: string;
  value?: string;
  required?: boolean;
  length?: string;
  description?: string;
  disabled?: boolean;
};

export type Note = { tone: "info" | "warning"; title: string; text: string };

export type ApiDoc = {
  id: string;
  type: ApiType;
  name: string;
  group: string[];
  method: string;
  url: string;
  kind: Kind;
  summary: string;
  html?: string;
  deprecated?: boolean;
  headers: { key: string; value: string; disabled?: boolean }[];
  query: Param[];
  params: Param[];
  bodyMode: "none" | "json" | "urlencoded" | "formdata" | "raw";
  body: Param[];
  raw: string;
  responses: { status?: string; name?: string; description?: string; example: string }[];
  auth?: string;
  notes: Note[];
  steps: string[];
  docUrl?: string;
};

export type AppMeta = {
  version: Version;
  slug: string;
  name: string;
  description: string;
  source: string;
  count: number;
  guides: number;
  groups: number;
  kinds: Partial<Record<Kind, number>>;
};

export type AppData = Omit<AppMeta, "count" | "guides" | "groups" | "kinds"> & { guide: string; apis: ApiDoc[] };

/** Mục trong chỉ mục tìm kiếm (khoá ngắn để file nhẹ). */
export type SearchEntry = { v: Version; a: string; an: string; id: string; d?: string; g: string; n: string; m: string; u: string; k: Kind; t: ApiType };
