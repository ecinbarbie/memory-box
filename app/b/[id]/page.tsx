import Link from "next/link";
import QRCode from "qrcode";
import { getBox } from "@/lib/get-box";
import { labelText, thaiDateTime } from "@/lib/types";
import { Body, Screen, Tag, TopBar, btnPrimary } from "@/components/ui";
import { Icon } from "@/components/Icon";
import BoxForm from "@/components/BoxForm";
import PhotoViewer from "@/components/PhotoViewer";

export const dynamic = "force-dynamic";

export default async function BoxPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const box = await getBox(id);

  // QR ยังว่าง: สแกนครั้งแรก ให้ตั้งค่ากล่อง
  if (box.name === null) {
    const qr = await QRCode.toString(id, { type: "svg", margin: 0, color: { dark: "#1e1b16", light: "#0000" } });
    return (
      <Screen>
        <TopBar back="/" title="ตั้งค่ากล่องใหม่" />
        <Body>
          <section className="flex items-center gap-3 rounded-2xl bg-amber-soft px-4 py-3.5">
            <div
              aria-hidden="true"
              className="flex size-13 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 [&>svg]:size-full"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-[15px] font-bold text-amber">QR {labelText(box.label)} ยังว่าง</span>
              <span className="text-[13px] text-[#5C3A0A]">ใส่ชื่อและถ่ายรูปของในกล่อง แล้วกดบันทึก</span>
            </div>
          </section>
          <BoxForm box={box} mode="setup" />
        </Body>
      </Screen>
    );
  }

  return (
    <Screen>
      <TopBar
        back="/"
        title={`กล่อง ${labelText(box.label)}`}
        right={
          <Link href={`/b/${box.id}/history`} aria-label="ประวัติการแก้ไข" className="flex size-11 items-center justify-center">
            <Icon name="clock" />
          </Link>
        }
      />
      <Body>
        <div className="flex flex-col gap-1">
          <h2 className="text-[26px] leading-tight font-bold">{box.name}</h2>
          {box.location && (
            <span className="flex items-center gap-1.5 text-sm text-muted">
              <Icon name="pin" size={16} /> {box.location}
            </span>
          )}
        </div>

        <PhotoViewer photos={box.photos} />

        <section className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <h3 className="text-base font-semibold">ของในกล่อง</h3>
            <span className="text-[13px] text-muted">{box.items.length} รายการ</span>
          </div>
          {box.items.length ? (
            <div className="flex flex-wrap gap-1.5">
              {box.items.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">ยังไม่ได้พิมพ์รายการ ดูจากรูปได้เลย</p>
          )}
        </section>

        <span className="text-xs text-muted">แก้ไขล่าสุด {thaiDateTime(box.updated_at)}</span>
        <Link href={`/b/${box.id}/edit`} className={`${btnPrimary} mt-auto`}>
          <Icon name="edit" size={20} /> แก้ไข / เปลี่ยนของในกล่อง
        </Link>
      </Body>
    </Screen>
  );
}
