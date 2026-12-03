"use client";

import { useState } from "react";
import { photoUrl } from "@/lib/types";
import { Icon } from "./Icon";

/* eslint-disable @next/next/no-img-element */
export default function PhotoViewer({ photos }: { photos: string[] }) {
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);

  if (photos.length === 0) {
    return (
      <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-2xl bg-tint text-sm text-muted">
        <Icon name="image" size={28} /> ยังไม่มีรูป
      </div>
    );
  }

  const cur = Math.min(i, photos.length - 1);
  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={() => setFull(true)} aria-label="ดูรูปเต็มจอ" className="relative block">
        <img src={photoUrl(photos[cur])} alt={`รูปที่ ${cur + 1}`} className="h-64 w-full rounded-2xl bg-tint object-cover" />
        {photos.length > 1 && (
          <span className="absolute right-2 bottom-2 rounded-full bg-ink/75 px-2.5 py-1 text-xs font-semibold text-white">
            {cur + 1} / {photos.length}
          </span>
        )}
      </button>
      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, k) => (
            <button
              key={p}
              type="button"
              onClick={() => setI(k)}
              aria-label={`รูปที่ ${k + 1}`}
              aria-current={k === cur}
              className={`size-18 shrink-0 overflow-hidden rounded-xl border-2 ${k === cur ? "border-brand" : "border-transparent"}`}
            >
              <img src={photoUrl(p)} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {full && (
        <div role="dialog" aria-modal="true" aria-label="รูปเต็มจอ" className="fixed inset-0 z-50 flex flex-col bg-black">
          <div className="flex items-center justify-between p-3 text-white">
            <span className="text-sm">
              {cur + 1} / {photos.length}
            </span>
            <button type="button" onClick={() => setFull(false)} aria-label="ปิด" className="flex size-11 items-center justify-center">
              <Icon name="x" />
            </button>
          </div>
          <img src={photoUrl(photos[cur])} alt={`รูปที่ ${cur + 1}`} className="min-h-0 flex-1 object-contain" />
          {photos.length > 1 && (
            <div className="flex gap-2 p-3">
              <button type="button" onClick={() => setI((cur - 1 + photos.length) % photos.length)} className="min-h-12 flex-1 rounded-xl bg-white/15 text-white">
                ‹ ก่อนหน้า
              </button>
              <button type="button" onClick={() => setI((cur + 1) % photos.length)} className="min-h-12 flex-1 rounded-xl bg-white/15 text-white">
                ถัดไป ›
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
