"use client";
/**
 * Select — ô chọn gốc của trình duyệt (tốt cho bàn phím, mobile, screen reader).
 * Ví dụ: <Select label="Trạng thái" placeholder="Chọn trạng thái"><option value="open">Đang mở</option></Select>
 */
import { forwardRef, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { Field, controlClass, useField, type FieldProps } from "./Field";
import { cn } from "./cn";

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & FieldProps & { placeholder?: string };

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, helper, error, required, id: idProp, className, placeholder, children, ...rest },
  ref,
) {
  const { id, controlProps } = useField(idProp, { helper, error, required });
  return (
    <Field id={id} label={label} helper={helper} error={error} required={required} className={className}>
      <div className="relative">
        <select ref={ref} className={cn(controlClass(!!error), "h-control-md appearance-none pr-8")} {...controlProps} {...rest}>
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {children}
        </select>
        <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" />
      </div>
    </Field>
  );
});
