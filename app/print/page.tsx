import { createBlankBoxes } from "@/app/actions";
import { Body, Screen, TopBar, btnPrimary } from "@/components/ui";
import { Icon } from "@/components/Icon";
import SubmitButton from "@/components/SubmitButton";

const COUNTS = [12, 24, 48];
const SIZES = [
  { id: "s", label: "เล็ก 3 ซม." },
  { id: "m", label: "กลาง 4 ซม." },
  { id: "l", label: "ใหญ่ 5.5 ซม." },
];

export default function PrintPage() {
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
