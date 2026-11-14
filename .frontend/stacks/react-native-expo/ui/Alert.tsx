/**
 * Alert — banner thông báo cố định trong màn hình (lỗi chặn người dùng, lưu ý quan trọng).
 * Phản hồi ngắn sau hành động → dùng toast, không dùng Alert. Tiêu đề nên nêu rõ loại ("Lỗi", "Lưu ý") để không chỉ dựa vào màu.
 */
import React, { type ReactNode } from "react";
import { View } from "react-native";
import { useTheme } from "../layout/Screen";
import { Text } from "./Text";

export type AlertTone = "info" | "success" | "warning" | "danger";

export function Alert({ tone = "info", title, message, action }: { tone?: AlertTone; title?: string; message?: string; action?: ReactNode }) {
  const t = useTheme();
  const c = t.colors;
  const palette = {
    info: { bg: c.infoSubtle, bar: c.info },
    success: { bg: c.successSubtle, bar: c.success },
    warning: { bg: c.warningSubtle, bar: c.warning },
    danger: { bg: c.dangerSubtle, bar: c.danger },
  }[tone];

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion={tone === "danger" || tone === "warning" ? "assertive" : "polite"}
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        gap: t.space[3],
        padding: t.space[4],
        borderRadius: t.radius.lg,
        borderLeftWidth: t.space[1],
        borderLeftColor: palette.bar,
        backgroundColor: palette.bg,
      }}
    >
      <View style={{ flex: 1, gap: t.space[1] }}>
        {title ? <Text style={{ fontFamily: t.fonts.medium }}>{title}</Text> : null}
        {message ? <Text color="textSecondary">{message}</Text> : null}
      </View>
      {action}
    </View>
  );
}
