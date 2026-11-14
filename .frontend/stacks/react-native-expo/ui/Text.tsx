/**
 * Text — chữ chuẩn của app. Luôn dùng thay cho <Text> của react-native để có đúng font/cỡ/màu từ theme.
 * variant: display | h1 | h2 | h3 | lead | body | caption.  color: tên màu trong theme.colors.
 * Ví dụ: <Text variant="h2">Đơn hàng</Text>   <Text variant="caption" color="textMuted">Cập nhật 5 phút trước</Text>
 */
import React from "react";
import { Text as RNText, type TextProps } from "react-native";
import { useTheme } from "../layout/Screen";

type Props = TextProps & {
  variant?: "display" | "h1" | "h2" | "h3" | "lead" | "body" | "caption";
  color?: keyof ReturnType<typeof useTheme>["colors"];
};

export function Text({ variant = "body", color = "text", style, accessibilityRole, ...rest }: Props) {
  const t = useTheme();
  const isHeading = variant === "display" || variant === "h1" || variant === "h2" || variant === "h3";
  return (
    <RNText
      accessibilityRole={accessibilityRole ?? (isHeading ? "header" : undefined)}
      style={[t.typography[variant], { color: t.colors[color] }, style]}
      {...rest}
    />
  );
}
