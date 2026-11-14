"use client";
/**
 * Input, Textarea — có sẵn nhãn, gợi ý, lỗi, dấu * bắt buộc. Tương thích react-hook-form: {...register("email")}.
 * Ví dụ: <Input label="Email" type="email" required error={errors.email?.message} {...register("email")} />
 */
import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Field, controlClass, useField, type FieldProps } from "./Field";
import { cn } from "./cn";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & FieldProps;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, helper, error, required, id: idProp, className, ...rest },
  ref,
) {
  const { id, controlProps } = useField(idProp, { helper, error, required });
  return (
    <Field id={id} label={label} helper={helper} error={error} required={required} className={className}>
      <input ref={ref} className={cn(controlClass(!!error), "h-control-md")} {...controlProps} {...rest} />
    </Field>
  );
});

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, helper, error, required, id: idProp, className, rows = 3, ...rest },
  ref,
) {
  const { id, controlProps } = useField(idProp, { helper, error, required });
  return (
    <Field id={id} label={label} helper={helper} error={error} required={required} className={className}>
      <textarea ref={ref} rows={rows} className={cn(controlClass(!!error), "py-2")} {...controlProps} {...rest} />
    </Field>
  );
});
