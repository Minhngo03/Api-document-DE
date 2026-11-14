# Stack: React Native (Expo) — mobile

**Cách hiện thực** cho mobile. Quy chuẩn chung ở các thư mục khác; riêng layout/component mobile xem `layout/mobile-app-shell.md` và `components/mobile.md`.

> Lưu ý: phần RN trong bộ này mới được sinh và kiểm tra về cú pháp/cấu trúc, **chưa chạy trên thiết bị thật**. Chạy thử trên một app Expo mẫu trước khi áp dụng cho dự án.

## Thư viện (team chốt; chỉ dùng đúng bộ này)

| Việc | Thư viện |
|---|---|
| Điều hướng | `expo-router` (hoặc React Navigation) |
| Font | `@expo-google-fonts/inter` + `expo-font` |
| Icon | `lucide-react-native` (hoặc bộ team chọn — chỉ một) |
| Safe area | `react-native-safe-area-context` |
| Form | `react-hook-form` + `zod` |
| Danh sách | `FlatList` (hoặc `@shopify/flash-list`) |

Không dùng UI kit có sẵn style riêng (NativeBase, React Native Paper...) vì sẽ lệch token.

## Token

Sau khi cài, token nằm ở `.frontend/tokens/generated/theme.native.ts`. Import trực tiếp hoặc qua `ThemeProvider` trong `Screen.tsx`:

```tsx
import { useTheme } from "@/.frontend/stacks/react-native-expo/Screen"; // hoặc copy file vào src/
const theme = useTheme();
<Text style={[theme.typography.h2, { color: theme.colors.text }]}>Đơn hàng</Text>
<View style={{ padding: theme.space[4], borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface }} />
```

Quy tắc: **không có số/màu tự viết** trong `StyleSheet`; mọi giá trị lấy từ `theme`.

## Font

```tsx
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter";
const [loaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
```

Tên font khớp `font.native` trong `tokens.json`. Chữ tiếng Việt cần Inter bản đầy đủ (bản Google Fonts có hỗ trợ).

## Dark mode

`useColorScheme()` của React Native → `getTheme(mode)`. Có thể ép chế độ qua cài đặt app.

## Template

- `Screen.tsx` — ThemeProvider, `useTheme`, `Screen` (safe area + header + cuộn + padding màn hình).
- `ui/` — bộ component dùng chung (copy **nguyên thư mục** vào `src/components/ui/`).

`Screen.tsx` vào `src/components/layout/`.

## Component dùng chung (`ui/`)

Import: `import { Text, Button, Input, Card } from "@/components/ui";` (hoặc đường dẫn tương đối). **Luôn dùng các component này; không dùng `<Text>` của react-native trực tiếp** (để có đúng font/cỡ/màu).

| Component | Dùng cho | Điểm chính |
|---|---|---|
| `Text` | Mọi chữ | `variant` display/h1/h2/h3/lead/body/caption · `color` = tên màu trong theme (`textMuted`, `danger`...) |
| `Button` | Mọi nút | `variant` primary/secondary/ghost/danger · `size` · `loading` · `fullWidth` · `icon`. Cao 44 |
| `Input` | Ô nhập (cả nhiều dòng) | `label`, `helper`, `error`, `required`, `multiline`; truyền `keyboardType` đúng loại |
| `Badge` | Trạng thái | `tone` success/warning/danger/info/neutral/primary |
| `Card` | Khung nội dung | `title`, `action`; truyền `onPress` để bấm được |
| `Alert` | Banner cố định | `tone`, `title`, `message` |
| `Skeleton`, `EmptyState`, `ErrorState` | Loading / rỗng / lỗi | `ErrorState onRetry={...}` |
| `ListItem` | **Thay cho Table**: một hàng danh sách | `title`, `subtitle`, `meta`, `right` (thường là Badge), `onPress`, `divider`; dùng trong `FlatList` |
| `SegmentedControl` | **Thay cho Tabs** | `items`, `value`, `onChange`, `label`; 2–4 mục chia đều, 5 mục cuộn ngang |

**Chưa có** (làm sau, theo `components/mobile.md`): BottomSheet, Select/DatePicker, Toast, Avatar.

## Kiểm tra

`node .frontend/scripts/check-design.mjs src` bắt màu hex và số tự viết trong `fontSize/padding/margin/borderRadius/gap`.
