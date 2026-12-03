export interface Box {
  id: string;
  label: number;
  batch: number;
  name: string | null;
  location: string | null;
  items: string[];
  photos: string[];
  updated_at: string;
  created_at: string;
}

export interface BoxSnapshot {
  name: string | null;
  location: string | null;
  items: string[];
  photos: string[];
}

export interface HistoryRow {
  id: number;
  box_id: string;
  summary: string;
  snapshot: BoxSnapshot;
  created_at: string;
}

export const BUCKET = "box-photos";

export const labelText = (n: number) => "#" + String(n).padStart(2, "0");

export function photoUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
}

export function thaiDateTime(iso: string): string {
  return new Date(iso).toLocaleString("th-TH", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Bangkok",
  });
}
