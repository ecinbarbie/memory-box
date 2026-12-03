/** ย่อรูปก่อนอัปโหลด: ด้านยาวสุด 1600px, JPEG คุณภาพ 0.8 (ประมาณ 200–400 KB ต่อรูป) */
export async function compressImage(file: File, maxSide = 1600, quality = 0.8): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    return blob ?? file;
  } catch {
    // เบราว์เซอร์ที่อ่านไฟล์ชนิดนี้ไม่ได้: ส่งไฟล์เดิมไป
    return file;
  }
}
