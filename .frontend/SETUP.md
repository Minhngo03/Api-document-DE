# SETUP — dành cho AI: nối design system vào project (tự làm, một lần)

Người dùng thường **không biết code**. Bạn tự thực hiện toàn bộ các bước dưới đây, **không hỏi** họ về kỹ thuật. Chỉ dừng và hỏi khi không xác định được stack hoặc một bước thất bại sau hai lần thử.

## Khi nào chạy

- Lần đầu làm UI trong project này, **hoặc**
- Không thấy dòng `team-frontend: wired` trong file CSS toàn cục.

Đã có dòng đó → bỏ qua file này, đi thẳng vào `.frontend/README.md`.

## 1. Nhận diện stack (đọc `package.json`)

| Thấy | Stack | Làm theo |
|---|---|---|
| `next` | Next.js | Mục 2 |
| `vite` + `react` | Vite React | Mục 2 (đường dẫn CSS/font khác, ghi chú bên dưới) |
| `expo` hoặc `react-native` | Mobile | Mục 3 |
| Không có `package.json` / thư mục trống | Chưa có project | Tạo Next.js: `npx create-next-app@latest . --ts --tailwind --app --src-dir --no-eslint --use-npm --yes`, rồi làm Mục 2 |
| Khác | — | Dừng, báo người dùng nhờ người kỹ thuật |

Phiên bản Tailwind: xem `tailwindcss` trong `package.json` (`^4` hoặc `4.x` → v4; `^3` → v3; không có → xem "Không có Tailwind").

## 2. Web (Next.js / Vite)

**2.1 File CSS toàn cục:** Next.js `src/app/globals.css` hoặc `app/globals.css`; Vite `src/index.css` hoặc `src/main.css`. Gọi file này là `GLOBAL_CSS`. Tính đường dẫn tương đối từ `GLOBAL_CSS` tới `.frontend/` (ví dụ từ `src/app/` là `../../.frontend/`).

**2.2 Tailwind v4** — trong `GLOBAL_CSS`, ngay sau dòng `@import "tailwindcss";` thêm:

```css
@import "<đường-dẫn>/.frontend/tokens/generated/tokens.css";
@import "<đường-dẫn>/.frontend/tokens/generated/tailwind-v4.css";
/* team-frontend: wired */
```

Xoá các khối `@theme`, biến màu (`--background`, `--foreground`...) và khối `@media (prefers-color-scheme: dark)` do template Next.js sinh ra, vì chúng đè lên token của team. Xoá cả `body { background...; color...; font-family... }` mặc định nếu có.

**2.2' Tailwind v3** — đầu `GLOBAL_CSS` (trước `@tailwind base`) thêm `@import "<đường-dẫn>/.frontend/tokens/generated/tokens.css";` và dòng `/* team-frontend: wired */`. Trong `tailwind.config.(js|ts|mjs)` thêm:

```js
presets: [require("<đường-dẫn>/.frontend/tokens/generated/tailwind.preset.cjs")],
```

(nếu file config là ESM không có `require`, dùng `createRequire(import.meta.url)`). Đảm bảo `content` quét `./src/**/*.{ts,tsx}` và `./app/**/*.{ts,tsx}`. Xoá các biến màu/`body` mặc định của template nếu có.

**2.2'' Không có Tailwind** — chỉ cần `@import ".../tokens.css"` + dòng marker; viết CSS bằng biến `--ds-*` (`var(--ds-color-primary)`, `var(--ds-space-4)`...). Không cài thêm Tailwind trừ khi người dùng yêu cầu.

**2.3 Font Inter có tiếng Việt** (Next.js, `src/app/layout.tsx`):

```tsx
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin", "vietnamese"], display: "swap", variable: "--font-inter" });
// <html lang="vi" className={inter.variable}>
```

Trong `GLOBAL_CSS` thêm (đây là ghi đè **duy nhất** được phép với token):

```css
:root { --ds-font-sans: var(--font-inter, "Inter"), "Be Vietnam Pro", system-ui, sans-serif; }
```

Vite: cài `@fontsource-variable/inter` và `import "@fontsource-variable/inter"` ở entry; đặt `--ds-font-sans: "Inter Variable", system-ui, sans-serif`.
Đặt `lang="vi"` cho thẻ `<html>`.

**2.4 Template layout + component:** copy `.frontend/stacks/nextjs-tailwind/AppShell.tsx` và `PageHeader.tsx` vào `src/components/layout/`; copy **cả thư mục** `.frontend/stacks/nextjs-tailwind/ui/` vào `src/components/ui/`. Cài icon: `npm i lucide-react`. (Các thư viện khác — `sonner`, `react-hook-form`, `zod` — chỉ cài khi tính năng đầu tiên cần tới chúng, theo `stacks/nextjs-tailwind/stack.md`.)

**2.5 Dọn dẹp cấu hình:** thêm `".frontend"` vào `exclude` trong `tsconfig.json`; nếu có ESLint thêm `.frontend/**` vào ignore.

## 3. Mobile (Expo / React Native)

1. `npx expo install @expo-google-fonts/inter expo-font react-native-safe-area-context`
2. Copy `.frontend/stacks/react-native-expo/Screen.tsx` → `src/components/layout/Screen.tsx`; cả thư mục `.frontend/stacks/react-native-expo/ui/` → `src/components/ui/`. Sửa đường dẫn import `theme.native` trong `Screen.tsx` cho đúng vị trí `.frontend/tokens/generated/theme.native`.
3. Layout gốc (`app/_layout.tsx` với expo-router): load font bằng `useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold })`, giữ splash cho tới khi load xong, rồi bọc toàn app bằng `<ThemeProvider>` (từ `Screen.tsx`).
4. Thêm dòng chú thích `// team-frontend: wired` vào file layout gốc.
5. `tsconfig.json`: thêm `".frontend/stacks"` vào `exclude`.

## 4. Kiểm tra (bắt buộc trước khi báo xong)

1. Chạy build hoặc typecheck của project (`npm run build`, hoặc `npx tsc --noEmit`). Phải qua.
2. Tạo một trang thử dùng `AppShell` + `PageHeader` (web) hoặc `Screen` (mobile), chạy dev server, xác nhận trang hiển thị: nền xám nhạt, chữ Inter, sidebar/header đúng kích thước. Xoá hoặc giữ làm trang mẫu tuỳ yêu cầu.
3. Chạy `node .frontend/scripts/check-design.mjs src` — phải "Không có vi phạm".

## 5. Báo cho người dùng (3 dòng, ngôn ngữ đời thường)

- Đã nối quy chuẩn giao diện của team vào project.
- Từ giờ mọi trang/tính năng mới sẽ theo cùng màu, chữ, bố cục.
- (Nếu có) Việc chưa làm được và cần người kỹ thuật hỗ trợ.

Không liệt kê tên file, lệnh hay thuật ngữ kỹ thuật trừ khi người dùng hỏi.

## Không được làm

- Không sửa `.frontend/` (kể cả `tokens/`); chỉ **đọc**. Thay đổi quy chuẩn thực hiện ở repo trung tâm.
- Không tự thêm UI library khác, không đổi màu/font để "cho đẹp".
- Không xoá chỉ dẫn trong `CLAUDE.md`, `AGENTS.md`... đã có sẵn.
