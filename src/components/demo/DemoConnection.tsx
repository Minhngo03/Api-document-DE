"use client";

import { useState, type FormEvent } from "react";
import { Button, Input } from "@/components/ui";

export function DemoConnection() {
  const [busy, setBusy] = useState(false);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");

  async function connect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/demo-connection/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: form.get("username"), password: form.get("password") }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      setConnected(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Không kết nối được.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex max-w-narrow flex-col gap-4 rounded-lg border border-border bg-surface p-6">
      {connected ? (
        <p role="status" className="text-body">Đã kết nối. Mở Claude Desktop, nhập “Đăng demo này” kèm mô tả và link MP4, rồi bấm Gửi để xuất bản.</p>
      ) : (
        <form onSubmit={connect} className="flex flex-col gap-4">
          <p className="text-body text-text-secondary">Đăng nhập tài khoản website để cấp quyền đăng demo cho Claude Desktop trên máy này.</p>
          <Input label="Tên đăng nhập website" name="username" autoComplete="username" required />
          <Input label="Mật khẩu website" name="password" type="password" autoComplete="current-password" required />
          <Button type="submit" disabled={busy}>{busy ? "Đang kết nối…" : "Đăng nhập và kết nối"}</Button>
          {error && <p role="alert" className="text-body">{error}</p>}
        </form>
      )}
    </section>
  );
}
