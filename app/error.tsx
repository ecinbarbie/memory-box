"use client";

import { Screen, btnPrimary } from "@/components/ui";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  const setup = /NEXT_PUBLIC_SUPABASE_URL|SUPABASE_SERVICE_ROLE_KEY|relation .* does not exist|schema cache/i.test(error.message);
  return (
    <Screen>
      <main className="flex flex-1 flex-col justify-center gap-4 px-6">
        <h1 className="text-xl font-bold">{setup ? "ยังตั้งค่าฐานข้อมูลไม่ครบ" : "มีบางอย่างผิดพลาด"}</h1>
        <p className="text-sm leading-relaxed text-muted">
          {setup
            ? "ตรวจว่าใส่ค่าใน .env.local (หรือ Environment Variables ใน Vercel) ครบ และรันไฟล์ supabase/schema.sql ใน Supabase แล้ว"
            : "ลองใหม่อีกครั้ง ถ้ายังไม่ได้ ให้เช็กอินเทอร์เน็ต"}
        </p>
        <pre className="overflow-x-auto rounded-xl bg-white p-3 text-xs text-muted">{error.message}</pre>
        <button type="button" onClick={reset} className={btnPrimary}>
          ลองใหม่
        </button>
      </main>
    </Screen>
  );
}
