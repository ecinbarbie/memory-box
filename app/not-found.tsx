import Link from "next/link";
import { Screen, btnPrimary } from "@/components/ui";
import { Icon } from "@/components/Icon";

export default function NotFound() {
  return (
    <Screen>
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-tint text-muted">
          <Icon name="box" size={30} />
        </span>
        <h1 className="text-xl font-bold">ไม่พบกล่องนี้</h1>
        <p className="text-sm leading-relaxed text-muted">QR นี้อาจไม่ได้สร้างจากแอปนี้ หรือลิงก์ไม่ครบ</p>
        <Link href="/" className={`${btnPrimary} w-full`}>
          กลับหน้าแรก
        </Link>
      </main>
    </Screen>
  );
}
