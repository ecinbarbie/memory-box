import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

export function Screen({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">{children}</div>;
}

export function TopBar({ back, title, right }: { back: string; title: string; right?: ReactNode }) {
  return (
    <header className="flex items-center gap-2 px-3 pt-3 pb-1">
      <Link href={back} aria-label="ย้อนกลับ" className="flex size-11 items-center justify-center rounded-full">
        <Icon name="back" />
      </Link>
      <h1 className="flex-1 text-lg font-semibold">{title}</h1>
      {right}
    </header>
  );
}

export function Body({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <main className={`flex flex-1 flex-col gap-3.5 px-5 pt-3 pb-6 ${className}`}>{children}</main>;
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-h-8.5 items-center rounded-full border border-line bg-white px-3 text-sm">
      {children}
    </span>
  );
}

export const btnPrimary =
  "flex min-h-13 items-center justify-center gap-2 rounded-[14px] bg-brand px-4 text-base font-semibold text-white disabled:opacity-60";
export const btnSecondary =
  "flex min-h-13 items-center justify-center gap-2 rounded-[14px] border border-line bg-white px-4 text-base font-semibold text-ink";
