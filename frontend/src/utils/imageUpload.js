// กฎไฟล์รูปที่อัปโหลดขึ้น backend (internal/storage: ตรวจชนิดจากเนื้อไฟล์ + MAX_UPLOAD_MB=5)
// ตรวจฝั่ง client ก่อนส่งเพื่อลด round-trip — backend ยังเป็นคนตัดสินสุดท้าย (400 พร้อมข้อความไทย)
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_ACCEPT = IMAGE_TYPES.join(",");
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

// คืนข้อความ error ภาษาไทย หรือ "" ถ้าใช้ได้
export function validateImageFile(file) {
  if (!file) return "กรุณาเลือกไฟล์รูป";
  if (!IMAGE_TYPES.includes(file.type)) return "รองรับเฉพาะไฟล์ JPG, PNG หรือ WEBP";
  if (file.size > IMAGE_MAX_BYTES) return "ไฟล์ต้องมีขนาดไม่เกิน 5MB";
  return "";
}
