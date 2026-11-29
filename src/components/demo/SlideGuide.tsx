"use client";
/**
 * Slide hướng dẫn: mỗi slide một bước thao tác (video + điểm cần chú ý).
 * Chuyển slide bằng nút Trước/Tiếp, chấm tròn, hoặc phím ← → khi đang ở trong khung slide.
 */
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize, RotateCcw } from "lucide-react";
import { Button, cn } from "@/components/ui";
import type { DemoSlide } from "@/lib/demos";
import { Rich } from "./Rich";

export function SlideGuide({ slides, hint }: { slides: DemoSlide[]; hint?: string }) {
  const [i, setI] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const s = slides[i];
  const go = (n: number) => setI(Math.max(0, Math.min(slides.length - 1, n)));

  // Đổi slide: dừng video cũ, nạp video mới từ đầu.
  useEffect(() => { video.current?.load(); }, [i]);

  const replay = () => { const v = video.current; if (v) { v.currentTime = 0; void v.play(); } };
  const fullscreen = () => { void video.current?.requestFullscreen?.(); };

  const multi = slides.length > 1; // một video duy nhất: ẩn số bước, chấm chọn và nút Trước/Tiếp
  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Slide hướng dẫn"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).tagName === "VIDEO") return;
        if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); }
      }}
      className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 md:p-6"
    >
      {multi && <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-caption font-semibold uppercase text-primary">Bước {i + 1} / {slides.length}</span>
        <div className="flex items-center gap-2" role="tablist" aria-label="Chọn bước">
          {slides.map((x, k) => (
            <button
              key={x.title}
              type="button"
              role="tab"
              aria-selected={k === i}
              aria-label={`Bước ${k + 1}: ${x.title}`}
              onClick={() => go(k)}
              className={cn("size-3 rounded-full", k === i ? "bg-primary" : "bg-border-strong hover:bg-text-muted")}
            />
          ))}
        </div>
      </div>}

      <div aria-live="polite" className="flex flex-col gap-2">
        <h3 className="text-h3">{s.title}</h3>
        <p className="text-body text-text-secondary"><Rich text={s.desc} /></p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        <div className="flex flex-col gap-3 lg:col-span-3">
          <video
            ref={video}
            key={s.video}
            controls
            playsInline
            preload="metadata"
            className="aspect-video w-full rounded-lg bg-text"
            aria-label={`Video: ${s.title}`}
          >
            {/* #t=0.5: hiện khung hình đầu làm ảnh xem trước thay cho màn đen. */}
            <source src={`${s.video}#t=0.5`} type="video/mp4" />
          </video>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" icon={<RotateCcw size={16} />} onClick={replay}>Phát lại</Button>
            <Button variant="secondary" size="sm" icon={<Maximize size={16} />} onClick={fullscreen}>Toàn màn hình</Button>
            {hint && <span className="text-caption text-text-muted">{hint}</span>}
          </div>
        </div>
        <aside className="flex flex-col gap-3 rounded-lg border border-border bg-bg p-4">
          <h4 className="text-body font-semibold">Điểm cần chú ý</h4>
          <ol className="flex list-decimal flex-col gap-2 pl-6 text-body text-text-secondary">
            {s.notes.map((n) => <li key={n}><Rich text={n} /></li>)}
          </ol>
        </aside>
      </div>

      {multi && <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
        <Button variant="secondary" icon={<ChevronLeft size={16} />} onClick={() => go(i - 1)} disabled={i === 0}>Trước</Button>
        <span className="hidden text-caption text-text-muted md:inline">← → để chuyển bước</span>
        <Button variant={i === slides.length - 1 ? "secondary" : "primary"} onClick={() => go(i + 1)} disabled={i === slides.length - 1}>
          Tiếp <ChevronRight size={16} aria-hidden="true" />
        </Button>
      </div>}
    </div>
  );
}
