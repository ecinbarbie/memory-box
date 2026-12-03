"use client";

import { Icon } from "./Icon";
import { btnPrimary } from "./ui";

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className={btnPrimary}>
      <Icon name="print" size={20} /> พิมพ์ / บันทึกเป็น PDF
    </button>
  );
}
