"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

/** ปุ่มส่งฟอร์มที่ถามยืนยันก่อน ใช้กับการลบ */
export default function ConfirmSubmit({
  message,
  children,
  pendingText,
  className,
}: {
  message: string;
  children: ReactNode;
  pendingText: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending ? pendingText : children}
    </button>
  );
}
