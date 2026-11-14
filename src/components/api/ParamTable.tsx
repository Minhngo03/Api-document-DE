"use client";
import { Check } from "lucide-react";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui";
import { useEnv } from "@/components/env/EnvProvider";
import type { Param } from "@/lib/schema";

/** Bảng tham số: chỉ hiện cột nào có dữ liệu (kiểu, bắt buộc, ví dụ). */
export function ParamTable({ params, caption }: { params: Param[]; caption: string }) {
  const { resolve } = useEnv();
  const hasType = params.some((p) => p.type);
  const hasReq = params.some((p) => p.required !== undefined);
  const hasValue = params.some((p) => p.value);
  return (
    <Table aria-label={caption}>
      <THead>
        <Tr>
          <Th>Tham số</Th>
          {hasType && <Th>Kiểu</Th>}
          {hasReq && <Th align="center">Bắt buộc</Th>}
          {hasValue && <Th>Ví dụ</Th>}
          <Th>Mô tả</Th>
        </Tr>
      </THead>
      <TBody>
        {params.map((p, i) => (
          <Tr key={p.key + i}>
            <Td className="align-top">
              <code className="font-mono text-caption">{p.key}</code>
              {p.disabled && <span className="ml-2 text-caption text-text-muted">(tắt)</span>}
            </Td>
            {hasType && <Td className="align-top text-text-secondary">{p.type}{p.length ? ` (${p.length})` : ""}</Td>}
            {hasReq && (
              <Td align="center" className="align-top">
                {p.required ? <Check size={16} aria-label="Bắt buộc" className="inline text-success" /> : <span className="sr-only">Không</span>}
              </Td>
            )}
            {hasValue && <Td className="align-top">{p.value ? <code className="break-all font-mono text-caption">{resolve(p.value)}</code> : null}</Td>}
            <Td className="whitespace-pre-wrap align-top text-text-secondary">{p.description || "Không có mô tả trong tài liệu gốc"}</Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
