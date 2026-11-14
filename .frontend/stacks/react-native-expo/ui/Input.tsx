/**
 * Input — ô nhập có nhãn, gợi ý, lỗi, dấu * bắt buộc. Cao 44, chữ 16 (tránh iOS tự zoom).
 * Chọn đúng bàn phím: keyboardType="email-address" | "numeric" | "phone-pad"; secureTextEntry cho mật khẩu.
 * Ví dụ: <Input label="Email" keyboardType="email-address" autoCapitalize="none" required error={errors.email?.message}
 *          value={value} onChangeText={setValue} />
 * Dùng với react-hook-form qua <Controller>.
 */
import React, { forwardRef, useState } from "react";
import { TextInput, View, type TextInputProps } from "react-native";

type TextInputHandle = React.ComponentRef<typeof TextInput>;
import { useTheme } from "../layout/Screen";
import { Text } from "./Text";

type Props = Omit<TextInputProps, "style"> & {
  label: string;
  helper?: string;
  error?: string;
  required?: boolean;
  /** Nhiều dòng (tối thiểu 3 dòng). */
  multiline?: boolean;
};

export const Input = forwardRef<TextInputHandle, Props>(function Input(
  { label, helper, error, required, multiline, editable = true, onFocus, onBlur, ...rest },
  ref,
) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? t.colors.danger : focused ? t.colors.focusRing : t.colors.borderStrong;

  return (
    <View style={{ gap: t.space[1] }}>
      <Text variant="body" style={{ fontFamily: t.fonts.medium }}>
        {label}
        {required ? <Text color="danger"> *</Text> : null}
      </Text>
      <TextInput
        ref={ref}
        multiline={multiline}
        editable={editable}
        accessibilityLabel={label}
        accessibilityHint={error}
        placeholderTextColor={t.colors.textMuted}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        style={[
          t.typography.body,
          {
            minHeight: multiline ? t.typography.body.lineHeight * 3 + t.space[3] * 2 : t.control.md,
            paddingHorizontal: t.space[3],
            paddingVertical: multiline ? t.space[3] : 0,
            textAlignVertical: multiline ? "top" : "center",
            borderRadius: t.radius.md,
            borderWidth: focused ? 2 : 1,
            borderColor,
            backgroundColor: editable ? t.colors.surface : t.colors.surfaceHover,
            color: editable ? t.colors.text : t.colors.textDisabled,
          },
        ]}
        {...rest}
      />
      {error ? (
        <Text variant="caption" color="danger" accessibilityLiveRegion="polite">{error}</Text>
      ) : helper ? (
        <Text variant="caption" color="textMuted">{helper}</Text>
      ) : null}
    </View>
  );
});
