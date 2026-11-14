/**
 * Copy vào src/components/layout/Screen.tsx (chỉnh đường dẫn import theme cho đúng).
 * ThemeProvider + useTheme + Screen (safe area, header, cuộn, padding chuẩn).
 * Mọi giá trị lấy từ theme — không viết số/màu tự do.
 */
import React, { createContext, useContext, useMemo, type ReactNode } from "react";
import { ScrollView, Text, View, Pressable, useColorScheme, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getTheme, type Theme, type ThemeMode } from "../../../.frontend/tokens/generated/theme.native";

const ThemeContext = createContext<Theme>(getTheme("light"));
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children, mode }: { children: ReactNode; mode?: ThemeMode }) {
  const system = useColorScheme();
  const theme = useMemo(() => getTheme(mode ?? (system === "dark" ? "dark" : "light")), [mode, system]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

type ScreenProps = {
  title: string;
  onBack?: () => void;
  headerRight?: ReactNode;
  scroll?: boolean;
  children: ReactNode;
};

export function Screen({ title, onBack, headerRight, scroll = true, children }: ScreenProps) {
  const t = useTheme();
  const body = (
    <View style={{ padding: t.layout.screenPadding, gap: t.space[4] }}>{children}</View>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.colors.bg }} edges={["top", "left", "right"]}>
      {/* Header */}
      <View
        style={{
          height: t.layout.headerHeight,
          flexDirection: "row",
          alignItems: "center",
          gap: t.space[2],
          paddingHorizontal: t.layout.screenPadding,
          backgroundColor: t.colors.surface,
          borderBottomWidth: 1,
          borderBottomColor: t.colors.border,
        }}
      >
        {onBack && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            onPress={onBack}
            hitSlop={t.space[2]}
            style={{ minWidth: t.layout.touchTarget, minHeight: t.layout.touchTarget, justifyContent: "center" }}
          >
            <Text style={[t.typography.body, { color: t.colors.primary }]}>←</Text>
          </Pressable>
        )}
        <Text accessibilityRole="header" numberOfLines={1} style={[t.typography.h3, { color: t.colors.text, flex: 1 }]}>
          {title}
        </Text>
        {headerRight}
      </View>

      {/* Content */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {scroll ? <ScrollView keyboardShouldPersistTaps="handled">{body}</ScrollView> : body}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
