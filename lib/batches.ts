import "server-only";
import { db } from "./supabase-server";

/** สรุป QR หนึ่งชุด (หนึ่งครั้งที่กดสร้าง) */
export interface BatchSummary {
  batch: number;
  total: number;
  used: number;
  blank: number;
  first: number;
  last: number;
  created_at: string;
}

/** รายการชุด QR ทั้งหมดที่เคยสร้าง ชุดใหม่สุดอยู่บน */
export async function listBatches(): Promise<BatchSummary[]> {
  const { data, error } = await db()
    .from("boxes")
    .select("label,batch,name,created_at")
    .order("label")
    .returns<{ label: number; batch: number; name: string | null; created_at: string }[]>();
  if (error) throw new Error(error.message);

  const byBatch = new Map<number, BatchSummary>();
  for (const row of data ?? []) {
    const b =
      byBatch.get(row.batch) ??
      { batch: row.batch, total: 0, used: 0, blank: 0, first: row.label, last: row.label, created_at: row.created_at };
    b.total += 1;
    if (row.name === null) b.blank += 1;
    else b.used += 1;
    if (row.label < b.first) b.first = row.label;
    if (row.label > b.last) b.last = row.label;
    if (row.created_at < b.created_at) b.created_at = row.created_at;
    byBatch.set(row.batch, b);
  }
  return [...byBatch.values()].sort((a, b) => b.batch - a.batch);
}
