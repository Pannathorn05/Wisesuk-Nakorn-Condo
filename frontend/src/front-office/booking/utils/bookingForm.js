// กฎของฟอร์มจองห้องพัก (docs/task/frontend/18-member-booking-payment.md) — mirror CreateBookingRequest ของ backend
// คีย์ errors ตรงกับชื่อ field ของ backend เพื่อ merge กับ error.fields ของ 422 ได้ตรง ๆ
import { formatPrice } from "../../../utils/formatPrice";

export const PHONE_PATTERN = /^[0-9\-\s()+]{8,20}$/;

// backend เป็น string อิสระ ไม่มี enum (Gap 5)
export const RELATION_OPTIONS = ["บิดา", "มารดา", "คู่สมรส", "พี่น้อง", "ญาติ", "เพื่อน", "อื่น ๆ"];

export function emptyBookingValues() {
  return {
    guest_first_name: "",
    guest_last_name: "",
    guest_phone: "",
    emergency_phone: "",
    emergency_relation: "",
    check_in_date: "",
    check_out_date: "",
    move_in_date: "",
    contract_date: "",
  };
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// จำนวนคืนระหว่าง "YYYY-MM-DD" 2 วัน (คิดแบบ UTC ไม่โดน daylight/timezone) · ไม่ครบ/กลับด้าน → 0
export function nightsBetween(from, to) {
  if (!ISO_DATE.test(from || "") || !ISO_DATE.test(to || "")) return 0;
  const [y1, m1, d1] = from.split("-").map(Number);
  const [y2, m2, d2] = to.split("-").map(Number);
  const n = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  return n > 0 ? n : 0;
}

// todayKey = "YYYY-MM-DD" ของวันนี้ (ส่งเข้ามาเพื่อ test ได้)
export function validateBooking(values, stayType, todayKey) {
  const v = values;
  const errors = {};
  if (!v.guest_first_name.trim()) errors.guest_first_name = "กรุณากรอกชื่อ";
  if (!v.guest_last_name.trim()) errors.guest_last_name = "กรุณากรอกนามสกุล";

  const phone = v.guest_phone.trim();
  if (!phone) errors.guest_phone = "กรุณากรอกเบอร์โทรศัพท์";
  else if (!PHONE_PATTERN.test(phone)) errors.guest_phone = "เบอร์โทรศัพท์ไม่ถูกต้อง (ตัวเลข 8-20 หลัก)";

  const emergency = v.emergency_phone.trim();
  if (emergency && !PHONE_PATTERN.test(emergency)) errors.emergency_phone = "เบอร์ติดต่อฉุกเฉินไม่ถูกต้อง";
  if (emergency && !v.emergency_relation) errors.emergency_relation = "กรุณาเลือกความสัมพันธ์";

  if (stayType === "daily") {
    if (!v.check_in_date) errors.check_in_date = "กรุณาเลือกวันเข้าพัก";
    else if (v.check_in_date < todayKey) errors.check_in_date = "วันเข้าพักต้องไม่เป็นวันที่ผ่านมาแล้ว";
    if (!v.check_out_date) errors.check_out_date = "กรุณาเลือกวันเช็คเอาท์";
    else if (v.check_in_date && v.check_out_date <= v.check_in_date)
      errors.check_out_date = "วันเช็คเอาท์ต้องอยู่หลังวันเข้าพัก";
  } else if (stayType === "monthly") {
    if (!v.move_in_date) errors.move_in_date = "กรุณาเลือกวันที่ต้องการเข้าอยู่";
    else if (v.move_in_date < todayKey) errors.move_in_date = "วันที่เข้าอยู่ต้องไม่เป็นวันที่ผ่านมาแล้ว";
    if (v.contract_date && v.contract_date < todayKey) errors.contract_date = "วันทำสัญญาต้องไม่เป็นวันที่ผ่านมาแล้ว";
  }
  return errors;
}

// body ของ POST /bookings — ส่งเฉพาะวันที่ของประเภทนั้น (ห้องรายวันส่ง move_in_date ไปจะสับสนเปล่า ๆ)
export function buildBookingPayload(room, values) {
  const base = {
    room_id: room.id,
    stay_type: room.stay_type,
    guest_first_name: values.guest_first_name,
    guest_last_name: values.guest_last_name,
    guest_phone: values.guest_phone,
    emergency_phone: values.emergency_phone,
    emergency_relation: values.emergency_phone.trim() ? values.emergency_relation : "",
  };
  if (room.stay_type === "daily") return { ...base, check_in_date: values.check_in_date, check_out_date: values.check_out_date };
  return { ...base, move_in_date: values.move_in_date, contract_date: values.contract_date };
}

// กล่อง "รายการ / ยอดที่ต้องชำระ" ก่อนจอง (Gap 7) — เป็นค่าประมาณ ยอดจริงคือ total_amount จาก backend หลังจอง
// คืน { lines: [{ label, amount }], total } · amount/total = null → แสดง "-"
export function buildSummary(room, values, contractFee) {
  if (!room) return { lines: [], total: null };
  if (room.stay_type === "daily") {
    const nights = nightsBetween(values.check_in_date, values.check_out_date);
    if (!nights) return { lines: [{ label: "ห้องพัก 1 ห้อง (เลือกวันเข้าพักและเช็คเอาท์)", amount: null }], total: null };
    const amount = room.price * nights;
    return { lines: [{ label: `ห้องพัก 1 ห้อง x ${nights} คืน`, amount }], total: amount };
  }
  const fee = typeof contractFee === "number" ? contractFee : null;
  return { lines: [{ label: "ค่ามัดจำยืนยันการทำสัญญา", amount: fee }], total: fee };
}

// สรุปจากใบจองจริง (หน้าชำระเงิน) — ใช้ total_amount ของ backend เสมอ
export function bookingSummary(booking) {
  if (!booking) return { lines: [], total: null };
  const label = booking.stay_type === "daily"
    ? `ห้องพัก 1 ห้อง${booking.nights ? ` x ${booking.nights} คืน` : ""}`
    : "ค่ามัดจำยืนยันการทำสัญญา";
  return { lines: [{ label, amount: booking.total_amount }], total: booking.total_amount };
}

export function formatBaht(amount) {
  return amount === null || amount === undefined ? "-" : `฿ ${formatPrice(amount)}`;
}
