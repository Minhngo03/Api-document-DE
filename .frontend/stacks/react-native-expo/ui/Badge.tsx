/**
 * Badge — nhãn trạng thái, luôn có chữ.
 * Map chuẩn: Hoàn thành/Hoạt động → success · Chờ/Đang xử lý → warning · Lỗi/Từ chối/Quá hạn → danger
 *            Thông tin/Mới → info · Nháp/Không hoạt động → neutral · Nổi bật → primary
 */
import React from "react";
import { View } from "react-native";
import { useTheme } from "../layout/Screen";
import { Text } from "./Text";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral" | "primary";

export function Badge({ label, tone = "neutral" }: { label: string; tone?: BadgeTone }) {
  const t = useTheme();
  const c = t.colors;
  const palette = {
    success: { bg: c.successSubtle, fg: c.success },
    warning: { bg: c.warningSubtle, fg: c.warning },
    danger: { bg: c.dangerSubtle, fg: c.danger },
    info: { bg: c.infoSubtle, fg: c.info },
    primary: { bg: c.primarySubtle, fg: c.primary },
    neutral: { bg: c.surfaceHover, fg: c.textSecondary },
  }[tone];

  return (
    <View
      style={{
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: t.space[1],
        paddingHorizontal: t.space[2],
        paddingVertical: t.space[1],
        borderRadius: t.radius.sm,
        backgroundColor: palette.bg,
      }}
    >
      <View style={{ width: t.space[2], height: t.space[2], borderRadius: t.radius.full, backgroundColor: palette.fg }} />
      <Text variant="caption" style={{ color: palette.fg, fontFamily: t.fonts.medium }}>{label}</Text>
    </View>
  );
}
