/* GENERATED từ .frontend/tokens/tokens.json — KHÔNG sửa tay. Sửa tokens.json rồi chạy: node scripts/build.mjs
 * React Native / Expo. Cách dùng: xem .frontend/stacks/react-native-expo/stack.md
 */
export type ThemeMode = "light" | "dark";

export const colors = {
  light: {
    "primary": "#2563eb",
    "primaryHover": "#1d4ed8",
    "primaryActive": "#1e40af",
    "primarySubtle": "#eff6ff",
    "primaryFg": "#ffffff",
    "bg": "#f8fafc",
    "surface": "#ffffff",
    "surfaceHover": "#f1f5f9",
    "border": "#e2e8f0",
    "borderStrong": "#8392a6",
    "text": "#0f172a",
    "textSecondary": "#475569",
    "textMuted": "#64748b",
    "textDisabled": "#94a3b8",
    "overlay": "rgb(15 23 42 / 0.45)",
    "focusRing": "#2563eb",
    "success": "#15803d",
    "successSubtle": "#f0fdf4",
    "warning": "#b45309",
    "warningSubtle": "#fffbeb",
    "danger": "#b91c1c",
    "dangerSubtle": "#fef2f2",
    "info": "#0369a1",
    "infoSubtle": "#f0f9ff"
  },
  dark: {
    "primary": "#3b82f6",
    "primaryHover": "#60a5fa",
    "primaryActive": "#93c5fd",
    "primarySubtle": "#0c1a36",
    "primaryFg": "#0b1120",
    "bg": "#0b1120",
    "surface": "#111827",
    "surfaceHover": "#1f2937",
    "border": "#1f2937",
    "borderStrong": "#64748b",
    "text": "#f1f5f9",
    "textSecondary": "#cbd5e1",
    "textMuted": "#94a3b8",
    "textDisabled": "#64748b",
    "overlay": "rgb(0 0 0 / 0.6)",
    "focusRing": "#60a5fa",
    "success": "#4ade80",
    "successSubtle": "#052e16",
    "warning": "#fbbf24",
    "warningSubtle": "#451a03",
    "danger": "#f87171",
    "dangerSubtle": "#450a0a",
    "info": "#38bdf8",
    "infoSubtle": "#082f49"
  },
} as const;

export const space = {"1":4,"2":8,"3":12,"4":16,"6":24,"8":32,"12":48} as const;
export const radius = {"sm":4,"md":6,"lg":8,"xl":12,"full":9999} as const;
export const control = {"sm":36,"md":44,"lg":52} as const;
export const typography = {
  "caption": {
    "fontFamily": "Inter_400Regular",
    "fontSize": 13,
    "lineHeight": 18
  },
  "body": {
    "fontFamily": "Inter_400Regular",
    "fontSize": 16,
    "lineHeight": 24
  },
  "lead": {
    "fontFamily": "Inter_400Regular",
    "fontSize": 18,
    "lineHeight": 26
  },
  "h3": {
    "fontFamily": "Inter_600SemiBold",
    "fontSize": 18,
    "lineHeight": 26
  },
  "h2": {
    "fontFamily": "Inter_600SemiBold",
    "fontSize": 22,
    "lineHeight": 30
  },
  "h1": {
    "fontFamily": "Inter_600SemiBold",
    "fontSize": 28,
    "lineHeight": 36
  },
  "display": {
    "fontFamily": "Inter_600SemiBold",
    "fontSize": 34,
    "lineHeight": 42
  }
} as const;
export const shadow = {
  "sm": {
    "shadowColor": "#0f172a",
    "shadowOffset": {
      "width": 0,
      "height": 1
    },
    "shadowOpacity": 0.096,
    "shadowRadius": 1,
    "elevation": 1
  },
  "md": {
    "shadowColor": "#0f172a",
    "shadowOffset": {
      "width": 0,
      "height": 4
    },
    "shadowOpacity": 0.128,
    "shadowRadius": 6,
    "elevation": 3
  },
  "lg": {
    "shadowColor": "#0f172a",
    "shadowOffset": {
      "width": 0,
      "height": 12
    },
    "shadowOpacity": 0.192,
    "shadowRadius": 16,
    "elevation": 8
  }
} as const;
export const layout = {
  headerHeight: 52,
  tabBarHeight: 56,
  screenPadding: 16,
  touchTarget: 44,
} as const;
export const motion = { fast: 120, base: 200 } as const;
export const chart = {"light":["#2563eb","#ea580c","#0d9488","#7c3aed","#ca8a04","#db2777"],"dark":["#60a5fa","#fb923c","#2dd4bf","#a78bfa","#facc15","#f472b6"]} as const;
export const fonts = {"regular":"Inter_400Regular","medium":"Inter_500Medium","semibold":"Inter_600SemiBold"} as const;

export const getTheme = (mode: ThemeMode) => ({ mode, colors: colors[mode], space, radius, control, typography, shadow, layout, motion, fonts, chart: chart[mode] });
export type Theme = ReturnType<typeof getTheme>;
