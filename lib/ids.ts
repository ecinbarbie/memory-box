import { randomBytes } from "crypto";

// ตัดตัวที่สับสนง่ายออก (0/O, 1/l/I)
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** รหัสสุ่ม 10 ตัว: มีความเป็นไปได้ประมาณ 10^17 แบบ เดาลิงก์กล่องอื่นไม่ได้ */
export function newId(len = 10): string {
  const bytes = randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}
