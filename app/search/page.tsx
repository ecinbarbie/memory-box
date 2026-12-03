import Link from "next/link";
import { db } from "@/lib/supabase-server";
import { labelText, type Box } from "@/lib/types";
import { Body, Screen } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { Thumb } from "@/components/Thumb";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 50);
  let results: Box[] = [];
  if (q) {
    // ตัดอักขระพิเศษของรูปแบบ ilike ออก
    const safe = q.toLowerCase().replace(/[%_,()\\]/g, " ");
    const { data, error } = await db()
      .from("boxes")
      .select("*")
      .not("name", "is", null)
      .ilike("search_text", `%${safe}%`)
      .order("updated_at", { ascending: false })
      .limit(50)
      .returns<Box[]>();
    if (error) throw new Error(error.message);
    results = data ?? [];
  }
  const needle = q.toLowerCase();

  return (
    <Screen>
      <header className="flex items-center gap-1.5 pt-3 pr-4 pb-1 pl-2">
        <Link href="/" aria-label="ย้อนกลับ" className="flex size-11 shrink-0 items-center justify-center">
          <Icon name="back" />
        </Link>
        <form action="/search" className="flex min-h-12 flex-1 items-center gap-2 rounded-[14px] border-2 border-brand bg-white px-3 text-muted">
          <Icon name="search" size={18} />
          <input
            name="q"
            type="search"
            defaultValue={q}
            autoFocus={!q}
            aria-label="หาของ"
            placeholder="หาของ เช่น สายชาร์จ"
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none"
          />
        </form>
      </header>
      <Body>
        {q && (
          <span className="text-sm text-muted">
            {results.length ? (
              <>
                เจอใน <strong className="text-ink">{results.length} กล่อง</strong>
              </>
            ) : (
              <>ไม่เจอ &quot;{q}&quot; ในกล่องไหนเลย</>
            )}
          </span>
        )}
        {results.map((b) => {
          const matches = b.items.filter((it) => it.toLowerCase().includes(needle));
          return (
            <Link key={b.id} href={`/b/${b.id}`} className="flex gap-3 rounded-2xl border border-line bg-white p-3">
              <Thumb path={b.photos[0]} className="size-19 shrink-0" />
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-xs font-semibold text-brand">{labelText(b.label)}</span>
                <span className="text-[15px] font-semibold">{b.name}</span>
                {b.location && <span className="text-xs text-muted">{b.location}</span>}
                {matches.slice(0, 4).map((m) => (
                  <span key={m} className="text-[13px] leading-snug">
                    <Highlight text={m} needle={needle} />
                  </span>
                ))}
              </div>
            </Link>
          );
        })}
      </Body>
    </Screen>
  );
}

function Highlight({ text, needle }: { text: string; needle: string }) {
  const i = text.toLowerCase().indexOf(needle);
  if (i < 0 || !needle) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-[#FFE08A] px-0.5 text-ink">{text.slice(i, i + needle.length)}</mark>
      {text.slice(i + needle.length)}
    </>
  );
}
