/**
 * Card — khung nội dung chuẩn (padding 16). Truyền onPress để thành card bấm được (có phản hồi khi chạm).
 * Ví dụ: <Card title="Thông tin khách hàng" action={<Button label="Sửa" variant="ghost" size="sm" />}>...</Card>
 */
import React, { type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useTheme } from "../layout/Screen";
import { Text } from "./Text";

type Props = {
  title?: string;
  action?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  children?: ReactNode;
};

export function Card({ title, action, onPress, accessibilityLabel, children }: Props) {
  const t = useTheme();
  const box = (pressed: boolean) => ({
    gap: t.space[3],
    padding: t.space[4],
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: pressed ? t.colors.surfaceHover : t.colors.surface,
  });
  const content = (
    <>
      {(title || action) && (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: t.space[2] }}>
          {title ? <Text variant="h3" style={{ flex: 1 }}>{title}</Text> : null}
          {action}
        </View>
      )}
      {children}
    </>
  );

  if (!onPress) return <View style={box(false)}>{content}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? title} onPress={onPress} style={({ pressed }) => box(pressed)}>
      {content}
    </Pressable>
  );
}
