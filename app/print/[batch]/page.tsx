import Link from "next/link";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { db } from "@/lib/supabase-server";
import { labelText } from "@/lib/types";
import { Icon } from "@/components/Icon";
import PrintButton from "@/components/PrintButton";

export const dynamic = "force-dynamic";

const SIZES = { s: { qr: 30, cols: 5 }, m: { qr: 38, cols: 4 }, l: { qr: 55, cols: 3 } } as const; // qr เป็น mm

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
  const size = SIZES[(sizeParam as keyof typeof SIZES) ?? "m"] ?? SIZES.m;

  const { data: boxes, error } = await db()
    .from("boxes")
    .select("id,label")
    .eq("batch", Number(batch))
    .order("label");
  if (error) throw new Error(error.message);

  const base = await siteUrl();
  const labels = await Promise.all(
    (boxes ?? []).map(async (b) => ({
      ...b,
      svg: await QRCode.toString(`${base}/b/${b.id}`, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1e1b16", light: "#0000" } }),
    }))
  );
  const first = labels[0]?.label;
  const last = labels.at(-1)?.label;

  return (
    <div className="mx-auto flex max-w-[210mm] flex-col gap-4 p-4 print:p-0">
      <div className="no-print flex flex-col gap-3">
        <Link href="/" className="flex min-h-11 items-center gap-1 text-sm font-semibold text-brand">
          <Icon name="back" size={18} /> กลับหน้าแรก
        </Link>
        <h1 className="text-2xl font-bold">
          QR ชุดที่ {batch} · {first && labelText(first)} – {last && labelText(last)}
        </h1>
        <p className="text-sm leading-relaxed text-muted">
          กดพิมพ์ แล้วเลือกเครื่องพิมพ์ หรือเลือก &quot;บันทึกเป็น PDF&quot; เพื่อเอาไฟล์ไปพิมพ์ที่ร้าน ตั้งขนาดกระดาษ A4 และสเกล 100%
        </p>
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
