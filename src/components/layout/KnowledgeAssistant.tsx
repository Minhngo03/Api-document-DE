"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, MessageCircle, Minus, Paperclip, Plus, X } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui";
import { controlClass } from "@/components/ui/Field";
import { Rich } from "@/components/demo/Rich";
import { KnowledgeAnswer } from "./KnowledgeAnswer";

type Source = { title: string; href: string; detail: string; category: string };
type Turn = { question: string; fileName?: string; sources?: Source[]; message?: string; answer?: string; provider?: string; providerError?: string; error?: string };
const acceptedFiles = ".txt,.md,.json,.csv,.tsv,.yaml,.yml,.xml,.log";
const fileLimit = 64 * 1024;

export function KnowledgeAssistant() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachOpen, setAttachOpen] = useState(false);
  const [attachError, setAttachError] = useState("");
  const chatLog = useRef<HTMLDivElement>(null);
  const latestReply = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const messageInput = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  function attach(file?: File) {
    if (!file) return;
    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!acceptedFiles.split(",").includes(extension) || !file.size || file.size > fileLimit) {
      setAttachError("Chọn file văn bản, JSON, CSV, YAML, XML hoặc log tối đa 64 KB.");
      return;
    }
    setAttachment(file);
    setAttachError("");
  }

  function minimize() {
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus());
  }

  useEffect(() => { if (open) messageInput.current?.focus(); }, [open]);

  useEffect(() => {
    const log = chatLog.current;
    if (!open || !log) return;
    const reply = latestReply.current;
    log.scrollTop = reply
      ? log.scrollTop + reply.getBoundingClientRect().top - log.getBoundingClientRect().top
      : log.scrollHeight;
  }, [open, turns]);

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || (!question.trim() && !attachment)) return;
    const file = attachment;
    const current = question.trim() || "Kiểm tra nội dung file này và chỉ ra điểm cần lưu ý.";
    const previous = turns.at(-1)?.question;
    const followUp = /^(còn|vậy|thế|tham số|ví dụ|cụ thể|nó|cần (?:các )?API)(?=\s|[?,.:]|$)/iu.test(current);
    const query = followUp && previous ? `${previous}\n${current}`.slice(0, 1000) : current;
    setBusy(true);
    setQuestion("");
    setAttachOpen(false);
    const turn = { question: current, fileName: file?.name };
    setTurns((items) => [...items, turn]);
    try {
      const response = await fetch("/api/knowledge/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query, attachment: file ? { name: file.name, text: await file.text() } : undefined }),
      });
      const { sources, message, answer, provider, providerError, error } = await response.json();
      if (!response.ok) throw new Error(error || "Không xử lý được câu hỏi. Hãy thử lại.");
      if (!providerError) setAttachment(null);
      else if (file) setQuestion(current);
      setTurns((items) => [...items.slice(0, -1), { ...turn, sources, message, answer, provider, providerError }]);
    } catch (error) {
      setQuestion(current);
      setTurns((items) => [...items.slice(0, -1), { ...turn, error: error instanceof Error ? error.message : "Không xử lý được câu hỏi." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!open && <div className="fixed bottom-6 right-6 z-40">
        <Button ref={launcher} onClick={() => setOpen(true)} icon={<MessageCircle size={20} />}>Hỏi AI</Button>
      </div>}
      {open && <section
        aria-labelledby="knowledge-chat-title"
        onKeyDown={(event) => { if (event.key === "Escape") minimize(); }}
        className="fixed inset-3 z-40 flex min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-surface text-body text-text shadow-lg sm:inset-y-6 sm:left-auto sm:right-6 sm:w-full sm:max-w-narrow"
      >
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-primary-subtle p-2 text-primary"><MessageCircle size={20} aria-hidden /></span>
            <div>
              <h2 id="knowledge-chat-title" className="text-h3 text-text">Trợ lý API</h2>
              <p className="text-caption text-text-secondary">API Base và demo tích hợp</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="secondary" size="sm" icon={<Plus size={16} />} disabled={busy} onClick={() => {
              setTurns([]);
              setQuestion("");
              setAttachment(null);
              setAttachError("");
              setAttachOpen(false);
              messageInput.current?.focus();
            }}>Phiên mới</Button>
            <Button variant="ghost" size="sm" aria-label="Thu nhỏ chat" icon={<Minus size={16} />} onClick={minimize} />
          </div>
        </header>
          <div ref={chatLog} role="log" aria-label="Cuộc trò chuyện" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain bg-bg p-4">
            <p className="self-start rounded-lg bg-surface-hover p-3">Bạn muốn tìm API nào hoặc tìm hiểu luồng tích hợp nào?</p>
            {turns.map((turn, index) => (
              <div key={index} className="flex flex-col gap-2">
                <div className="max-w-full self-end whitespace-pre-wrap break-words rounded-lg bg-primary-subtle p-3 text-text">
                  {turn.fileName && <p className="flex items-center gap-1 text-caption"><Paperclip size={14} /><span className="min-w-0 truncate">{turn.fileName}</span></p>}
                  <p>{turn.question}</p>
                </div>
                <div ref={index === turns.length - 1 ? latestReply : undefined} className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-surface p-4">
                  {turn.providerError && <p className="text-caption text-text-secondary">{turn.providerError}</p>}
                  {turn.error ? <p>{turn.error}</p> : !turn.sources ? <p>Đang xử lý câu hỏi…</p> : turn.sources.length === 0 && !turn.answer ? (
                    <p>{turn.message || "Chưa tìm thấy tài liệu phù hợp. Bạn có thể thêm tên ứng dụng, phiên bản Base hoặc thao tác cần thực hiện."}</p>
                  ) : (
                    <>
                      {turn.answer ? (
                        <>
                          <KnowledgeAnswer text={turn.answer} />
                          <p className="border-t border-border pt-2 text-caption text-text-secondary">{turn.provider}</p>
                        </>
                      ) : <p>{turn.message || `Tôi tìm thấy ${turn.sources.length} tài liệu liên quan:`}</p>}
                      {turn.sources.length > 0 && <details open={!turn.answer} className="rounded-md bg-surface-hover p-2">
                        <summary className="cursor-pointer text-caption font-medium text-text">Nguồn tham khảo ({turn.sources.length})</summary>
                      {turn.sources.map((source) => (
                        <article key={source.href} className="flex flex-col gap-1 border-t border-border pt-2">
                          <span className="text-caption">{source.category}</span>
                          <Link href={source.href} onClick={() => setOpen(false)} className="font-medium text-primary hover:underline">{source.title}</Link>
                          {!turn.answer && <p className="whitespace-pre-line break-words"><Rich text={source.detail} /></p>}
                        </article>
                      ))}
                      </details>}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        <footer className="flex flex-col gap-2 border-t border-border bg-surface px-4 py-3">
          {attachment && <div className="flex min-w-0 items-center gap-2 text-caption">
            <Paperclip size={16} className="shrink-0" /><span className="min-w-0 truncate">{attachment.name}</span>
            <Button variant="ghost" size="sm" aria-label="Bỏ tệp đính kèm" icon={<X size={16} />} disabled={busy} onClick={() => setAttachment(null)} />
          </div>}
          {attachError && <p role="alert" className="text-caption text-danger">{attachError}</p>}
          <form onSubmit={ask} className="flex items-end gap-2">
            <div className="relative shrink-0">
              {attachOpen && <div className="absolute bottom-full left-0 mb-2 min-w-max rounded-lg border border-border bg-surface p-1 shadow-lg">
                <Button type="button" variant="ghost" icon={<Paperclip size={16} />} onClick={() => {
                  fileInput.current?.click();
                  setAttachOpen(false);
                }}>Đính kèm tệp</Button>
              </div>}
              <Button type="button" variant="secondary" aria-label="Thêm vào tin nhắn" aria-expanded={attachOpen} icon={<Plus size={18} />}
                disabled={busy} onClick={() => setAttachOpen((value) => !value)} />
              <input ref={fileInput} type="file" accept={acceptedFiles} hidden onChange={(event) => {
                attach(event.currentTarget.files?.[0]);
                event.currentTarget.value = "";
              }} />
            </div>
            <textarea ref={messageInput} aria-label="Tin nhắn" rows={1}
              className={`${controlClass()} knowledge-composer min-h-control-md max-h-48 min-w-0 flex-1 resize-none py-2`}
              placeholder="Hỏi về API hoặc mô tả luồng tích hợp…" value={question}
              onChange={(event) => setQuestion(event.target.value)} maxLength={1000}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }} />
            <Button type="submit" aria-label="Gửi tin nhắn" icon={<ArrowUp size={18} />} disabled={busy || (!question.trim() && !attachment)} />
          </form>
        </footer>
      </section>}
    </>
  );
}
