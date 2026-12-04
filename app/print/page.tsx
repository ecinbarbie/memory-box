import Link from "next/link";
import { createBlankBoxes, deleteBlankInBatch } from "@/app/actions";
import { listBatches } from "@/lib/batches";
import { labelText, thaiDateTime } from "@/lib/types";
import { Body, Screen, TopBar, btnPrimary } from "@/components/ui";
import { Icon } from "@/components/Icon";
import SubmitButton from "@/components/SubmitButton";
import ConfirmSubmit from "@/components/ConfirmSubmit";

export const dynamic = "force-dynamic";

const COUNTS = [12, 24, 48];
const SIZES = [
  { id: "s", label: "เล็ก 3 ซม." },
  { id: "m", label: "กลาง 4 ซม." },
  { id: "l", label: "ใหญ่ 5.5 ซม." },
];

export default async function PrintPage() {
  const batches = await listBatches();

  return (
    <Screen>
      <TopBar back="/" title="พิมพ์ QR เปล่า" />
      <Body>
        <p className="text-sm leading-relaxed text-muted">
          สร้าง QR ที่ยังไม่มีข้อมูลไว้ก่อน พิมพ์แล้วแปะกล่องได้เลย ค่อยสแกนใส่ชื่อและรูปทีหลัง
        </p>
        <form action={createBlankBoxes} className="flex flex-col gap-4">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-[13px] text-muted">จำนวนดวง</legend>
            <div className="flex gap-2">
              {COUNTS.map((n) => (
                <Radio key={n} name="count" value={String(n)} label={String(n)} defaultChecked={n === 24} />
              ))}
            </div>
          </fieldset>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-[13px] text-muted">ขนาดสติกเกอร์</legend>
            <div className="flex gap-2">
              {SIZES.map((s) => (
                <Radio key={s.id} name="size" value={s.id} label={s.label} defaultChecked={s.id === "m"} />
              ))}
            </div>
          </fieldset>
          <p className="text-xs text-muted">ใต้ QR ทุกดวงมีเลขกล่อง เช่น #07 ไว้ให้อ่านด้วยตาได้</p>
          <SubmitButton className={btnPrimary} pendingText="กำลังสร้าง QR…">
            <Icon name="print" size={20} /> สร้าง QR และไปหน้าพิมพ์
          </SubmitButton>
        </form>

        <section className="mt-2 flex flex-col gap-2.5">
          <h2 className="text-base font-semibold">ชุด QR ที่สร้างไว้</h2>
          {batches.length === 0 ? (
            <p className="text-sm leading-relaxed text-muted">
              ยังไม่เคยสร้าง QR เมื่อสร้างแล้วชุดนั้นจะมาอยู่ตรงนี้ กลับมากดพิมพ์ซ้ำได้ทุกเมื่อ
            </p>
          ) : (
            <>
              <p className="text-sm leading-relaxed text-muted">
                ทุกชุดที่สร้างถูกเก็บไว้ กดเปิดเพื่อพิมพ์ซ้ำได้ ถ้าชุดไหนสร้างเกินหรือยังไม่ได้พิมพ์ ลบ QR ที่ยังว่างออกได้ แล้วตัวเลข
                “QR ทั้งหมด” หน้าแรกจะลดลงตาม
              </p>
              {batches.map((b) => (
                <article key={b.batch} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[15px] font-semibold">
                      ชุดที่ {b.batch} · {labelText(b.first)} – {labelText(b.last)}
                    </h3>
                    <span className="shrink-0 text-xs text-muted">{thaiDateTime(b.created_at)}</span>
                  </div>
                  <p className="text-[13px] text-muted">
                    {b.total} ดวง · ใส่ของแล้ว {b.used} · ยังว่าง {b.blank}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/print/${b.batch}`}
                      className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line px-3 text-sm font-semibold text-brand"
                    >
                      <Icon name="print" size={18} /> เปิดหน้าพิมพ์
                    </Link>
                    {b.blank > 0 && (
                      <form action={deleteBlankInBatch}>
                        <input type="hidden" name="batch" value={b.batch} />
                        <ConfirmSubmit
                          message={`ลบ QR ที่ยังว่าง ${b.blank} ดวงของชุดที่ ${b.batch} ใช่ไหม ถ้าพิมพ์สติกเกอร์ชุดนี้ไปแล้ว สติกเกอร์ที่ยังว่างจะสแกนไม่ได้`}
                          pendingText="กำลังลบ…"
                          className="flex min-h-11 items-center justify-center rounded-xl border border-line px-3 text-sm font-semibold text-amber disabled:opacity-60"
                        >
                          ลบ QR ว่าง {b.blank} ดวง
                        </ConfirmSubmit>
                      </form>
                    )}
                  </div>
                </article>
              ))}
            </>
          )}
        </section>
      </Body>
    </Screen>
  );
}

function Radio({ name, value, label, defaultChecked }: { name: string; value: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex-1">
      <input type="radio" name={name} value={value} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="flex min-h-11.5 cursor-pointer items-center justify-center rounded-xl border border-line bg-white text-[15px] font-semibold peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-brand">
        {label}
      </span>
    </label>
  );
}
