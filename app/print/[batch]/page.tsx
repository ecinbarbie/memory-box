import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { db } from "@/lib/supabase-server";
import { labelText } from "@/lib/types";
import { Icon } from "@/components/Icon";
import PrintButton from "@/components/PrintButton";

export const dynamic = "force-dynamic";

const SIZES = { s: { qr: 30, cols: 5 }, m: { qr: 38, cols: 4 }, l: { qr: 55, cols: 3 } } as const; // qr เป็น mm
const SIZE_LABELS: Record<keyof typeof SIZES, string> = { s: "เล็ก 3 ซม.", m: "กลาง 4 ซม.", l: "ใหญ่ 5.5 ซม." };

async function siteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export default async function PrintSheet({
  params,
  searchParams,
}: {
  params: Promise<{ batch: string }>;
  searchParams: Promise<{ size?: string }>;
}) {
  const { batch } = await params;
  const { size: sizeParam } = await searchParams;
  const sizeId: keyof typeof SIZES = sizeParam === "s" || sizeParam === "l" ? sizeParam : "m";
  const size = SIZES[sizeId];

  const batchNo = Number(batch);
  if (!Number.isInteger(batchNo)) notFound();

  const { data: boxes, error } = await db()
    .from("boxes")
    .select("id,label,name")
    .eq("batch", batchNo)
    .order("label");
  if (error) throw new Error(error.message);
  if (!boxes?.length) notFound();

  const base = await siteUrl();
  const labels = await Promise.all(
    (boxes ?? []).map(async (b) => ({
      ...b,
      svg: await QRCode.toString(`${base}/b/${b.id}`, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1e1b16", light: "#0000" } }),
    }))
  );
  const first = labels[0]?.label;
  const last = labels.at(-1)?.label;
  const used = labels.filter((b) => b.name !== null).length;

  return (
    <div className="mx-auto flex max-w-[210mm] flex-col gap-4 p-4 print:p-0">
      <div className="no-print flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/print" className="flex min-h-11 items-center gap-1 text-sm font-semibold text-brand">
            <Icon name="back" size={18} /> ชุด QR ทั้งหมด
          </Link>
          <Link href="/" className="flex min-h-11 items-center text-sm font-semibold text-muted">
            หน้าแรก
          </Link>
        </div>
        <h1 className="text-2xl font-bold">
          QR ชุดที่ {batchNo} · {first && labelText(first)} – {last && labelText(last)}
        </h1>
        <p className="text-sm leading-relaxed text-muted">
          กดพิมพ์ แล้วเลือกเครื่องพิมพ์ หรือเลือก &quot;บันทึกเป็น PDF&quot; เพื่อเอาไฟล์ไปพิมพ์ที่ร้าน ตั้งขนาดกระดาษ A4 และสเกล 100%
          ชุดนี้เก็บไว้ให้แล้ว กลับมาพิมพ์ซ้ำจากหน้า &quot;พิมพ์ QR&quot; ได้ทุกเมื่อ
        </p>
        <p className="text-sm text-muted">
          {labels.length} ดวง · ใส่ของแล้ว {used} · ยังว่าง {labels.length - used}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-muted">ขนาดสติกเกอร์</span>
          {(Object.keys(SIZES) as (keyof typeof SIZES)[]).map((id) => (
            <Link
              key={id}
              href={`/print/${batchNo}?size=${id}`}
              aria-current={id === sizeId ? "true" : undefined}
              className={`flex min-h-11 items-center rounded-xl border px-3 text-sm font-semibold ${
                id === sizeId ? "border-brand bg-brand text-white" : "border-line bg-white text-ink"
              }`}
            >
              {SIZE_LABELS[id]}
            </Link>
          ))}
        </div>
        <p className="rounded-xl bg-amber-soft px-3 py-2.5 text-[13px] text-amber">
          QR ชุดนี้ลิงก์ไปที่ <strong>{base}</strong> ถ้ายังไม่ใช่เว็บจริง ให้ตั้งค่า NEXT_PUBLIC_SITE_URL ก่อนพิมพ์
        </p>
        <PrintButton />
      </div>

      <div className="-mx-4 overflow-x-auto px-4 print:mx-0 print:overflow-visible print:px-0">
      <div className="print-sheet w-[210mm] rounded-xl border border-line bg-white p-[10mm] shadow-sm print:w-auto">
        <div
          className="grid gap-[3mm]"
          style={{ gridTemplateColumns: `repeat(${size.cols}, minmax(0, 1fr))` }}
        >
          {labels.map((b) => (
            <div
              key={b.id}
              className="qr-label flex flex-col items-center gap-[1.5mm] rounded-[2mm] border border-dashed border-[#b9af9e] p-[2mm]"
            >
              <div style={{ width: `${size.qr}mm`, height: `${size.qr}mm` }} dangerouslySetInnerHTML={{ __html: b.svg }} className="[&>svg]:size-full" />
              <span className="text-lg leading-none font-bold">{labelText(b.label)}</span>
              <span className="text-[9pt] text-muted">สแกนดูของในกล่อง</span>
            </div>
          ))}
        </div>
      </div>
      </div>
      <p className="no-print text-xs text-muted">บนมือถือเลื่อนซ้ายขวาเพื่อดูทั้งแผ่นได้</p>
    </div>
  );
}
