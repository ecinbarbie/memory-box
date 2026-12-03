"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import jsQR from "jsqr";
import { Screen, TopBar } from "@/components/ui";

type Detector = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> };

function boxIdFrom(text: string): string | null {
  const m = text.match(/\/b\/([A-Za-z0-9]{6,20})(?:[/?#]|$)/);
  return m ? m[1] : null;
}

export default function ScanPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [msg, setMsg] = useState("หันกล้องไปที่ QR บนกล่อง");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    const Native = (globalThis as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    const detector = Native ? new Native({ formats: ["qr_code"] }) : null;

    const found = (text: string) => {
      const id = boxIdFrom(text);
      if (id) {
        stopped = true;
        setMsg("เจอแล้ว กำลังเปิดกล่อง…");
        router.push(`/b/${id}`);
      } else {
        setMsg("QR นี้ไม่ใช่ของแอปกล่องนี้มีอะไร");
      }
    };

    const tick = async () => {
      if (stopped) return;
      const v = videoRef.current;
      if (v && v.readyState >= 2) {
        try {
          if (detector) {
            const codes = await detector.detect(v);
            if (codes[0]) found(codes[0].rawValue);
          } else {
            const scale = 640 / Math.max(v.videoWidth, v.videoHeight);
            canvas.width = Math.round(v.videoWidth * scale);
            canvas.height = Math.round(v.videoHeight * scale);
            ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
            const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
            if (code?.data) found(code.data);
          }
        } catch {
          // ข้ามเฟรมที่อ่านไม่ได้
        }
      }
      if (!stopped) raf = requestAnimationFrame(tick);
    };

    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((s) => {
        if (stopped) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        const v = videoRef.current!;
        v.srcObject = s;
        v.play().catch(() => {});
        raf = requestAnimationFrame(tick);
      })
      .catch(() => {
        setFailed(true);
        setMsg("เปิดกล้องไม่ได้ อนุญาตให้ใช้กล้องในการตั้งค่าเบราว์เซอร์ หรือใช้แอปกล้องของมือถือสแกนแทนก็ได้");
      });

    if (!navigator.mediaDevices) {
      setFailed(true);
      setMsg("เบราว์เซอร์นี้เปิดกล้องไม่ได้ (ต้องเปิดผ่าน https) ใช้แอปกล้องของมือถือสแกนแทนได้");
    }

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [router]);

  return (
    <Screen>
      <TopBar back="/" title="สแกน QR กล่อง" />
      <main className="flex flex-1 flex-col gap-4 px-5 pt-3 pb-6">
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl bg-ink">
          <video ref={videoRef} playsInline muted className="size-full object-cover" />
          {!failed && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-[18%] rounded-3xl border-4 border-white/85 shadow-[0_0_0_999px_rgba(0,0,0,0.35)]" />
          )}
        </div>
        <p role="status" className="text-center text-[15px] text-muted">
          {msg}
        </p>
      </main>
    </Screen>
  );
}
