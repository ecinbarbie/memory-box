"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { getUploadTargets, saveBox } from "@/app/actions";
import { compressImage } from "@/lib/image";
import { BUCKET, photoUrl, type Box } from "@/lib/types";
import { Icon } from "./Icon";
import { btnPrimary, btnSecondary } from "./ui";

type Photo = { key: string; path: string } | { key: string; file: File; preview: string };

const inputCls =
  "min-h-12.5 w-full rounded-xl border border-field bg-white px-3.5 text-base text-ink outline-none focus:border-brand";

export default function BoxForm({ box, mode }: { box: Box; mode: "setup" | "edit" }) {
  const [name, setName] = useState(box.name ?? "");
  const [location, setLocation] = useState(box.location ?? "");
  const [items, setItems] = useState<string[]>(box.items);
  const [draft, setDraft] = useState("");
  const [photos, setPhotos] = useState<Photo[]>(box.photos.map((p) => ({ key: p, path: p })));
  const [status, setStatus] = useState<"idle" | "saving">("idle");
  const [error, setError] = useState("");
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  // คืนหน่วยความจำของรูปตัวอย่างตอนออกจากหน้า
  const photosRef = useRef(photos);
  photosRef.current = photos;
  useEffect(
    () => () => photosRef.current.forEach((p) => "preview" in p && URL.revokeObjectURL(p.preview)),
    []
  );

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const next = [...files]
      .filter((f) => f.type.startsWith("image/") || f.name.match(/\.(heic|heif)$/i))
      .map((file) => ({ key: crypto.randomUUID(), file, preview: URL.createObjectURL(file) }));
    setPhotos((p) => [...p, ...next].slice(0, 30));
  };

  const removePhoto = (key: string) =>
    setPhotos((ps) => {
      const p = ps.find((x) => x.key === key);
      if (p && "preview" in p) URL.revokeObjectURL(p.preview);
      return ps.filter((x) => x.key !== key);
    });

  const addItems = (text: string) => {
    const parts = text.split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
    if (parts.length) setItems((xs) => [...xs, ...parts.filter((p) => !xs.includes(p))]);
    setDraft("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("กรุณาใส่ชื่อกล่อง");
      return;
    }
    setError("");
    setStatus("saving");
    try {
      const allItems = draft.trim() ? [...items, ...draft.split(",").map((s) => s.trim()).filter(Boolean)] : items;
      const fresh = photos.filter((p): p is Extract<Photo, { file: File }> => "file" in p);
      const targets = fresh.length ? await getUploadTargets(box.id, fresh.length) : [];
      const storage = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      ).storage.from(BUCKET);

      const uploaded = new Map<string, string>();
      await Promise.all(
        fresh.map(async (p, i) => {
          const blob = await compressImage(p.file);
          const { error } = await storage.uploadToSignedUrl(targets[i].path, targets[i].token, blob, {
            contentType: "image/jpeg",
          });
          if (error) throw new Error("อัปโหลดรูปไม่สำเร็จ ลองใหม่อีกครั้ง");
          uploaded.set(p.key, targets[i].path);
        })
      );

      await saveBox({
        id: box.id,
        name,
        location,
        items: allItems,
        photos: photos.map((p) => ("path" in p ? p.path : uploaded.get(p.key)!)),
      });
    } catch (err) {
      // redirect() ของ Next.js ส่งมาเป็น error พิเศษ ต้องปล่อยผ่าน
      if (err && typeof err === "object" && "digest" in err && String(err.digest).startsWith("NEXT_REDIRECT")) throw err;
      setError(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
      setStatus("idle");
    }
  };

  const saving = status === "saving";

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-3.5">
      <label className="flex flex-col gap-1.5 text-[13px] text-muted">
        ชื่อกล่อง
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="เช่น ของหน้าหนาว" maxLength={100} className={inputCls} />
      </label>
      <label className="flex flex-col gap-1.5 text-[13px] text-muted">
        วางไว้ที่ไหน (ไม่บังคับ)
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="เช่น ห้องเก็บของ ชั้นบน" maxLength={100} className={inputCls} />
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-[13px] text-muted">
          รูปของในกล่อง{photos.length > 0 && ` (${photos.length}) แตะ × เพื่อลบ`}
        </span>
        <div className="grid grid-cols-3 gap-2">
          {photos.map((p) => (
            <div key={p.key} className="relative h-26">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={"path" in p ? photoUrl(p.path) : p.preview} alt="" className="size-full rounded-xl object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(p.key)}
                aria-label="ลบรูปนี้"
                className="absolute top-1 right-1 flex size-8 items-center justify-center rounded-full bg-ink/75 text-white"
              >
                <Icon name="x" size={16} />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            className="flex h-26 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-brand bg-brand-soft text-[13px] font-semibold text-brand"
          >
            <Icon name="camera" size={26} /> ถ่ายรูป
          </button>
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            className="flex h-26 flex-col items-center justify-center gap-1.5 rounded-xl border border-line bg-white text-[13px] font-semibold"
          >
            <Icon name="image" size={26} /> เลือกจากเครื่อง
          </button>
        </div>
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
        <input ref={galleryRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="item-input" className="text-[13px] text-muted">
          ของในกล่อง (ไม่บังคับ) พิมพ์แล้วกด Enter หรือ +
        </label>
        {items.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {items.map((t) => (
              <span key={t} className="inline-flex min-h-8.5 items-center gap-0.5 rounded-full border border-line bg-white pr-1 pl-3 text-sm">
                {t}
                <button
                  type="button"
                  onClick={() => setItems((xs) => xs.filter((x) => x !== t))}
                  aria-label={`ลบ ${t}`}
                  className="flex size-7 items-center justify-center text-muted"
                >
                  <Icon name="x" size={16} />
                </button>
              </span>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <input
            id="item-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                addItems(draft);
              }
            }}
            placeholder="เช่น ผ้าห่ม, เสื้อกันหนาว"
            className={inputCls}
          />
          <button type="button" onClick={() => addItems(draft)} aria-label="เพิ่มรายการ" className="min-h-12.5 shrink-0 rounded-xl border border-line bg-white px-4 text-xl font-semibold">
            +
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-amber-soft px-3 py-2.5 text-sm text-amber">
          {error}
        </p>
      )}

      <div className="mt-auto flex gap-2 pt-2">
        {mode === "edit" && (
          <Link href={`/b/${box.id}`} className={btnSecondary}>
            ยกเลิก
          </Link>
        )}
        <button type="submit" disabled={saving} className={`${btnPrimary} flex-1`}>
          {saving ? "กำลังบันทึก…" : mode === "setup" ? "บันทึกกล่องนี้" : "บันทึกการเปลี่ยนแปลง"}
        </button>
      </div>
    </form>
  );
}
