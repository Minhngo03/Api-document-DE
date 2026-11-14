/**
 * ListItem — một hàng của danh sách; thay cho Table trên mobile (không dùng bảng nhiều cột).
 * Dòng chính (title), dòng phụ (subtitle, caption muted), nội dung bên phải (thường là Badge hoặc số tiền).
 * Dùng trong FlatList; bọc nhiều hàng trong <Card> hoặc để trên nền màn hình.
 *
 *   <FlatList data={orders} keyExtractor={(o) => o.id}
 *     renderItem={({ item }) => (
 *       <ListItem title={item.code} subtitle={item.customer} divider right={<Badge label="Hoàn thành" tone="success" />}
 *                 onPress={() => router.push(`/orders/${item.id}`)} />
 *     )}
 *     ListEmptyComponent={<EmptyState title="Chưa có đơn hàng" />} />
 */
import React, { type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { useTheme } from "../layout/Screen";
import { Text } from "./Text";

type Props = {
  title: string;
  subtitle?: string;
  /** Dòng phụ thứ hai, vd. ngày giờ. */
  meta?: string;
  right?: ReactNode;
  onPress?: () => void;
  /** Kẻ đường mảnh dưới hàng (bỏ ở hàng cuối). */
  divider?: boolean;
  accessibilityLabel?: string;
};

export function ListItem({ title, subtitle, meta, right, onPress, divider, accessibilityLabel }: Props) {
  const t = useTheme();
  const row = (pressed: boolean) => ({
    minHeight: t.layout.touchTarget,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: t.space[3],
    paddingVertical: t.space[3],
    paddingHorizontal: t.space[4],
    backgroundColor: pressed ? t.colors.surfaceHover : "transparent",
    borderBottomWidth: divider ? 1 : 0,
    borderBottomColor: t.colors.border,
  });
  const body = (
    <>
      <View style={{ flex: 1, gap: t.space[1] }}>
        <Text variant="body" numberOfLines={1} style={{ fontFamily: t.fonts.medium }}>{title}</Text>
        {subtitle ? <Text variant="caption" color="textSecondary" numberOfLines={1}>{subtitle}</Text> : null}
        {meta ? <Text variant="caption" color="textMuted" numberOfLines={1}>{meta}</Text> : null}
      </View>
      {right}
    </>
  );

  if (!onPress) return <View style={row(false)}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? title} onPress={onPress} style={({ pressed }) => row(pressed)}>
      {body}
    </Pressable>
  );
}
