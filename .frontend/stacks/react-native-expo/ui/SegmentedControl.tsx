/**
 * SegmentedControl — thay Tabs trên mobile. 2–4 mục: chia đều chiều ngang; 5 mục: cuộn ngang. Không quá 5.
 *   const [tab, setTab] = useState("info");
 *   <SegmentedControl label="Chi tiết đơn hàng" value={tab} onChange={setTab}
 *     items={[{ id: "info", label: "Thông tin" }, { id: "history", label: "Lịch sử" }]} />
 * Nội dung bên dưới tự render theo `tab`.
 */
import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useTheme } from "../layout/Screen";
import { Text } from "./Text";

export type SegmentItem = { id: string; label: string; disabled?: boolean };

export function SegmentedControl({
  items, value, onChange, label,
}: { items: SegmentItem[]; value: string; onChange: (id: string) => void; label: string }) {
  const t = useTheme();
  const scrollable = items.length > 4;

  const segments = items.map((it) => {
    const selected = it.id === value;
    return (
      <Pressable
        key={it.id}
        accessibilityRole="tab"
        accessibilityState={{ selected, disabled: !!it.disabled }}
        disabled={it.disabled}
        onPress={() => onChange(it.id)}
        style={{
          flex: scrollable ? undefined : 1,
          minHeight: t.control.sm,
          paddingHorizontal: t.space[3],
          alignItems: "center",
          justifyContent: "center",
          borderRadius: t.radius.md,
          backgroundColor: selected ? t.colors.surface : "transparent",
          opacity: it.disabled ? 0.5 : 1,
        }}
      >
        <Text
          variant="body"
          numberOfLines={1}
          style={{ color: selected ? t.colors.primary : t.colors.textSecondary, fontFamily: selected ? t.fonts.semibold : t.fonts.medium }}
        >
          {it.label}
        </Text>
      </Pressable>
    );
  });

  const track = {
    flexDirection: "row" as const,
    gap: t.space[1],
    padding: t.space[1],
    borderRadius: t.radius.lg,
    backgroundColor: t.colors.surfaceHover,
  };

  if (scrollable) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" accessibilityLabel={label} contentContainerStyle={track}>
        {segments}
      </ScrollView>
    );
  }
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={track}>
      {segments}
    </View>
  );
}
