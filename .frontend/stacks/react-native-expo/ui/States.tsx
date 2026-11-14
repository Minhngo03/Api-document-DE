/**
 * Trạng thái dữ liệu bắt buộc: Skeleton (loading), EmptyState (rỗng), ErrorState (lỗi + Thử lại).
 * Ví dụ:
 *   loading ? <Skeleton size="md" />
 *   : error ? <ErrorState onRetry={refetch} />
 *   : items.length === 0 ? <EmptyState title="Chưa có đơn hàng" description="Tạo đơn đầu tiên." action={<Button label="Tạo đơn hàng" />} />
 */
import React, { useEffect, useRef, type ReactNode } from "react";
import { AccessibilityInfo, Animated, View } from "react-native";
import { useTheme } from "../layout/Screen";
import { Button } from "./Button";
import { Text } from "./Text";

/** Khối giả lập nội dung khi đang tải. size lấy chiều cao từ theme.control (sm 36 · md 44 · lg 52). */
export function Skeleton({ size = "sm", fullWidth = true }: { size?: "sm" | "md" | "lg"; fullWidth?: boolean }) {
  const t = useTheme();
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || reduce) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.5, duration: t.motion.base * 4, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: t.motion.base * 4, useNativeDriver: true }),
        ]),
      );
      loop.start();
    });
    return () => { cancelled = true; loop?.stop(); };
  }, [opacity, t.motion.base]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ opacity, height: t.control[size], alignSelf: fullWidth ? "stretch" : "flex-start", borderRadius: t.radius.md, backgroundColor: t.colors.surfaceHover }}
    />
  );
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: "center", gap: t.space[3], paddingVertical: t.space[12], paddingHorizontal: t.space[4] }}>
      {icon ? <View accessibilityElementsHidden>{icon}</View> : null}
      <Text variant="h3" style={{ textAlign: "center" }}>{title}</Text>
      {description ? <Text color="textSecondary" style={{ textAlign: "center" }}>{description}</Text> : null}
      {action}
    </View>
  );
}

export function ErrorState({
  title = "Không tải được dữ liệu",
  description = "Đã có lỗi xảy ra. Vui lòng thử lại.",
  onRetry,
}: { title?: string; description?: string; onRetry?: () => void }) {
  return (
    <EmptyState
      title={title}
      description={description}
      action={onRetry ? <Button label="Thử lại" variant="secondary" onPress={onRetry} /> : undefined}
    />
  );
}
