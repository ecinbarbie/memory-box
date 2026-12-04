import Link from "next/link";
import { db } from "@/lib/supabase-server";
import { labelText, type Box } from "@/lib/types";
import { Icon } from "@/components/Icon";
import { btnPrimary } from "@/components/ui";
import { Thumb } from "@/components/Thumb";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [{ count: total }, { count: filled }, { data: recent, error }] = await Promise.all([
    db().from("boxes").select("id", { count: "exact", head: true }),
    db().from("boxes").select("id", { count: "exact", head: true }).not("name", "is", null),
    db()
      .from("boxes")
      .select("*")
      .not("name", "is", null)
      .order("updated_at", { ascending: false })
      .limit(40)
      .returns<Box[]>(),
  ]);
  if (error) throw new Error(error.message);

  const t = total ?? 0;
  const f = filled ?? 0;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <main className="flex flex-1 flex-col gap-3.5 px-5 pt-5 pb-32">
        <header className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <p className="text-[13px] text-muted">กล่องนี้มีอะไร</p>
            <h1 className="text-[26px] font-bold">กล่องทั้งหมด</h1>
          </div>
          <Link
            href="/print"
            className="flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 text-sm font-semibold"
          >
            <Icon name="print" size={18} /> พิมพ์ QR
          </Link>
        </header>

        <form action="/search" className="flex min-h-12.5 items-center gap-2.5 rounded-[14px] border border-field bg-white px-3.5 text-muted">
          <Icon name="search" size={20} />
          <input
            name="q"
            type="search"
            aria-label="หาของ"
            placeholder="หาของ เช่น สายชาร์จ ผ้าห่ม"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none"
          />
        </form>

        <div className="grid grid-cols-3 gap-2">
          <Stat value={t} label="QR ที่สร้างไว้" />
          <Stat value={f} label="มีของแล้ว" />
          <Link href="/print" className="flex flex-col rounded-2xl bg-amber-soft px-3 py-2.5">
            <span className="text-[22px] font-bold text-amber">{t - f}</span>
            <span className="text-xs text-amber">ยังว่าง · จัดการ</span>
          </Link>
        </div>

        {t === 0 ? (
          <section className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4">
            <p className="text-[15px] font-semibold">เริ่มจากพิมพ์ QR เปล่า</p>
            <p className="text-sm leading-relaxed text-muted">
              สร้าง QR ไว้หลาย ๆ ดวง พิมพ์แล้วแปะกล่อง จากนั้นสแกนทีละกล่องเพื่อใส่ชื่อและถ่ายรูปของข้างใน
            </p>
            <Link href="/print" className={btnPrimary}>
              <Icon name="print" size={20} /> สร้าง QR เปล่า
            </Link>
          </section>
        ) : (
          <>
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-semibold">แก้ไขล่าสุด</h2>
              <span className="text-[13px] text-muted">{f} กล่อง</span>
            </div>
            {f === 0 && <p className="text-sm text-muted">ยังไม่มีกล่องที่ใส่ของ ลองสแกน QR ที่แปะไว้ดู</p>}
            <div className="grid grid-cols-2 gap-2.5">
              {(recent ?? []).map((b) => (
                <Link
                  key={b.id}
                  href={`/b/${b.id}`}
                  className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-2.5"
                >
                  <Thumb path={b.photos[0]} className="h-24" />
                  <span className="flex flex-col gap-0.5">
                    <span className="text-xs font-semibold text-brand">{labelText(b.label)}</span>
                    <span className="text-[15px] leading-snug font-semibold">{b.name}</span>
                    <span className="text-xs text-muted">
                      {b.items.length} รายการ{b.location ? ` · ${b.location}` : ""}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 bg-linear-to-t from-ground via-ground/90 to-transparent px-5 pt-6 pb-[max(env(safe-area-inset-bottom),20px)]">
        <div className="mx-auto max-w-md">
          <Link href="/scan" className={`${btnPrimary} min-h-14.5 text-[17px] shadow-[0_6px_20px_rgba(31,79,191,0.28)]`}>
            <Icon name="scan" /> สแกน QR กล่อง
          </Link>
        </div>
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col rounded-2xl border border-line bg-white px-3 py-2.5">
      <span className="text-[22px] font-bold">{value}</span>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}
