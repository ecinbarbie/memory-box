"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/supabase-server";
import { newId } from "@/lib/ids";
import { BUCKET, type Box, type BoxSnapshot } from "@/lib/types";

const clean = (s: unknown) => (typeof s === "string" ? s.trim().slice(0, 200) : "");

/** สร้าง QR เปล่าหลายดวงพร้อมกัน แล้วพาไปหน้าพิมพ์ */
export async function createBlankBoxes(formData: FormData) {
  const count = Math.min(96, Math.max(1, Number(formData.get("count")) || 24));
  const size = ["s", "m", "l"].includes(String(formData.get("size"))) ? String(formData.get("size")) : "m";

  const [{ data: lastLabel }, { data: lastBatch }] = await Promise.all([
    db().from("boxes").select("label").order("label", { ascending: false }).limit(1),
    db().from("boxes").select("batch").order("batch", { ascending: false }).limit(1),
  ]);
  const startLabel = (lastLabel?.[0]?.label ?? 0) + 1;
  const batch = (lastBatch?.[0]?.batch ?? 0) + 1;

  const rows = Array.from({ length: count }, (_, i) => ({ id: newId(), label: startLabel + i, batch }));
  const { error } = await db().from("boxes").insert(rows);
  if (error) throw new Error("สร้าง QR ไม่สำเร็จ: " + error.message);

  revalidatePath("/");
  revalidatePath("/print");
  redirect(`/print/${batch}?size=${size}`);
}

/** ลบ QR ที่ยังไม่ได้ใส่ของในชุดนี้ ดวงที่ใส่ของแล้วไม่ถูกลบ */
export async function deleteBlankInBatch(formData: FormData) {
  const batch = Number(formData.get("batch"));
  if (!Number.isInteger(batch)) throw new Error("ไม่พบชุด QR นี้");

  const { error } = await db().from("boxes").delete().eq("batch", batch).is("name", null);
  if (error) throw new Error("ลบ QR ว่างไม่สำเร็จ: " + error.message);

  revalidatePath("/");
  revalidatePath("/print");
  redirect("/print");
}

/** ออกลิงก์อัปโหลดรูปชั่วคราว ให้เบราว์เซอร์อัปโหลดตรงไปที่ Supabase Storage */
export async function getUploadTargets(boxId: string, count: number) {
  const { data: box } = await db().from("boxes").select("id").eq("id", boxId).maybeSingle();
  if (!box) throw new Error("ไม่พบกล่องนี้");
  const n = Math.min(20, Math.max(0, count));
  const targets: { path: string; token: string }[] = [];
  for (let i = 0; i < n; i++) {
    const path = `${boxId}/${Date.now()}-${newId(6)}.jpg`;
    const { data, error } = await db().storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !data) throw new Error("ขอลิงก์อัปโหลดไม่สำเร็จ");
    targets.push({ path, token: data.token });
  }
  return targets;
}

function summarize(before: BoxSnapshot | null, after: BoxSnapshot): string {
  if (!before || before.name === null) return `ตั้งค่ากล่องครั้งแรก · ${after.photos.length} รูป ${after.items.length} รายการ`;
  const parts: string[] = [];
  if (before.name !== after.name) parts.push(`เปลี่ยนชื่อเป็น "${after.name}"`);
  if ((before.location ?? "") !== (after.location ?? "")) parts.push(`เปลี่ยนที่วาง`);
  const addedPhotos = after.photos.filter((p) => !before.photos.includes(p)).length;
  const removedPhotos = before.photos.filter((p) => !after.photos.includes(p)).length;
  if (addedPhotos) parts.push(`เพิ่มรูป ${addedPhotos} รูป`);
  if (removedPhotos) parts.push(`ลบรูป ${removedPhotos} รูป`);
  const addedItems = after.items.filter((x) => !before.items.includes(x));
  const removedItems = before.items.filter((x) => !after.items.includes(x));
  const quote = (xs: string[]) => xs.slice(0, 3).map((x) => `"${x}"`).join(" ") + (xs.length > 3 ? ` และอีก ${xs.length - 3}` : "");
  if (addedItems.length) parts.push(`เพิ่ม ${quote(addedItems)}`);
  if (removedItems.length) parts.push(`เอา ${quote(removedItems)} ออก`);
  return parts.length ? parts.join(" · ") : "บันทึกโดยไม่มีการเปลี่ยนแปลง";
}

async function writeBox(id: string, after: BoxSnapshot, summary: string) {
  const search = [after.name, after.location, ...after.items].filter(Boolean).join(" ").toLowerCase();
  const { error } = await db()
    .from("boxes")
    .update({ ...after, search_text: search, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error("บันทึกไม่สำเร็จ: " + error.message);
  await db().from("box_history").insert({ box_id: id, summary, snapshot: after });
}

/** บันทึกกล่อง ใช้ทั้งตอนตั้งค่าครั้งแรกและตอนแก้ไข */
export async function saveBox(input: {
  id: string;
  name: string;
  location: string;
  items: string[];
  photos: string[];
}) {
  const { data: current } = await db().from("boxes").select("*").eq("id", input.id).maybeSingle<Box>();
  if (!current) throw new Error("ไม่พบกล่องนี้");

  const name = clean(input.name);
  if (!name) throw new Error("กรุณาใส่ชื่อกล่อง");
  // รับเฉพาะรูปที่อยู่ในโฟลเดอร์ของกล่องนี้
  const photos = input.photos.filter((p) => typeof p === "string" && p.startsWith(`${input.id}/`)).slice(0, 30);
  const items = [...new Set(input.items.map(clean).filter(Boolean))].slice(0, 200);
  const after: BoxSnapshot = { name, location: clean(input.location) || null, items, photos };

  await writeBox(input.id, after, summarize(current, after));
  revalidatePath(`/b/${input.id}`);
  revalidatePath("/");
  redirect(`/b/${input.id}`);
}

/** ย้อนกล่องกลับไปเป็นเวอร์ชันในประวัติ (เวอร์ชันปัจจุบันยังอยู่ในประวัติ ย้อนกลับมาได้อีก) */
export async function restoreVersion(boxId: string, historyId: number) {
  const { data: row } = await db()
    .from("box_history")
    .select("snapshot,created_at")
    .eq("id", historyId)
    .eq("box_id", boxId)
    .maybeSingle<{ snapshot: BoxSnapshot; created_at: string }>();
  if (!row) throw new Error("ไม่พบเวอร์ชันนี้");
  const when = new Date(row.created_at).toLocaleString("th-TH", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Bangkok",
  });
  await writeBox(boxId, row.snapshot, `ย้อนกลับไปเป็นเวอร์ชัน ${when}`);
  revalidatePath(`/b/${boxId}`);
  revalidatePath("/");
  redirect(`/b/${boxId}`);
}
