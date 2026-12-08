// กฎเบอร์โทรศัพท์ฝั่งสมาชิก (สมัคร / ข้อมูลส่วนตัว / ผู้เข้าพัก / เบอร์ฉุกเฉิน) — ตัวเลขล้วน 10 หลัก
// backend รับกว้างกว่า (^[0-9\-\s()+]{8,20}$) ค่า 10 หลักจึงผ่าน backend เสมอ
// ไม่ใช้กับฟอร์มผู้ดูแล (StaffFormModal) และเบอร์สาขา เพราะมีเบอร์สำนักงาน 9 หลัก เช่น 02-872-7800 ของ superadmin ใน seed (BUG-22)
export const PHONE_LENGTH = 10;

// ใช้ใน onChange: ตัดทุกอย่างที่ไม่ใช่ตัวเลข (รวม - และช่องว่างที่วางมา) และตัดให้เหลือไม่เกิน 10 หลัก
export function sanitizePhone(value) {
  return String(value ?? "").replace(/\D/g, "").slice(0, PHONE_LENGTH);
}

export function isValidPhone(value) {
  return /^\d{10}$/.test(String(value ?? "").trim());
}

export const PHONE_ERROR = "เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก";

// props ที่ใส่ให้ <input> เบอร์โทรทุกช่อง — มือถือขึ้นแป้นตัวเลข และพิมพ์เกิน 10 หลักไม่ได้
export const PHONE_INPUT_PROPS = { type: "tel", inputMode: "numeric", maxLength: PHONE_LENGTH };
