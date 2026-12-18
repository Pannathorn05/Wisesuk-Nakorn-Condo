// แปลง error จาก API เป็นข้อความไทยของหน้าบ้าน — ใช้ร่วมกันแทนการเขียน getErrorMessage แยกทุกหน้า
// messages: ข้อความเฉพาะหน้าต่อ error.code (เช่น { bad_request: "รหัสสาขาไม่ถูกต้อง" }) · ไม่ตรง code ไหน → ข้อความจาก backend → fallback
export function apiErrorText(error, messages = {}, fallback = "เกิดข้อผิดพลาด กรุณาลองใหม่") {
  return messages[error?.code] || error?.message || fallback;
}
