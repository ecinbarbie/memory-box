import { getBox } from "@/lib/get-box";
import { db } from "@/lib/supabase-server";
import { restoreVersion } from "@/app/actions";
import { labelText, thaiDateTime, type HistoryRow } from "@/lib/types";
import { Body, Screen, TopBar } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { Thumb } from "@/components/Thumb";
import SubmitButton from "@/components/SubmitButton";

export const dynamic = "force-dynamic";

export default async function HistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const box = await getBox(id);
  const { data: rows, error } = await db()
    .from("box_history")
    .select("*")
    .eq("box_id", id)
    .order("created_at", { ascending: false })
    .limit(50)
    .returns<HistoryRow[]>();
  if (error) throw new Error(error.message);

  return (
    <Screen>
      <TopBar back={`/b/${id}`} title={`ประวัติกล่อง ${labelText(box.label)}`} />
      <Body>
        <p className="text-sm leading-relaxed text-muted">
          ทุกครั้งที่มีคนแก้ไข ระบบเก็บของเดิมไว้ ถ้าลบหรือแก้ผิดก็ย้อนกลับได้
        </p>
        {!rows?.length && <p className="text-sm text-muted">ยังไม่มีประวัติ</p>}
        {!!rows?.length && (
          <section className="rounded-2xl border border-line bg-white px-4">
            {rows.map((r, i) => (
              <div key={r.id} className={`flex gap-3 py-3.5 ${i ? "border-t border-[#EEE8DC]" : ""}`}>
                <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${i === 0 ? "bg-brand" : "bg-[#B9AF9E]"}`} />
                <div className="flex flex-1 flex-col gap-1.5">
                  <span className="text-[13px] text-muted">{thaiDateTime(r.created_at)}</span>
                  <span className="text-[15px] leading-snug">{r.summary}</span>
                  <div className="flex items-center gap-2">
                    <Thumb path={r.snapshot.photos[0]} className="h-12 w-16! rounded-lg" />
                    {i === 0 ? (
                      <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">เวอร์ชันปัจจุบัน</span>
                    ) : (
                      <form action={restoreVersion.bind(null, id, r.id)}>
                        <SubmitButton
                          pendingText="กำลังย้อนกลับ…"
                          className="flex min-h-10 items-center gap-1.5 rounded-[10px] border border-line bg-white px-3 text-[13px] font-semibold"
                        >
                          <Icon name="restore" size={16} /> ย้อนกลับ
                        </SubmitButton>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}
      </Body>
    </Screen>
  );
}
