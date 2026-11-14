/**
 * Button — variant: primary | secondary | ghost | danger. Size: sm | md | lg (md = 44, đạt vùng chạm).
 * Có pressed, disabled, loading. Nút chính ở form: fullWidth. Nhãn là động từ cụ thể ("Lưu thay đổi").
 * Nút chỉ có icon: để label="" và bắt buộc truyền accessibilityLabel.
 */
import React from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { useTheme } from "../layout/Screen";
import { Text } from "./Text";

type Props = {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  /** Bắt buộc nếu label rỗng (nút chỉ có icon). */
  accessibilityLabel?: string;
};

export function Button({ label, onPress, variant = "primary", size = "md", loading, disabled, fullWidth, icon, accessibilityLabel }: Props) {
  const t = useTheme();
  const c = t.colors;
  const isDisabled = disabled || loading;

  const palette = {
    primary: { bg: c.primary, pressed: c.primaryActive, fg: c.primaryFg, border: "transparent" },
    secondary: { bg: c.surface, pressed: c.surfaceHover, fg: c.text, border: c.borderStrong },
    ghost: { bg: "transparent", pressed: c.surfaceHover, fg: c.primary, border: "transparent" },
    danger: { bg: c.danger, pressed: c.danger, fg: c.primaryFg, border: "transparent" },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      onPress={onPress}
      hitSlop={t.layout.touchTarget > t.control[size] ? (t.layout.touchTarget - t.control[size]) / 2 : 0}
      style={({ pressed }) => ({
        height: t.control[size],
        alignSelf: fullWidth ? "stretch" : "flex-start",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: t.space[2],
        paddingHorizontal: size === "sm" ? t.space[3] : t.space[4],
        borderRadius: t.radius.md,
        borderWidth: 1,
        borderColor: palette.border,
        backgroundColor: pressed ? palette.pressed : palette.bg,
        opacity: isDisabled && !loading ? 0.5 : 1,
      })}
    >
      {loading ? <ActivityIndicator color={palette.fg} /> : icon ? <View>{icon}</View> : null}
      {label ? <Text style={{ color: palette.fg, fontFamily: t.typography.h3.fontFamily }}>{label}</Text> : null}
    </Pressable>
  );
}
