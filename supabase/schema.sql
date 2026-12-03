-- กล่องนี้มีอะไร: สร้างตารางและที่เก็บรูป
-- วิธีใช้: Supabase Dashboard › SQL Editor › New query › วางทั้งไฟล์ › Run

-- 1) กล่อง: 1 แถว = QR 1 ดวง
create table if not exists public.boxes (
  id          text primary key,              -- รหัสสุ่มที่อยู่ในลิงก์ QR
  label       integer not null unique,       -- เลขที่พิมพ์ใต้ QR เช่น 7 = #07
  batch       integer not null,              -- พิมพ์มาในชุดไหน
  name        text,                          -- null = QR ยังว่าง
  location    text,
  items       text[] not null default '{}',
  photos      text[] not null default '{}',  -- path ของรูปใน storage
  search_text text not null default '',      -- ข้อความรวมไว้ค้นหา
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists boxes_updated_idx on public.boxes (updated_at desc);

-- 2) ประวัติ: เก็บสภาพกล่องหลังการแก้ไขแต่ละครั้ง ไว้กดย้อนกลับ
create table if not exists public.box_history (
  id         bigint generated always as identity primary key,
  box_id     text not null references public.boxes(id) on delete cascade,
  summary    text not null,
  snapshot   jsonb not null,   -- { name, location, items, photos }
  created_at timestamptz not null default now()
);

create index if not exists box_history_box_idx on public.box_history (box_id, created_at desc);

-- 3) เปิด RLS โดยไม่เพิ่ม policy: คีย์ฝั่งเบราว์เซอร์อ่านหรือแก้ตารางตรง ๆ ไม่ได้
--    ทุกอย่างผ่านเซิร์ฟเวอร์ของแอป (ใช้ secret key) เท่านั้น
alter table public.boxes enable row level security;
alter table public.box_history enable row level security;

-- 4) ที่เก็บรูป: เปิดให้ดูรูปได้ (ชื่อไฟล์สุ่ม เดาไม่ได้)
--    การอัปโหลดใช้ลิงก์อัปโหลดชั่วคราวที่เซิร์ฟเวอร์ออกให้
insert into storage.buckets (id, name, public)
values ('box-photos', 'box-photos', true)
on conflict (id) do nothing;
