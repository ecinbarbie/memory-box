import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/** Supabase ฝั่งเซิร์ฟเวอร์ ใช้ secret key ข้าม RLS ได้ จึงห้าม import ในไฟล์ฝั่งเบราว์เซอร์ */
export function db(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("ยังไม่ได้ตั้งค่า NEXT_PUBLIC_SUPABASE_URL หรือ SUPABASE_SERVICE_ROLE_KEY ใน .env.local");
  }
  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}
