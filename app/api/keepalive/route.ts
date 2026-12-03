import { db } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

// Vercel Cron เรียกวันละครั้ง ให้ Supabase เห็นว่ามีการใช้งาน จะได้ไม่โดนหยุด
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const { count, error } = await db()
    .from("boxes")
    .select("id", { count: "exact", head: true });
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  return Response.json({ ok: true, boxes: count, at: new Date().toISOString() });
}